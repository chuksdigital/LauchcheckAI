/**
 * Shared types + client helper for the serverless page scanner.
 * This file is browser-safe (no Node imports) so it can be used by UI code
 * and imported by the server core for its type definitions.
 */

export type SignalKey =
  | "https"
  | "ga4"
  | "gtm"
  | "metaPixel"
  | "tiktokPixel"
  | "linkedinInsight"
  | "microsoftUet"
  | "googleAds"
  | "clarity"
  | "hotjar"
  | "consentBanner"
  | "hasForm"
  | "viewport"
  | "legacyUA";

export interface Signal {
  detected: boolean;
  detail?: string;
}

export interface ScanResult {
  ok: boolean;
  /** Populated when ok === false. */
  error?: string;
  url: string;
  finalUrl?: string;
  statusCode?: number;
  redirected?: boolean;
  responseTimeMs?: number;
  title?: string;
  signals: Record<SignalKey, Signal>;
}

/** Human-facing metadata for each signal, in display order. */
export const SIGNAL_META: { key: SignalKey; label: string; positive: boolean }[] = [
  { key: "https", label: "Served over HTTPS", positive: true },
  { key: "ga4", label: "Google Analytics 4", positive: true },
  { key: "gtm", label: "Google Tag Manager", positive: true },
  { key: "metaPixel", label: "Meta Pixel", positive: true },
  { key: "tiktokPixel", label: "TikTok Pixel", positive: true },
  { key: "linkedinInsight", label: "LinkedIn Insight Tag", positive: true },
  { key: "microsoftUet", label: "Microsoft / Bing UET", positive: true },
  { key: "googleAds", label: "Google Ads tag", positive: true },
  { key: "clarity", label: "Microsoft Clarity", positive: true },
  { key: "hotjar", label: "Hotjar", positive: true },
  { key: "consentBanner", label: "Consent / cookie banner", positive: true },
  { key: "hasForm", label: "Lead form on page", positive: true },
  { key: "viewport", label: "Mobile viewport tag", positive: true },
  // legacyUA is a warning when detected, so "positive" is inverted in the UI.
  { key: "legacyUA", label: "Legacy Universal Analytics (deprecated)", positive: false },
];

/**
 * Which detected signals we're confident enough to auto-tick on the tracking
 * checklist. Presence of a tag in the page HTML is strong evidence it's installed.
 * Deliberately conservative: we do NOT infer conversion events, form-submission
 * tracking, or CAPI from HTML alone — those still require human confirmation.
 */
export const SIGNAL_TO_CHECK: Partial<Record<SignalKey, string>> = {
  ga4: "ga4",
  gtm: "gtm",
  metaPixel: "meta_pixel",
  tiktokPixel: "tt_pixel",
  linkedinInsight: "li_insight",
  clarity: "clarity",
  consentBanner: "consent_banner",
  googleAds: "g_tag",
};

/** Checklist ids that scanning can confidently pre-fill from the detected signals. */
export function checksFromScan(result: ScanResult): string[] {
  const ids: string[] = [];
  for (const [signal, checkId] of Object.entries(SIGNAL_TO_CHECK) as [SignalKey, string][]) {
    if (result.signals[signal]?.detected) ids.push(checkId);
  }
  return ids;
}

/** Call the serverless scan endpoint. Never throws — returns a failed ScanResult instead. */
export async function scanPage(url: string): Promise<ScanResult> {
  const empty: Record<SignalKey, Signal> = Object.fromEntries(
    SIGNAL_META.map((s) => [s.key, { detected: false }])
  ) as Record<SignalKey, Signal>;
  try {
    const res = await fetch(`/api/scan?url=${encodeURIComponent(url)}`, {
      headers: { accept: "application/json" },
    });
    const data = (await res.json()) as ScanResult;
    if (!res.ok || !data || typeof data !== "object") {
      return { ok: false, error: data?.error || `Scan failed (HTTP ${res.status}).`, url, signals: empty };
    }
    // Guard against a partial payload.
    return { ...data, signals: { ...empty, ...(data.signals || {}) } };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Could not reach the scanner.",
      url,
      signals: empty,
    };
  }
}
