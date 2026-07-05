import { checkApplies, CREATIVE_CHECKS, REPORTING_CHECKS, TRACKING_CHECKS } from "./checklists";
import type {
  Audit,
  AuditInput,
  AuditResultData,
  AuditStatus,
  CategoryId,
  PlatformId,
  Recommendation,
} from "./types";
import { CATEGORY_WEIGHTS, isValidUrl, PLATFORMS } from "./types";

const PAID_IDS: PlatformId[] = PLATFORMS.filter((p) => p.paid).map((p) => p.id);

function hasWhatsAppJourney(input: AuditInput): boolean {
  return input.channels.includes("whatsapp") || !!input.links.whatsappLink.trim();
}

function hasPaidChannels(input: AuditInput): boolean {
  return input.channels.some((c) => PAID_IDS.includes(c));
}

function isChecked(input: AuditInput, id: string): boolean {
  return !!(input.tracking[id] ?? input.creative[id] ?? input.reporting?.[id]);
}

/** Score contribution of checklist items per category: earned / possible (weighted). */
function checklistCategoryScores(input: AuditInput): Partial<Record<CategoryId, { earned: number; possible: number }>> {
  const acc: Partial<Record<CategoryId, { earned: number; possible: number }>> = {};
  const all = [
    ...TRACKING_CHECKS.map((c) => ({ item: c, checked: !!input.tracking[c.id] })),
    ...CREATIVE_CHECKS.map((c) => ({ item: c, checked: !!input.creative[c.id] })),
    ...REPORTING_CHECKS.map((c) => ({ item: c, checked: !!input.reporting?.[c.id] })),
  ];
  for (const { item, checked } of all) {
    if (!checkApplies(item, input.channels)) continue;
    for (const [cat, weight] of Object.entries(item.categories) as [CategoryId, number][]) {
      const bucket = (acc[cat] ??= { earned: 0, possible: 0 });
      bucket.possible += weight;
      if (checked) bucket.earned += weight;
    }
  }
  return acc;
}

function pct(earned: number, possible: number): number {
  return possible <= 0 ? 0 : Math.round((earned / possible) * 100);
}

