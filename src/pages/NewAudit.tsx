import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Info, Lock, Sparkles } from "lucide-react";
import { PageHeader, UpgradePrompt, WarningBanner } from "../components/ui";
import ScanPanel from "../components/ScanPanel";
import { applicableTrackingGroups, CREATIVE_CHECKS, REPORTING_CHECKS } from "../lib/checklists";
import type { CheckItem } from "../lib/checklists";
import { useStore } from "../lib/store";
import type { AuditInput, PlatformId } from "../lib/types";
import { INDUSTRIES, isValidUrl, OBJECTIVES, PLATFORMS } from "../lib/types";

const STEPS = [
  "Campaign Basics",
  "Channels",
  "Landing Page & Links",
  "Tracking Setup",
  "Creative Assets",
  "Reporting & Launch Review",
  "Generate Audit",
];

function emptyDraft(defaultPlatforms: PlatformId[], defaultCountry: string): AuditInput {
  return {
    projectId: "",
    basics: {
      campaignName: "",
      clientName: "",
      industry: "",
      targetCountry: defaultCountry,
      objective: "",
      startDate: "",
      owner: "",
      notes: "",
    },
    channels: [...defaultPlatforms],
    links: {
      landingPageUrl: "",
      thankYouPageUrl: "",
      whatsappLink: "",
      bookingLink: "",
      formUrl: "",
      paymentLink: "",
      ctaText: "",
    },
    tracking: {},
    creative: {},
    reporting: {},
  };
}

