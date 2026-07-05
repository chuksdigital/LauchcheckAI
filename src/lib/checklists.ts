import type { CategoryId, PlatformId } from "./types";

export interface CheckItem {
  id: string;
  label: string;
  /** Categories this item contributes to, with a relative weight. */
  categories: Partial<Record<CategoryId, number>>;
  /** Only applicable when one of these platforms is selected. Omit = always applicable. */
  platforms?: PlatformId[];
  /** Section heading used to group items in the audit flow. */
  group: string;
  critical?: boolean;
}

export const TRACKING_CHECKS: CheckItem[] = [
  // ---- General tracking ----
  { id: "ga4", label: "GA4 installed", group: "General Tracking", categories: { tracking: 2, reporting: 3 } },
  { id: "gtm", label: "Google Tag Manager installed", group: "General Tracking", categories: { tracking: 2 } },
  { id: "conv_events", label: "Conversion events configured", group: "General Tracking", categories: { tracking: 3, reporting: 2 }, critical: true },
  { id: "form_tracking", label: "Form submission tracking", group: "General Tracking", categories: { tracking: 2, leadCapture: 3 } },
  { id: "btn_tracking", label: "Button click tracking", group: "General Tracking", categories: { tracking: 1 } },
  { id: "wa_click_tracking", label: "WhatsApp click tracking", group: "General Tracking", categories: { tracking: 1, whatsappJourney: 2 }, platforms: ["whatsapp"] },
  { id: "typ_tracking", label: "Thank-you page tracking", group: "General Tracking", categories: { tracking: 2, leadCapture: 2 } },
  { id: "utm_added", label: "UTM parameters added to all campaign links", group: "General Tracking", categories: { utm: 5 }, critical: true },
  { id: "consent_banner", label: "Consent banner configured", group: "General Tracking", categories: { compliance: 3 } },
  { id: "clarity", label: "Microsoft Clarity installed", group: "General Tracking", categories: { reporting: 1 } },

  // ---- Meta Ads ----
  { id: "meta_pixel", label: "Meta Pixel installed", group: "Meta Ads", categories: { tracking: 3 }, platforms: ["meta"], critical: true },
  { id: "meta_capi", label: "Conversions API configured", group: "Meta Ads", categories: { tracking: 2 }, platforms: ["meta"] },
  { id: "meta_lead", label: "Lead event configured", group: "Meta Ads", categories: { tracking: 2, leadCapture: 1 }, platforms: ["meta"] },
  { id: "meta_viewcontent", label: "ViewContent event configured", group: "Meta Ads", categories: { tracking: 1 }, platforms: ["meta"] },
  { id: "meta_wa_event", label: "WhatsApp click event configured", group: "Meta Ads", categories: { tracking: 1, whatsappJourney: 1 }, platforms: ["meta"] },

  // ---- Google Ads ----
  { id: "g_conv_action", label: "Conversion action created", group: "Google Ads", categories: { tracking: 3 }, platforms: ["google", "youtube"], critical: true },
  { id: "g_linker", label: "Conversion linker enabled", group: "Google Ads", categories: { tracking: 1 }, platforms: ["google", "youtube"] },
  { id: "g_enhanced", label: "Enhanced conversions considered", group: "Google Ads", categories: { tracking: 1 }, platforms: ["google", "youtube"] },
  { id: "g_tag", label: "Google Ads tag or GTM setup completed", group: "Google Ads", categories: { tracking: 2 }, platforms: ["google", "youtube"] },

  // ---- LinkedIn Ads ----
  { id: "li_insight", label: "LinkedIn Insight Tag installed", group: "LinkedIn Ads", categories: { tracking: 2 }, platforms: ["linkedin"] },
  { id: "li_conv", label: "Conversion rules configured", group: "LinkedIn Ads", categories: { tracking: 2 }, platforms: ["linkedin"] },

  // ---- TikTok Ads ----
  { id: "tt_pixel", label: "TikTok Pixel installed", group: "TikTok Ads", categories: { tracking: 2 }, platforms: ["tiktok"] },
  { id: "tt_events", label: "TikTok events configured", group: "TikTok Ads", categories: { tracking: 2 }, platforms: ["tiktok"] },

  // ---- Email ----
  { id: "email_tracking", label: "Email tracking enabled", group: "Email", categories: { tracking: 1, reporting: 1 }, platforms: ["email"] },
  { id: "email_utm", label: "Email links tagged with UTMs", group: "Email", categories: { utm: 2 }, platforms: ["email"] },
  { id: "email_unsub", label: "Unsubscribe link included", group: "Email", categories: { compliance: 2 }, platforms: ["email"] },
  { id: "email_sender", label: "Sender domain verified", group: "Email", categories: { compliance: 1 }, platforms: ["email"] },

  // ---- WhatsApp ----
  { id: "wa_tested", label: "WhatsApp link tested", group: "WhatsApp", categories: { whatsappJourney: 3 }, platforms: ["whatsapp"], critical: true },
  { id: "wa_number", label: "Phone number correct", group: "WhatsApp", categories: { whatsappJourney: 2 }, platforms: ["whatsapp"] },
  { id: "wa_prefill", label: "Message prefill added", group: "WhatsApp", categories: { whatsappJourney: 1 }, platforms: ["whatsapp"] },
  { id: "wa_handoff", label: "Lead handoff process defined", group: "WhatsApp", categories: { whatsappJourney: 2, leadCapture: 1 }, platforms: ["whatsapp"] },
  { id: "wa_sla", label: "Response SLA defined", group: "WhatsApp", categories: { whatsappJourney: 1 }, platforms: ["whatsapp"] },
];