export function computeAudit(input: AuditInput): AuditResultData {
  const { links } = input;
  const checklist = checklistCategoryScores(input);
  const whatsappActive = hasWhatsAppJourney(input);
  const paid = hasPaidChannels(input);

  // ---- Landing Page (field-driven) ----
  let lp = 0;
  if (isValidUrl(links.landingPageUrl)) lp += 50;
  if (isValidUrl(links.thankYouPageUrl)) lp += 25;
  if (links.ctaText.trim()) lp += 25;

  // ---- Tracking (checklist-driven) ----
  const tracking = pct(checklist.tracking?.earned ?? 0, checklist.tracking?.possible ?? 0);

  // ---- UTM (checklist-driven; only matters strongly for paid channels) ----
  let utm = pct(checklist.utm?.earned ?? 0, checklist.utm?.possible ?? 0);
  if (!paid && (checklist.utm?.possible ?? 0) === 0) utm = 100; // nothing applicable

  // ---- Lead Capture (fields + checklist blend) ----
  const hasMechanism =
    isValidUrl(links.formUrl) ||
    isValidUrl(links.bookingLink) ||
    isValidUrl(links.paymentLink) ||
    !!links.whatsappLink.trim();
  let leadCapture = hasMechanism ? 40 : 0;
  const lcChecklist = checklist.leadCapture;
  leadCapture += Math.round((lcChecklist?.possible ? lcChecklist.earned / lcChecklist.possible : 0) * 60);

  // ---- WhatsApp / Contact Journey ----
  let whatsappJourney: number | null = null;
  if (whatsappActive) {
    const base = pct(checklist.whatsappJourney?.earned ?? 0, checklist.whatsappJourney?.possible ?? 0);
    const linkBonus = links.whatsappLink.trim() ? 0 : -25;
    whatsappJourney = Math.max(0, Math.min(100, base + linkBonus));
    // Contact journey quality feeds the lead-capture experience.
    leadCapture = Math.round(leadCapture * 0.75 + whatsappJourney * 0.25);
  }

  const creative = pct(checklist.creative?.earned ?? 0, checklist.creative?.possible ?? 0);
  const reporting = pct(checklist.reporting?.earned ?? 0, checklist.reporting?.possible ?? 0);
  const compliance = pct(checklist.compliance?.earned ?? 0, checklist.compliance?.possible ?? 0);

  const categoryScores: Partial<Record<CategoryId, number>> = {
    landingPage: lp,
    tracking,
    utm,
    leadCapture: Math.min(100, leadCapture),
    creative,
    reporting,
    compliance,
    ...(whatsappJourney !== null ? { whatsappJourney } : {}),
  };

  const score = Math.round(
    (lp * CATEGORY_WEIGHTS.landingPage +
      tracking * CATEGORY_WEIGHTS.tracking +
      utm * CATEGORY_WEIGHTS.utm +
      categoryScores.leadCapture! * CATEGORY_WEIGHTS.leadCapture +
      creative * CATEGORY_WEIGHTS.creative +
      reporting * CATEGORY_WEIGHTS.reporting +
      compliance * CATEGORY_WEIGHTS.compliance) /
      100
  );

  // ---- Critical issues (rule-based) ----
  const criticalIssues: string[] = [];
  if (!isValidUrl(links.landingPageUrl)) criticalIssues.push("No valid landing page URL provided.");
  if (!hasMechanism) criticalIssues.push("No lead capture path — no form, WhatsApp, booking, or payment link.");
  if (!input.tracking.conv_events) criticalIssues.push("No conversion tracking — conversion events are not configured.");
  if (!links.ctaText.trim()) criticalIssues.push("Main CTA is missing or undefined.");
  if (whatsappActive && !links.whatsappLink.trim())
    criticalIssues.push("WhatsApp is a selected channel but no WhatsApp link is provided.");
  if (whatsappActive && links.whatsappLink.trim() && !input.tracking.wa_tested)
    criticalIssues.push("WhatsApp link has not been tested end-to-end.");
  if (!isValidUrl(links.thankYouPageUrl) && !input.tracking.typ_tracking)
    criticalIssues.push("No thank-you page or conversion confirmation event — conversions cannot be verified.");
  if (paid && !input.tracking.utm_added) criticalIssues.push("No UTM structure on paid campaign links.");
  if (!isChecked(input, "rp_crm"))
    criticalIssues.push("Lead destination not confirmed — submissions may never reach the CRM, inbox, or sales team.");
  if (input.channels.includes("meta") && !input.tracking.meta_pixel)
    criticalIssues.push("Meta Pixel is not confirmed as installed.");
  if ((input.channels.includes("google") || input.channels.includes("youtube")) && !input.tracking.g_conv_action)
    criticalIssues.push("Google Ads conversion action has not been created or confirmed.");

  // ---- Status ----
  let status: AuditStatus;
  if (score >= 85) status = "ready";
  else if (score >= 65) status = "fixes";
  else status = "critical";

  // ---- Passed / failed labels ----
  const passed: string[] = [];
  const failed: string[] = [];
  for (const item of [...TRACKING_CHECKS, ...CREATIVE_CHECKS, ...REPORTING_CHECKS]) {
    if (!checkApplies(item, input.channels)) continue;
    (isChecked(input, item.id) ? passed : failed).push(item.label);
  }

  const recommendations = buildRecommendations(input, categoryScores, paid, whatsappActive);
  const summary = buildSummary(input, score, status, criticalIssues.length, categoryScores);

  return { score, status, categoryScores, criticalIssues, recommendations, passed, failed, summary };
}

/* ---------- Launch recommendation ---------- */

export type LaunchVerdict = "launch" | "launch-after-fixes" | "hold";