function CheckboxCard({ item, checked, onToggle }: { item: CheckItem; checked: boolean; onToggle: () => void }) {
  return (
    <label
      className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition ${
        checked ? "border-accent-300 bg-accent-50" : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
      />
      <span className={checked ? "text-navy-900 font-medium" : "text-slate-600"}>{item.label}</span>
      {item.critical && !checked && (
        <span className="ml-auto rounded bg-red-50 border border-red-200 px-1.5 py-0.5 text-[10px] font-bold text-red-600">CRITICAL</span>
      )}
    </label>
  );
}

function Microcopy({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50/60 px-4 py-3 text-[13px] leading-relaxed text-navy-800">
      <Info className="h-4 w-4 mt-0.5 shrink-0 text-brand-500" />
      <span>{children}</span>
    </div>
  );
}

export default function NewAudit() {
  const { state, plan, auditsRemaining, createAudit, toast } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = (location.state as { draft?: AuditInput } | null)?.draft;

  const [draft, setDraft] = useState<AuditInput>(
    () => prefill ?? emptyDraft(state.settings.defaultPlatforms, state.settings.defaultCountry)
  );
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const trackingGroups = useMemo(() => applicableTrackingGroups(draft.channels), [draft.channels]);
  const reportingGroups = useMemo(() => {
    const groups: { group: string; items: CheckItem[] }[] = [];
    for (const item of REPORTING_CHECKS) {
      let g = groups.find((x) => x.group === item.group);
      if (!g) groups.push((g = { group: item.group, items: [] }));
      g.items.push(item);
    }
    return groups;
  }, []);

  const atLimit = auditsRemaining <= 0;
  const nearLimit = !atLimit && plan.auditLimit > 0 && state.auditsUsedThisMonth / plan.auditLimit >= 0.8;

  const setBasics = (k: keyof AuditInput["basics"], v: string) =>
    setDraft((d) => ({ ...d, basics: { ...d.basics, [k]: v } }));
  const setLinks = (k: keyof AuditInput["links"], v: string) =>
    setDraft((d) => ({ ...d, links: { ...d.links, [k]: v } }));
  const toggleChannel = (id: PlatformId) =>
    setDraft((d) => ({
      ...d,
      channels: d.channels.includes(id) ? d.channels.filter((c) => c !== id) : [...d.channels, id],
    }));
  const toggleCheck = (section: "tracking" | "creative" | "reporting", id: string) =>
    setDraft((d) => ({ ...d, [section]: { ...d[section], [id]: !d[section][id] } }));

  const applyScanResults = (ids: string[]) => {
    if (ids.length === 0) return;
    setDraft((d) => ({ ...d, tracking: { ...d.tracking, ...Object.fromEntries(ids.map((id) => [id, true])) } }));
    toast(`${ids.length} detected tag${ids.length > 1 ? "s" : ""} added to your tracking checklist.`);
  };

  const validateStep = (s: number): boolean => {
    const errs: Record<string, string> = {};
    if (s === 0) {
      if (!draft.basics.campaignName.trim()) errs.campaignName = "Campaign name is required.";
      if (!draft.basics.objective) errs.objective = "Select a campaign objective.";
    }
    if (s === 1 && draft.channels.length === 0) {
      errs.channels = "Select at least one campaign platform.";
    }
    if (s === 2) {
      if (!draft.links.landingPageUrl.trim()) errs.landingPageUrl = "A landing page URL is required to run the audit.";
      else if (!isValidUrl(draft.links.landingPageUrl)) errs.landingPageUrl = "This doesn't look like a valid URL (e.g. https://example.com/offer).";
      for (const k of ["thankYouPageUrl", "bookingLink", "formUrl", "paymentLink"] as const) {
        if (draft.links[k].trim() && !isValidUrl(draft.links[k])) errs[k] = "This doesn't look like a valid URL.";
      }
      if (draft.links.whatsappLink.trim() && !/wa\.me|whatsapp/i.test(draft.links.whatsappLink) && !isValidUrl(draft.links.whatsappLink)) {
        errs.whatsappLink = "Use a wa.me link, e.g. https://wa.me/2348000000000.";
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const generate = () => {
    if (atLimit) return;
    // Final safety net — never allow an empty audit through.
    for (const s of [0, 1, 2]) {
      if (!validateStep(s)) {
        setStep(s);
        toast("Please complete the required fields before generating the audit.", "error");
        return;
      }
    }
    const audit = createAudit(draft);
    toast("Audit generated — readiness score computed.");
    navigate(`/app/audits/${audit.id}`, { replace: true });
  };

  const trackingItems = trackingGroups.flatMap((g) => g.items);
  const checkedTracking = trackingItems.filter((i) => draft.tracking[i.id]).length;
  const checkedCreative = CREATIVE_CHECKS.filter((i) => draft.creative[i.id]).length;
  const checkedReporting = REPORTING_CHECKS.filter((i) => draft.reporting[i.id]).length;

  // ---- Plan-limit gate: block the whole flow when the quota is exhausted ----
  if (atLimit) {
    return (
      <div className="max-w-2xl mx-auto">
        <PageHeader title="New Campaign Audit" />
        <div className="card p-8 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <Lock className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-bold text-navy-900">You've reached your monthly audit limit</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
            {plan.id === "free"
              ? "Free includes 1 campaign audit per month. Upgrade to Basic or Pro to keep auditing campaigns."
              : `The ${plan.name} plan includes ${plan.auditLimit} campaign audits per month, and you've used all of them. Upgrade to keep checking campaigns before launch.`}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => navigate("/app/pricing")} className="btn-brand !px-6">Upgrade Plan</button>
            <button onClick={() => navigate("/app")} className="btn-secondary">Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title={prefill ? "Duplicate Audit" : "New Campaign Audit"}
        subtitle="Work through each step — the more accurately you answer, the more useful the readiness score."
      />

      {nearLimit && (
        <div className="mb-5">
          <UpgradePrompt
            tone="warning"
            message={`You're close to your monthly audit limit (${state.auditsUsedThisMonth} of ${plan.auditLimit} used). Upgrade to keep checking campaigns before launch.`}
          />
        </div>
      )}

      {/* Stepper */}
      <div className="card p-4 mb-6 overflow-x-auto">
        <ol className="flex items-center gap-2 min-w-max">
          {STEPS.map((label, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <li key={label} className="flex items-center gap-2">
                <button
                  onClick={() => i < step && setStep(i)}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    active ? "bg-navy-900 text-white" : done ? "text-accent-700 hover:bg-accent-50" : "text-slate-400"
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      done ? "bg-accent-500 text-white" : active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {done ? <Check className="h-3 w-3" /> : i + 1}
                  </span>
                  {label}
                </button>
                {i < STEPS.length - 1 && <span className="h-px w-3 bg-slate-200" />}
              </li>
            );
          })}
        </ol>
      </div>

      <div className="card p-6 sm:p-8">
        {/* STEP 1 — Basics */}
        {step === 0 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="na-name">Campaign name *</label>
              <input id="na-name" className="input" placeholder="e.g. September Intake — Lead Gen" value={draft.basics.campaignName} onChange={(e) => setBasics("campaignName", e.target.value)} />
              {errors.campaignName && <p className="field-error">{errors.campaignName}</p>}
            </div>
            <div>
              <label className="label" htmlFor="na-client">Client / business name</label>
              <input id="na-client" className="input" placeholder="e.g. BlueKey Properties" value={draft.basics.clientName} onChange={(e) => setBasics("clientName", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="na-industry">Industry</label>
              <select id="na-industry" className="input" value={draft.basics.industry} onChange={(e) => setBasics("industry", e.target.value)}>
                <option value="">Select industry…</option>
                {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="na-country">Target country</label>
              <input id="na-country" className="input" placeholder="e.g. Nigeria" value={draft.basics.targetCountry} onChange={(e) => setBasics("targetCountry", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="na-objective">Campaign objective *</label>
              <select id="na-objective" className="input" value={draft.basics.objective} onChange={(e) => setBasics("objective", e.target.value)}>
                <option value="">Select objective…</option>
                {OBJECTIVES.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              {errors.objective && <p className="field-error">{errors.objective}</p>}
            </div>
            <div>
              <label className="label" htmlFor="na-start">Campaign start date</label>
              <input id="na-start" type="date" className="input" value={draft.basics.startDate} onChange={(e) => setBasics("startDate", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="na-owner">Campaign owner</label>
              <input id="na-owner" className="input" placeholder="Who is accountable for this launch?" value={draft.basics.owner} onChange={(e) => setBasics("owner", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="na-project">Project workspace</label>
              <select id="na-project" className="input" value={draft.projectId} onChange={(e) => setDraft((d) => ({ ...d, projectId: e.target.value }))}>
                <option value="">— No project (standalone audit) —</option>
                {state.projects.map((p) => <option key={p.id} value={p.id}>{p.projectName}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="na-notes">Notes</label>
              <textarea id="na-notes" className="input min-h-[90px]" placeholder="Anything the reviewer should know — offer details, deadlines, known gaps…" value={draft.basics.notes} onChange={(e) => setBasics("notes", e.target.value)} />
            </div>
          </div>
        )}

        {/* STEP 2 — Channels */}
        {step === 1 && (
          <div>
            <p className="text-sm text-slate-500 mb-5">Select every platform this campaign will run on. Each platform loads its own tracking checklist in the next steps.</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {PLATFORMS.map((p) => {
                const selected = draft.channels.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleChannel(p.id)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-sm font-semibold transition ${
                      selected ? "border-brand-500 bg-brand-50 text-navy-900 ring-1 ring-brand-500" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <span>{p.label}</span>
                    <span className={`h-5 w-5 rounded-md border flex items-center justify-center ${selected ? "bg-brand-600 border-brand-600" : "border-slate-300"}`}>
                      {selected && <Check className="h-3.5 w-3.5 text-white" />}
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.channels && <p className="field-error mt-3">{errors.channels}</p>}
            {draft.channels.some((c) => PLATFORMS.find((p) => p.id === c)?.paid) && (
              <div className="mt-5">
                <WarningBanner>
                  Paid platforms selected — UTM tagging and conversion tracking will be treated as critical launch requirements.
                </WarningBanner>
              </div>
            )}
          </div>
        )}

        {/* STEP 3 — Links */}
        {step === 2 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="na-lp">Landing page URL *</label>
              <input id="na-lp" className="input" placeholder="https://yoursite.com/offer" value={draft.links.landingPageUrl} onChange={(e) => setLinks("landingPageUrl", e.target.value)} />
              <p className="mt-1.5 text-xs text-slate-400">Enter the page where traffic from your ads will be sent.</p>
              {errors.landingPageUrl && <p className="field-error">{errors.landingPageUrl}</p>}
            </div>

            <ScanPanel url={draft.links.landingPageUrl} onApply={applyScanResults} />

            <div>
              <label className="label" htmlFor="na-typ">Thank-you page URL</label>
              <input id="na-typ" className="input" placeholder="https://yoursite.com/thank-you" value={draft.links.thankYouPageUrl} onChange={(e) => setLinks("thankYouPageUrl", e.target.value)} />
              <p className="mt-1.5 text-xs text-slate-400">The confirmation page users see after completing a form, booking, application, or purchase. It makes conversion tracking far easier.</p>
              {errors.thankYouPageUrl && <p className="field-error">{errors.thankYouPageUrl}</p>}
            </div>
            <div>
              <label className="label" htmlFor="na-wa">WhatsApp link</label>
              <input id="na-wa" className="input" placeholder="https://wa.me/2348000000000" value={draft.links.whatsappLink} onChange={(e) => setLinks("whatsappLink", e.target.value)} />
              <p className="mt-1.5 text-xs text-slate-400">Use the final wa.me or WhatsApp API link that will be used in your campaign — and always test it on mobile before launch.</p>
              {errors.whatsappLink && <p className="field-error">{errors.whatsappLink}</p>}
            </div>
            <div>
              <label className="label" htmlFor="na-booking">Booking link</label>
              <input id="na-booking" className="input" placeholder="https://calendly.com/…" value={draft.links.bookingLink} onChange={(e) => setLinks("bookingLink", e.target.value)} />
              {errors.bookingLink && <p className="field-error">{errors.bookingLink}</p>}
            </div>
            <div>
              <label className="label" htmlFor="na-form">Form URL</label>
              <input id="na-form" className="input" placeholder="https://yoursite.com/apply" value={draft.links.formUrl} onChange={(e) => setLinks("formUrl", e.target.value)} />
              {errors.formUrl && <p className="field-error">{errors.formUrl}</p>}
            </div>
            <div>
              <label className="label" htmlFor="na-pay">Payment link</label>
              <input id="na-pay" className="input" placeholder="https://paystack.com/pay/…" value={draft.links.paymentLink} onChange={(e) => setLinks("paymentLink", e.target.value)} />
              {errors.paymentLink && <p className="field-error">{errors.paymentLink}</p>}
            </div>
            <div>
              <label className="label" htmlFor="na-cta">Main CTA text</label>
              <input id="na-cta" className="input" placeholder='e.g. "Book a Free Consultation"' value={draft.links.ctaText} onChange={(e) => setLinks("ctaText", e.target.value)} />
              <p className="mt-1.5 text-xs text-slate-400">The primary action you want visitors to take — keep it identical across ads and the landing page.</p>
            </div>
          </div>
        )}

        {/* STEP 4 — Tracking */}
        {step === 3 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-slate-500">Tick only what is <span className="font-semibold text-navy-900">verified working</span> — not what's "probably set up."</p>
              <span className="text-xs font-bold text-slate-400 whitespace-nowrap ml-4">{checkedTracking}/{trackingItems.length} checked</span>
            </div>
            <div className="mb-5">
              <Microcopy>
                Conversion tracking is how you'll know which ads are generating leads, bookings, sales, applications, or qualified actions. Without it, every optimization decision after launch is a guess.
              </Microcopy>
            </div>
            <div className="space-y-6">
              {trackingGroups.map((g) => (
                <div key={g.group}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">{g.group}</h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {g.items.map((item) => (
                      <CheckboxCard key={item.id} item={item} checked={!!draft.tracking[item.id]} onToggle={() => toggleCheck("tracking", item.id)} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 5 — Creative */}
        {step === 4 && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <p className="text-sm text-slate-500">Confirm the creative package is complete for every placement you're buying.</p>
              <span className="text-xs font-bold text-slate-400 whitespace-nowrap ml-4">{checkedCreative}/{CREATIVE_CHECKS.length} checked</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {CREATIVE_CHECKS.map((item) => (
                <CheckboxCard key={item.id} item={item} checked={!!draft.creative[item.id]} onToggle={() => toggleCheck("creative", item.id)} />
              ))}
            </div>
          </div>
        )}

        {/* STEP 6 — Reporting & launch review */}
        {step === 5 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-slate-500">The checks most teams skip — and regret in week two.</p>
              <span className="text-xs font-bold text-slate-400 whitespace-nowrap ml-4">{checkedReporting}/{REPORTING_CHECKS.length} checked</span>
            </div>
            <div className="mb-5">
              <Microcopy>
                Reporting readiness ensures you know what to review after launch, who owns lead follow-up, and how success will be measured. It feeds the Reporting Readiness category of your score.
              </Microcopy>
            </div>
            <div className="space-y-6">
              {reportingGroups.map((g) => (
                <div key={g.group}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">{g.group}</h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {g.items.map((item) => (
                      <CheckboxCard key={item.id} item={item} checked={!!draft.reporting[item.id]} onToggle={() => toggleCheck("reporting", item.id)} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 7 — Review & generate */}
        {step === 6 && (
          <div>
            <div className="grid gap-4 sm:grid-cols-2 mb-6">
              <ReviewRow label="Campaign" value={draft.basics.campaignName} />
              <ReviewRow label="Client" value={draft.basics.clientName || "—"} />
              <ReviewRow label="Objective" value={draft.basics.objective} />
              <ReviewRow label="Target country" value={draft.basics.targetCountry || "—"} />
              <ReviewRow label="Platforms" value={draft.channels.map((c) => PLATFORMS.find((p) => p.id === c)?.label).join(", ")} />
              <ReviewRow label="Landing page" value={draft.links.landingPageUrl} />
              <ReviewRow label="Tracking checks passed" value={`${checkedTracking} of ${trackingItems.length}`} />
              <ReviewRow label="Creative checks passed" value={`${checkedCreative} of ${CREATIVE_CHECKS.length}`} />
              <ReviewRow label="Reporting checks passed" value={`${checkedReporting} of ${REPORTING_CHECKS.length}`} />
              <ReviewRow label="Audits remaining this month" value={`${auditsRemaining} on the ${plan.name} plan`} />
            </div>
            <div className="rounded-xl border border-brand-200 bg-brand-50 p-5 text-sm text-navy-800">
              <div className="flex items-center gap-2 font-bold text-navy-900"><Sparkles className="h-4 w-4 text-brand-600" /> Ready to score</div>
              <p className="mt-1.5 leading-relaxed">
                LaunchCheck will weight your answers across landing page (20%), tracking (25%), UTMs (15%), lead capture (15%),
                creative (10%), reporting (10%), and compliance (5%) — then flag any critical launch blockers regardless of score.
              </p>
            </div>
          </div>
        )}

        {/* Footer nav */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
          <button onClick={back} disabled={step === 0} className="btn-secondary">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          {step < STEPS.length - 1 ? (
            <button onClick={next} className="btn-primary">
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button onClick={generate} className="btn-brand !px-6">
              <Sparkles className="h-4 w-4" /> Generate Audit
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-100 px-4 py-3">
      <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-0.5 text-sm font-semibold text-navy-900 break-words">{value || "—"}</div>
    </div>
  );
}
