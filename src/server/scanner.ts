/**
 * Server-side page scanner core (framework-agnostic).
 *
 * Runs in the Vercel serverless function AND in the Vite dev middleware, so the
 * scanner behaves identically in local dev and production.
 *
 * SECURITY: this endpoint fetches an arbitrary user-supplied URL, so it is an
 * SSRF target. Every hostname is DNS-resolved and every resolved IP (and every
 * redirect hop) is checked against private / reserved ranges before we connect.
 */

import dns from "node:dns/promises";
import net from "node:net";
import type { ScanResult, Signal, SignalKey } from "../lib/scan";

const MAX_BYTES = 1_500_000; // 1.5 MB cap on the HTML we read
const TIMEOUT_MS = 9000;
const MAX_REDIRECTS = 4;
const USER_AGENT =
  "LaunchCheckBot/1.0 (+https://launchcheck.ai/bot; campaign readiness scanner)";

function emptySignals(): Record<SignalKey, Signal> {
  const keys: SignalKey[] = [
    "https", "ga4", "gtm", "metaPixel", "tiktokPixel", "linkedinInsight",
    "microsoftUet", "googleAds", "clarity", "hotjar", "consentBanner",
    "hasForm", "viewport", "legacyUA",
  ];
  return Object.fromEntries(keys.map((k) => [k, { detected: false }])) as Record<SignalKey, Signal>;
}

function fail(url: string, error: string): ScanResult {
  return { ok: false, error, url, signals: emptySignals() };
}

/* ------------------------------------------------------------------ */
/* SSRF: private / reserved IP detection                               */
/* ------------------------------------------------------------------ */

function isPrivateIPv4(ip: string): boolean {
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b] = p;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // private
  if (a === 127) return true; // loopback
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64/10
  if (a === 169 && b === 254) return true; // link-local incl. cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // private
  if (a === 192 && b === 168) return true; // private
  if (a === 192 && b === 0) return true; // 192.0.0/24, 192.0.2/24 test-net
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
  if (a === 198 && b === 51) return true; // test-net-2 198.51.100/24
  if (a === 203 && b === 0) return true; // test-net-3 203.0.113/24
  if (a >= 224) return true; // multicast + reserved + broadcast
  return false;
}

function isPrivateIPv6(ip: string): boolean {
  const lower = ip.toLowerCase();
  if (lower === "::1" || lower === "::") return true; // loopback / unspecified
  // IPv4-mapped (::ffff:a.b.c.d) — validate the embedded IPv4.
  const mapped = lower.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isPrivateIPv4(mapped[1]);
  if (lower.startsWith("fe8") || lower.startsWith("fe9") || lower.startsWith("fea") || lower.startsWith("feb"))
    return true; // link-local fe80::/10
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true; // unique local fc00::/7
  return false;
}

function isBlockedIp(ip: string): boolean {
  const kind = net.isIP(ip);
  if (kind === 4) return isPrivateIPv4(ip);
  if (kind === 6) return isPrivateIPv6(ip);
  return true; // not a recognizable IP → block
}

/** Resolve the host and confirm every address is a public, routable IP. */
async function assertPublicHost(hostname: string): Promise<void> {
  // If the host is already an IP literal, check it directly (no DNS).
  if (net.isIP(hostname)) {
    if (isBlockedIp(hostname)) throw new Error("Target resolves to a private or reserved address.");
    return;
  }
  let records: { address: string }[];
  try {
    records = await dns.lookup(hostname, { all: true });
  } catch {
    throw new Error("Could not resolve that domain.");
  }
  if (records.length === 0) throw new Error("Could not resolve that domain.");
  for (const r of records) {
    if (isBlockedIp(r.address)) throw new Error("Target resolves to a private or reserved address.");
  }
}

/* ------------------------------------------------------------------ */
/* Fetch with per-hop SSRF validation + caps                           */
/* ------------------------------------------------------------------ */

function normalize(raw: string): URL | null {
  const trimmed = raw.trim();
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const u = new URL(withProto);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (!u.hostname.includes(".") && net.isIP(u.hostname) === 0) return null;
    return u;
  } catch {
    return null;
  }
}

async function readCapped(res: Response): Promise<string> {
  const body = res.body;
  if (!body) return await res.text();
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let out = "";
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      out += decoder.decode(value, { stream: true });
      if (total >= MAX_BYTES) break;
    }
  } finally {
    try {
      await reader.cancel();
    } catch {
      /* ignore */
    }
  }
  return out;
}

interface FetchOutcome {
  html: string;
  finalUrl: string;
  status: number;
  redirected: boolean;
}

async function fetchPage(start: URL): Promise<FetchOutcome> {
  let current = start;
  let redirected = false;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublicHost(current.hostname);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let res: Response;
    try {
      res = await fetch(current.toString(), {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "user-agent": USER_AGENT,
          accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "accept-language": "en-US,en;q=0.9",
        },
      });
    } catch (e) {
      clearTimeout(timer);
      if (e instanceof Error && e.name === "AbortError") throw new Error("The page took too long to respond.");
      throw new Error("Could not connect to the page.");
    }
    clearTimeout(timer);

    // Manual redirect handling so we can re-validate each hop against SSRF rules.
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      const next = new URL(res.headers.get("location")!, current);
      if (next.protocol !== "http:" && next.protocol !== "https:") throw new Error("Redirect to an unsupported protocol.");
      current = next;
      redirected = true;
      continue;
    }

    const html = await readCapped(res);
    return { html, finalUrl: current.toString(), status: res.status, redirected };
  }
  throw new Error("Too many redirects.");
}