export interface LaunchRecommendation {
  verdict: LaunchVerdict;
  label: string;
  explanation: string;
}

export function launchRecommendation(audit: Pick<Audit, "status" | "criticalIssues" | "score">): LaunchRecommendation {
  if (audit.status === "critical") {
    return {
      verdict: "hold",
      label: "Do Not Launch Yet",
      explanation:
        "This campaign has critical setup gaps that may prevent accurate lead tracking or conversion reporting. Fix the high-priority items before launching paid media.",
    };
  }
  if (audit.status === "fixes" || audit.criticalIssues.length > 0) {
    return {
      verdict: "launch-after-fixes",
      label: "Launch After Fixes",
      explanation:
        audit.criticalIssues.length > 0
          ? `The overall score is workable (${audit.score}/100), but ${audit.criticalIssues.length} critical item${
              audit.criticalIssues.length > 1 ? "s" : ""
            } must be verified first. Resolve them, rerun the audit, then launch.`
          : "The fundamentals are in place, but the outstanding items below will cost data quality and budget efficiency. Fix them, rerun the audit, then launch.",
    };
  }
  return {
    verdict: "launch",
    label: "Ready to Launch",
    explanation:
      "Tracking, lead capture, and reporting structure are verified. Run one final end-to-end conversion test on launch day, then scale spend gradually while monitoring cost per result.",
  };
}

/* ---------- Summary + recommendations ---------- */

function buildSummary(
  input: AuditInput,
  score: number,
  status: AuditStatus,
  criticalCount: number,
  cats: Partial<Record<CategoryId, number>>
): string {
  const name = input.basics.campaignName || "This campaign";
  const weakest = (Object.entries(cats) as [CategoryId, number][])
    .filter(([k]) => k !== "whatsappJourney")
    .sort((a, b) => a[1] - b[1])[0];
  const weakLabel: Record<string, string> = {
    landingPage: "landing page readiness",
    tracking: "tracking setup",
    utm: "UTM structure",
    leadCapture: "lead capture flow",
    creative: "creative asset readiness",
    reporting: "reporting readiness",
    compliance: "compliance and consent",
  };
  if (status === "ready") {
    return `${name} scores ${score}/100 and is structurally ready to launch. Core tracking, lead capture, and landing page fundamentals are in place. ${
      criticalCount > 0
        ? `However, ${criticalCount} critical item${criticalCount > 1 ? "s" : ""} still need${criticalCount > 1 ? "" : "s"} verification before spend goes live.`
        : "Run a final end-to-end test of the conversion path on launch day before scaling spend."
    }`;
  }
  if (status === "fixes") {
    return `${name} scores ${score}/100. The foundation is workable, but launching now would risk partial data loss and wasted spend. The weakest area is ${weakLabel[weakest?.[0] ?? "tracking"]} (${weakest?.[1] ?? 0}/100). Resolve the high-priority items below, then rerun this audit before going live.`;
  }
  return `${name} scores ${score}/100 and is not ready for paid traffic. ${criticalCount} critical issue${criticalCount === 1 ? "" : "s"} would cause lost leads or untrackable spend from day one. We strongly recommend pausing the launch until the critical issues below are resolved.`;
}

