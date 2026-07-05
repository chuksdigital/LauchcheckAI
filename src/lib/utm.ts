import { isValidUrl, normalizeUrl } from "./types";

export interface UtmFields {
  websiteUrl: string;
  source: string;
  medium: string;
  campaign: string;
  term: string;
  content: string;
}

export interface UtmPreset {
  id: string;
  label: string;
  source: string;
  medium: string;
}

export const UTM_PRESETS: UtmPreset[] = [
  { id: "meta_fb", label: "Meta — Facebook", source: "facebook", medium: "paid_social" },
  { id: "meta_ig", label: "Meta — Instagram", source: "instagram", medium: "paid_social" },
  { id: "google", label: "Google Ads", source: "google", medium: "cpc" },
  { id: "linkedin", label: "LinkedIn Ads", source: "linkedin", medium: "paid_social" },
  { id: "tiktok", label: "TikTok Ads", source: "tiktok", medium: "paid_social" },
  { id: "email", label: "Email — Newsletter", source: "newsletter", medium: "email" },
  { id: "whatsapp", label: "WhatsApp", source: "whatsapp", medium: "messaging" },
];

export function buildUtmUrl(f: UtmFields): string {
  if (!isValidUrl(f.websiteUrl)) return "";
  const url = new URL(normalizeUrl(f.websiteUrl.trim()));
  const set = (k: string, v: string) => {
    if (v.trim()) url.searchParams.set(k, v.trim());
  };
  set("utm_source", f.source);
  set("utm_medium", f.medium);
  set("utm_campaign", f.campaign);
  set("utm_term", f.term);
  set("utm_content", f.content);
  return url.toString();
}

export interface UtmWarning {
  level: "error" | "warning";
  text: string;
}

export function validateUtm(f: UtmFields): UtmWarning[] {
  const out: UtmWarning[] = [];
  if (!f.websiteUrl.trim()) out.push({ level: "error", text: "Website URL is required." });
  else if (!isValidUrl(f.websiteUrl)) out.push({ level: "error", text: "Website URL is not a valid URL." });
  if (!f.source.trim()) out.push({ level: "error", text: "Campaign source is required." });
  if (!f.medium.trim()) out.push({ level: "error", text: "Campaign medium is required." });
  if (!f.campaign.trim()) out.push({ level: "error", text: "Campaign name is required — untagged campaigns cannot be attributed." });

  const fields: [string, string][] = [
    ["source", f.source],
    ["medium", f.medium],
    ["campaign", f.campaign],
    ["term", f.term],
    ["content", f.content],
  ];
  for (const [name, value] of fields) {
    if (/\s/.test(value.trim()))
      out.push({ level: "warning", text: `utm_${name} contains spaces — use hyphens or underscores instead ("${value.trim().replace(/\s+/g, "-").toLowerCase()}").` });
    if (/[A-Z]/.test(value))
      out.push({ level: "warning", text: `utm_${name} contains uppercase characters — UTMs are case-sensitive, keep everything lowercase.` });
  }
  return out;
}

export function suggestCampaignName(clientOrCampaign: string, objective?: string): string {
  const base = (clientOrCampaign || "campaign")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const yymm = new Date().toISOString().slice(0, 7).replace("-", "");
  const obj = objective ? `-${objective.toLowerCase().split(/[\s/]+/)[0]}` : "";
  return `${base}${obj}-${yymm}`;
}