/* ------------------------------------------------------------------ */
/* Tag detection                                                       */
/* ------------------------------------------------------------------ */

function sig(detected: boolean, detail?: string): Signal {
  return detail && detected ? { detected, detail } : { detected };
}

function first(re: RegExp, html: string): string | undefined {
  const m = html.match(re);
  return m?.[1];
}

function detect(html: string, finalUrl: string): Record<SignalKey, Signal> {
  const s = emptySignals();

  s.https = sig(finalUrl.startsWith("https:"));

  const ga4Id = first(/["'](G-[A-Z0-9]{4,})["']/i, html) || first(/gtag\/js\?id=(G-[A-Z0-9]{4,})/i, html);
  s.ga4 = sig(!!ga4Id || /googletagmanager\.com\/gtag\/js/i.test(html), ga4Id);

  const gtmId = first(/["'](GTM-[A-Z0-9]{4,})["']/i, html) || first(/gtm\.js\?id=(GTM-[A-Z0-9]+)/i, html);
  s.gtm = sig(!!gtmId || /googletagmanager\.com\/gtm\.js/i.test(html), gtmId);

  const fbId =
    first(/fbq\(\s*['"]init['"]\s*,\s*['"](\d{6,})['"]/i, html) || first(/facebook\.com\/tr\?id=(\d{6,})/i, html);
  s.metaPixel = sig(
    !!fbId || /connect\.facebook\.net\/[^"']*fbevents\.js/i.test(html) || /\bfbq\(/i.test(html),
    fbId ? `Pixel ID ${fbId}` : undefined
  );

  s.tiktokPixel = sig(/analytics\.tiktok\.com/i.test(html) || /\bttq\.(load|page|track|instance)\b/i.test(html));

  s.linkedinInsight = sig(/snap\.licdn\.com/i.test(html) || /_linkedin_partner_id/i.test(html));

  s.microsoftUet = sig(/bat\.bing\.com/i.test(html) || /\buetq\b/i.test(html));

  const awId = first(/["'](AW-\d{6,})["']/i, html);
  s.googleAds = sig(
    !!awId || /googleadservices\.com/i.test(html) || /google_conversion_id/i.test(html),
    awId
  );

  s.clarity = sig(/clarity\.ms\/tag/i.test(html) || /\bclarity\s*\(/i.test(html) || /window\.clarity/i.test(html));

  s.hotjar = sig(/static\.hotjar\.com/i.test(html) || /\bhjid\b/i.test(html));

  const cmp = /cookiebot|onetrust|optanon|cookieyes|__tcfapi|iubenda|termly|usercentrics|cookieconsent|cky-consent/i.exec(html);
  s.consentBanner = sig(!!cmp, cmp ? cmp[0].toLowerCase().replace(/^__/, "") : undefined);

  const forms = html.match(/<form[\s>]/gi);
  s.hasForm = sig(!!forms, forms ? `${forms.length} form${forms.length > 1 ? "s" : ""} found` : undefined);

  s.viewport = sig(/<meta[^>]+name=["']viewport["']/i.test(html));

  const ua = first(/["'](UA-\d{4,}-\d+)["']/i, html);
  s.legacyUA = sig(!!ua, ua);

  return s;
}

/* ------------------------------------------------------------------ */
/* Public entry point                                                  */
/* ------------------------------------------------------------------ */

export async function scanUrl(rawUrl: string): Promise<ScanResult> {
  if (!rawUrl || typeof rawUrl !== "string") return fail(String(rawUrl ?? ""), "No URL provided.");
  if (rawUrl.length > 2048) return fail(rawUrl, "That URL is too long.");

  const url = normalize(rawUrl);
  if (!url) return fail(rawUrl, "That doesn't look like a valid website URL.");

  const started = Date.now();
  try {
    const { html, finalUrl, status, redirected } = await fetchPage(url);
    const responseTimeMs = Date.now() - started;

    if (status >= 400) {
      return {
        ok: false,
        error: `The page returned HTTP ${status}. Check the URL is correct and publicly reachable.`,
        url: url.toString(),
        finalUrl,
        statusCode: status,
        redirected,
        responseTimeMs,
        signals: emptySignals(),
      };
    }

    const title = first(/<title[^>]*>([^<]{1,300})<\/title>/i, html)?.trim();
    return {
      ok: true,
      url: url.toString(),
      finalUrl,
      statusCode: status,
      redirected,
      responseTimeMs,
      title: title || undefined,
      signals: detect(html, finalUrl),
    };
  } catch (e) {
    return fail(url.toString(), e instanceof Error ? e.message : "The scan failed.");
  }
}