function buildRecommendations(
  input: AuditInput,
  cats: Partial<Record<CategoryId, number>>,
  paid: boolean,
  whatsappActive: boolean
): Recommendation[] {
  const recs: Recommendation[] = [];
  const t = input.tracking;
  const r = input.reporting ?? {};
  const l = input.links;

  if (!t.conv_events)
    recs.push({
      priority: "high",
      text: "Do not launch this campaign until conversion tracking is confirmed. Without it, you will not know which platform or ad is generating qualified leads — every optimization decision after launch will be a guess.",
    });
  if (paid && !t.utm_added)
    recs.push({
      priority: "high",
      text: "Add UTM parameters to every paid media destination URL before launch. This is what makes GA4 and CRM reporting reliable enough to reallocate budget with confidence.",
    });
  if (!r.rp_crm)
    recs.push({
      priority: "high",
      text: "Confirm that form submissions are delivered to the correct email, CRM, or admissions team before sending paid traffic. Run one live test submission and verify it arrives where the follow-up team will actually see it.",
    });
  if (!isValidUrl(l.landingPageUrl))
    recs.push({
      priority: "high",
      text: "Add a valid landing page URL. Every ad click needs a dedicated destination — sending paid traffic to a homepage or broken link is the fastest way to burn budget.",
    });
  if (!isValidUrl(l.thankYouPageUrl))
    recs.push({
      priority: "high",
      text: "Create a thank-you page or a conversion confirmation event. A distinct post-conversion state is what lets ad platforms optimize toward real results instead of clicks.",
    });
  if (whatsappActive && !t.wa_tested)
    recs.push({
      priority: "high",
      text: "Test the WhatsApp link on both mobile and desktop. Confirm that the correct number opens and that the prefilled message matches the campaign offer — a wrong digit here silently kills the whole lead flow.",
    });
  if (!t.form_tracking)
    recs.push({
      priority: "medium",
      text: "Wire up form submission tracking so every lead is counted in analytics, not just in the inbox. Platform-reported leads and actual received leads should reconcile within a few percent.",
    });
  if (!r.rp_weekly || !r.rp_kpis)
    recs.push({
      priority: "medium",
      text: "Create a simple weekly reporting structure before launch: agree the KPIs that matter, the source of truth (GA4 vs. platform), and who reviews performance each week.",
    });
  if (!r.rp_followup)
    recs.push({
      priority: "medium",
      text: "Assign a named owner for lead follow-up before spend goes live. Response time is the biggest controllable factor in lead-to-sale conversion — unowned leads go cold within hours.",
    });
  if (input.channels.includes("meta") && !t.meta_capi)
    recs.push({
      priority: "medium",
      text: "Configure the Meta Conversions API alongside the Pixel. Browser-only tracking typically under-reports conversions by 15–30% due to ad blockers and iOS privacy limits.",
    });
  if (!t.consent_banner)
    recs.push({
      priority: "medium",
      text: "Configure a consent banner before launch. Running trackers without consent management creates compliance exposure in most target markets and can invalidate your data.",
    });
  if ((cats.creative ?? 0) < 70)
    recs.push({
      priority: "medium",
      text: "Complete the creative format set — at minimum 1:1, 4:5, and 9:16 versions. Missing placements force platforms to auto-crop, which measurably hurts CTR and CPM.",
    });
  if (!l.ctaText.trim())
    recs.push({
      priority: "medium",
      text: "Define one primary CTA and use it consistently across ads and the landing page. Mixed CTAs fragment intent and depress conversion rates.",
    });
  if (!r.rp_naming)
    recs.push({
      priority: "low",
      text: "Define a campaign naming convention (e.g. client-objective-platform-yyyymm) before launch. Consistent names are what make cross-platform reporting filterable later.",
    });
  if (!r.rp_pacing)
    recs.push({
      priority: "low",
      text: "Agree a budget pacing review cadence — a 10-minute daily spend check in week one prevents the classic 'spent the month's budget in four days' incident.",
    });
  if (!t.clarity)
    recs.push({
      priority: "low",
      text: "Install Microsoft Clarity (free) to record session behavior on the landing page. It is the quickest way to diagnose why visitors click but do not convert.",
    });
  if (recs.length === 0)
    recs.push({
      priority: "low",
      text: "Setup looks strong. Run one full end-to-end test — click a tagged ad link, submit the form, and confirm the conversion appears in analytics and the CRM — before scaling budget.",
    });

  const order: Record<string, number> = { high: 0, medium: 1, low: 2 };
  recs.sort((a, b) => order[a.priority] - order[b.priority]);
  return recs.slice(0, 8);
}
