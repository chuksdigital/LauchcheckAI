/**
 * Vercel serverless function: GET /api/scan?url=<page>
 *
 * Runs on the Node.js runtime (needs node:dns / node:net for SSRF checks —
 * the Edge runtime does not provide them). The heavy lifting lives in the
 * shared core so local dev (Vite middleware) and production behave identically.
 */

import { scanUrl } from "../src/server/scanner";

// Minimal request/response shapes — avoids a hard dependency on @vercel/node types.
interface Req {
  method?: string;
  query: Record<string, string | string[] | undefined>;
}
interface Res {
  status: (code: number) => Res;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
}

export default async function handler(req: Req, res: Res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method && req.method !== "GET") {
    res.status(405).json({ ok: false, error: "Method not allowed. Use GET." });
    return;
  }

  const raw = req.query.url;
  const url = Array.isArray(raw) ? raw[0] : raw;
  if (!url) {
    res.status(400).json({ ok: false, error: "Missing ?url parameter." });
    return;
  }

  const result = await scanUrl(url);
  res.status(result.ok ? 200 : 200).json(result); // Always 200: errors are carried in the payload.
}
