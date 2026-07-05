import { USAGE_BASELINE } from "./plans";
import { computeAudit } from "./scoring";
import type { AppState, Audit, AuditInput, Project, Report, Settings, UTM } from "./types";

const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
const inDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

function checks(ids: string[]): Record<string, boolean> {
  return Object.fromEntries(ids.map((id) => [id, true]));
}

function makeAudit(id: string, createdAt: string, input: AuditInput): Audit {
  const result = computeAudit(input);
  return { id, createdAt, updatedAt: createdAt, ...input, ...result };
}

export const DEFAULT_SETTINGS: Settings = {
  companyName: "Alphatrack Digital",
  companyWebsite: "https://alphatrackdigital.com",
  brandColor: "#0b1b3a",
  currency: "USD",
  defaultPlatforms: ["meta", "google"],
  utmNamingStyle: "lowercase-hyphen",
  reportBranding: "launchcheck",
  defaultCountry: "Nigeria",
};

export function buildSeedState(): AppState {
  const projects: Project[] = [
    {
      id: "prj_ait",
      projectName: "AIT September Admissions Campaign",
      clientName: "Accra Institute of Technology",
      industry: "Education & Admissions",
      website: "https://ait.edu.gh",
      status: "active",
      notes:
        "September intake push. Primary market Ghana + Nigeria. Lead handoff to admissions office via WhatsApp and CRM. Web developer still owes us the thank-you page.",
      createdAt: daysAgo(42),
    },
    {
      id: "prj_realestate",
      projectName: "Real Estate Lead Campaign",
      clientName: "BlueKey Properties",
      industry: "Real Estate",
      website: "https://bluekeyproperties.ng",
      status: "active",
      notes:
        "Off-plan apartment leads in Lekki. High ticket — every lead matters. Client has no tracking installed yet; do not approve launch until conversion events exist.",
      createdAt: daysAgo(30),
    },
    {
      id: "prj_sme",
      projectName: "SME Product Launch",
      clientName: "Kiddo Snacks Ltd",
      industry: "E-commerce & Retail",
      website: "https://kiddosnacks.shop",
      status: "active",
      notes: "Launch week for the new snack line. Instagram + TikTok + email list. Setup is in good shape — one UTM naming inconsistency left.",
      createdAt: daysAgo(14),
    },
    {
      id: "prj_training",
      projectName: "Training Program Enrolment Campaign",
      clientName: "BrightPath Academy",
      industry: "Training & Coaching",
      website: "https://brightpathacademy.co",
      status: "active",
      notes: "Cohort 12 enrolment webinar. LinkedIn + WhatsApp + email nurture. Tracking is solid; reporting structure still needs to be agreed with the client.",
      createdAt: daysAgo(21),
    },
    {
      id: "prj_agency",
      projectName: "Agency Client Meta Ads Campaign",
      clientName: "Nova Fitness Studios",
      industry: "Professional Services",
      website: "https://novafitness.com",
      status: "active",
      notes: "Retainer client. Consultation bookings for premium PT packages. Fully QA'd — reference example of a clean launch setup.",
      createdAt: daysAgo(60),
    },
  ];

  const audits: Audit[] = [
    // ---- 78 · Needs Fixes: WhatsApp untested, thank-you page missing, Google conversion not confirmed ----
    makeAudit("aud_ait", daysAgo(3), {
      projectId: "prj_ait",
      basics: {
        campaignName: "AIT September Intake — Lead Gen",
        clientName: "Accra Institute of Technology",
        industry: "Education & Admissions",
        targetCountry: "Ghana",
        objective: "Admissions / enrolment",
        startDate: inDays(10),
        owner: "Chris Chukwuma",
        notes: "Undergraduate engineering programs. WhatsApp is the main follow-up channel — link must be re-tested after the number migration.",
      },
      channels: ["meta", "google", "whatsapp"],
      links: {
        landingPageUrl: "https://ait.edu.gh/september-intake",
        thankYouPageUrl: "",
        whatsappLink: "https://wa.me/233501234567?text=Hi%2C%20I%27d%20like%20to%20apply",
        bookingLink: "https://calendly.com/ait-admissions/campus-tour",
        formUrl: "https://ait.edu.gh/apply",
        paymentLink: "",
        ctaText: "Apply for September Intake",
      },
      tracking: checks([
        "ga4", "gtm", "conv_events", "form_tracking", "btn_tracking", "wa_click_tracking",
        "utm_added", "clarity",
        "meta_pixel", "meta_lead", "meta_wa_event",
        "g_tag", "g_linker",
        "wa_number", "wa_prefill", "wa_handoff",
      ]),
      creative: checks([
        "cr_square", "cr_portrait", "cr_story", "cr_copy", "cr_cta",
        "cr_logo", "cr_colors", "cr_specs", "cr_offer", "cr_compliance",
      ]),
      reporting: checks(["rp_naming", "rp_utm_structure", "rp_lead_source", "rp_crm", "rp_followup", "rp_approval"]),
    }),

    // ---- 54 · Critical Issues: no conversion tracking, form destination not confirmed, no UTM structure ----
    makeAudit("aud_realestate", daysAgo(6), {
      projectId: "prj_realestate",
      basics: {
        campaignName: "Lekki Off-Plan Apartments Q3",
        clientName: "BlueKey Properties",
        industry: "Real Estate",
        targetCountry: "Nigeria",
        objective: "Lead generation",
        startDate: inDays(5),
        owner: "Chris Chukwuma",
        notes: "High-ticket leads. Client is pushing to launch this week — tracking gaps make that a hard no for now.",
      },
      channels: ["meta", "google"],
      links: {
        landingPageUrl: "https://bluekeyproperties.ng/lekki-pearl",
        thankYouPageUrl: "",
        whatsappLink: "",
        bookingLink: "",
        formUrl: "https://bluekeyproperties.ng/lekki-pearl#enquire",
        paymentLink: "",
        ctaText: "Book a Site Inspection",
      },
      tracking: checks(["ga4", "gtm", "btn_tracking", "form_tracking", "meta_pixel", "meta_lead", "meta_viewcontent", "g_tag"]),
      creative: checks(["cr_square", "cr_portrait", "cr_story", "cr_landscape", "cr_copy", "cr_cta", "cr_logo", "cr_colors", "cr_offer", "cr_specs"]),
      reporting: checks(["rp_naming", "rp_followup", "rp_lead_source", "rp_kpis", "rp_pacing"]),
    }),

    // ---- 88 · Ready to Launch: minor UTM naming inconsistency ----
    makeAudit("aud_sme", daysAgo(2), {
      projectId: "prj_sme",
      basics: {
        campaignName: "Kiddo Snacks Launch Week",
        clientName: "Kiddo Snacks Ltd",
        industry: "E-commerce & Retail",
        targetCountry: "Nigeria",
        objective: "Sales / conversions",
        startDate: inDays(4),
        owner: "Ada Obi",
        notes: "Instagram + TikTok + email list drop. Email UTMs still use the old naming pattern — align before send.",
      },
      channels: ["meta", "tiktok", "email"],
      links: {
        landingPageUrl: "https://kiddosnacks.shop/launch",
        thankYouPageUrl: "https://kiddosnacks.shop/launch/order-confirmed",
        whatsappLink: "",
        bookingLink: "",
        formUrl: "",
        paymentLink: "https://paystack.com/pay/kiddosnacks",
        ctaText: "Order Launch Box",
      },
      tracking: checks([
        "ga4", "gtm", "conv_events", "form_tracking", "btn_tracking", "typ_tracking",
        "utm_added", "consent_banner",
        "meta_pixel", "meta_lead", "meta_viewcontent",
        "tt_pixel", "tt_events",
        "email_tracking", "email_unsub", "email_sender",
      ]),
      creative: checks([
        "cr_square", "cr_portrait", "cr_story", "cr_copy", "cr_cta",
        "cr_logo", "cr_colors", "cr_files", "cr_specs", "cr_offer", "cr_compliance",
      ]),
      reporting: checks(["rp_naming", "rp_lead_source", "rp_crm", "rp_followup", "rp_kpis", "rp_pacing", "rp_approval"]),
    }),

    // ---- 82 · Needs Fixes: reporting structure incomplete ----
    makeAudit("aud_training", daysAgo(9), {
      projectId: "prj_training",
      basics: {
        campaignName: "Data Analytics Bootcamp — Cohort 12",
        clientName: "BrightPath Academy",
        industry: "Training & Coaching",
        targetCountry: "Kenya",
        objective: "Event registration",
        startDate: inDays(14),
        owner: "Chris Chukwuma",
        notes: "Enrolment webinar registrations. Tracking verified; weekly reporting owner and KPIs still not agreed with the client.",
      },
      channels: ["linkedin", "whatsapp", "email"],
      links: {
        landingPageUrl: "https://brightpathacademy.co/bootcamp",
        thankYouPageUrl: "https://brightpathacademy.co/bootcamp/registered",
        whatsappLink: "https://wa.me/254701234567?text=Hi%2C%20I%27m%20interested%20in%20Cohort%2012",
        bookingLink: "",
        formUrl: "https://brightpathacademy.co/bootcamp/register",
        paymentLink: "",
        ctaText: "Save My Webinar Seat",
      },
      tracking: checks([
        "ga4", "gtm", "conv_events", "form_tracking", "wa_click_tracking",
        "utm_added",
        "li_insight", "li_conv",
        "email_tracking", "email_utm", "email_unsub", "email_sender",
        "wa_tested", "wa_number", "wa_handoff",
      ]),
      creative: checks([
        "cr_square", "cr_portrait", "cr_copy", "cr_cta",
        "cr_logo", "cr_colors", "cr_specs", "cr_offer", "cr_compliance",
      ]),
      reporting: checks(["rp_utm_structure", "rp_crm"]),
    }),

    // ---- 91 · Ready to Launch: no critical issues ----
    makeAudit("aud_agency", daysAgo(1), {
      projectId: "prj_agency",
      basics: {
        campaignName: "Nova Fitness — Premium PT Consult Drive",
        clientName: "Nova Fitness Studios",
        industry: "Professional Services",
        targetCountry: "United Kingdom",
        objective: "Consultation bookings",
        startDate: inDays(7),
        owner: "Sam Ferris",
        notes: "Reference setup — fully QA'd across tracking, lead flow, and reporting. Use this audit as the template for other clients.",
      },
      channels: ["meta", "linkedin"],
      links: {
        landingPageUrl: "https://novafitness.com/pt-consult",
        thankYouPageUrl: "https://novafitness.com/pt-consult/booked",
        whatsappLink: "",
        bookingLink: "https://cal.com/novafitness/consult",
        formUrl: "https://novafitness.com/pt-consult#book",
        paymentLink: "",
        ctaText: "Book Your Free Consult",
      },
      tracking: checks([
        "ga4", "gtm", "conv_events", "form_tracking", "typ_tracking",
        "utm_added", "consent_banner",
        "meta_pixel", "meta_lead",
        "li_insight", "li_conv",
      ]),
      creative: checks([
        "cr_square", "cr_portrait", "cr_copy", "cr_cta",
        "cr_colors", "cr_specs", "cr_offer", "cr_compliance",
      ]),
      reporting: checks([
        "rp_naming", "rp_utm_structure", "rp_weekly", "rp_lead_source", "rp_crm",
        "rp_followup", "rp_kpis", "rp_approval",
      ]),
    }),
  ];

  const utms: UTM[] = [
    {
      id: "utm_1",
      projectId: "prj_ait",
      websiteUrl: "https://ait.edu.gh/september-intake",
      source: "facebook",
      medium: "paid_social",
      campaign: "ait-sept-intake-202607",
      term: "",
      content: "carousel-eng-programs",
      finalUrl:
        "https://ait.edu.gh/september-intake?utm_source=facebook&utm_medium=paid_social&utm_campaign=ait-sept-intake-202607&utm_content=carousel-eng-programs",
      createdAt: daysAgo(4),
    },
    {
      id: "utm_2",
      projectId: "prj_ait",
      websiteUrl: "https://ait.edu.gh/september-intake",
      source: "google",
      medium: "cpc",
      campaign: "ait-sept-intake-202607",
      term: "engineering-degree-ghana",
      content: "",
      finalUrl:
        "https://ait.edu.gh/september-intake?utm_source=google&utm_medium=cpc&utm_campaign=ait-sept-intake-202607&utm_term=engineering-degree-ghana",
      createdAt: daysAgo(4),
    },
    {
      id: "utm_3",
      projectId: "prj_sme",
      websiteUrl: "https://kiddosnacks.shop/launch",
      source: "instagram",
      medium: "paid_social",
      campaign: "kiddo-launch-week-202607",
      term: "",
      content: "reel-taste-test",
      finalUrl:
        "https://kiddosnacks.shop/launch?utm_source=instagram&utm_medium=paid_social&utm_campaign=kiddo-launch-week-202607&utm_content=reel-taste-test",
      createdAt: daysAgo(2),
    },
    {
      id: "utm_4",
      projectId: "prj_training",
      websiteUrl: "https://brightpathacademy.co/bootcamp",
      source: "newsletter",
      medium: "email",
      campaign: "cohort12-webinar-202607",
      term: "",
      content: "cta-button",
      finalUrl:
        "https://brightpathacademy.co/bootcamp?utm_source=newsletter&utm_medium=email&utm_campaign=cohort12-webinar-202607&utm_content=cta-button",
      createdAt: daysAgo(8),
    },
    {
      id: "utm_5",
      projectId: "prj_agency",
      websiteUrl: "https://novafitness.com/pt-consult",
      source: "linkedin",
      medium: "paid_social",
      campaign: "nova-pt-consult-202607",
      term: "",
      content: "single-image-founder",
      finalUrl:
        "https://novafitness.com/pt-consult?utm_source=linkedin&utm_medium=paid_social&utm_campaign=nova-pt-consult-202607&utm_content=single-image-founder",
      createdAt: daysAgo(1),
    },
  ];

  const reports: Report[] = audits.map((a) => ({
    id: `rep_${a.id.slice(4)}`,
    auditId: a.id,
    title: `${a.basics.campaignName} — Readiness Report`,
    createdAt: a.createdAt,
  }));

  return {
    user: null,
    settings: { ...DEFAULT_SETTINGS },
    projects,
    audits,
    utms,
    reports,
    auditsUsedThisMonth: USAGE_BASELINE.pro,
  };
}