export const CREATIVE_CHECKS: CheckItem[] = [
  { id: "cr_square", label: "Square 1:1 creative available", group: "Formats", categories: { creative: 2 } },
  { id: "cr_portrait", label: "Portrait 4:5 creative available", group: "Formats", categories: { creative: 2 } },
  { id: "cr_story", label: "Story / Reel 9:16 creative available", group: "Formats", categories: { creative: 2 } },
  { id: "cr_landscape", label: "Landscape 16:9 video available", group: "Formats", categories: { creative: 1 } },
  { id: "cr_copy", label: "Copy approved", group: "Content", categories: { creative: 2 } },
  { id: "cr_cta", label: "CTA clear", group: "Content", categories: { creative: 2 } },
  { id: "cr_logo", label: "Logo included where needed", group: "Brand", categories: { creative: 1 } },
  { id: "cr_colors", label: "Brand colors followed", group: "Brand", categories: { creative: 1 } },
  { id: "cr_files", label: "File names organized", group: "Operations", categories: { creative: 1, reporting: 1 } },
  { id: "cr_specs", label: "Platform specs checked", group: "Operations", categories: { creative: 2 } },
  { id: "cr_offer", label: "Offer is clear", group: "Content", categories: { creative: 2 } },
  { id: "cr_compliance", label: "Compliance reviewed", group: "Operations", categories: { creative: 1, compliance: 2 } },
];

export const REPORTING_CHECKS: CheckItem[] = [
  { id: "rp_naming", label: "Campaign naming convention defined", group: "Reporting Structure", categories: { reporting: 2 } },
  { id: "rp_utm_structure", label: "UTM structure defined", group: "Reporting Structure", categories: { reporting: 1, utm: 2 } },
  { id: "rp_weekly", label: "Weekly reporting template prepared", group: "Reporting Structure", categories: { reporting: 2 } },
  { id: "rp_lead_source", label: "Lead source tracking defined", group: "Reporting Structure", categories: { reporting: 2 } },
  { id: "rp_crm", label: "CRM / contact list destination confirmed", group: "Lead Handling", categories: { leadCapture: 2, reporting: 1 }, critical: true },
  { id: "rp_followup", label: "Lead follow-up owner assigned", group: "Lead Handling", categories: { leadCapture: 1, reporting: 1 } },
  { id: "rp_kpis", label: "Performance KPIs defined", group: "Launch Review", categories: { reporting: 2 } },
  { id: "rp_pacing", label: "Budget pacing review process defined", group: "Launch Review", categories: { reporting: 1 } },
  { id: "rp_approval", label: "Client / internal approval completed", group: "Launch Review", categories: { reporting: 1, compliance: 1 } },
];

export const ALL_CHECKS = [...TRACKING_CHECKS, ...CREATIVE_CHECKS, ...REPORTING_CHECKS];

export function checkApplies(item: CheckItem, channels: PlatformId[]): boolean {
  if (!item.platforms) return true;
  return item.platforms.some((p) => channels.includes(p));
}

/** Tracking checks grouped by section, filtered to selected channels. */
export function applicableTrackingGroups(channels: PlatformId[]): { group: string; items: CheckItem[] }[] {
  const groups: { group: string; items: CheckItem[] }[] = [];
  for (const item of TRACKING_CHECKS) {
    if (!checkApplies(item, channels)) continue;
    let g = groups.find((x) => x.group === item.group);
    if (!g) {
      g = { group: item.group, items: [] };
      groups.push(g);
    }
    g.items.push(item);
  }
  return groups;
}
