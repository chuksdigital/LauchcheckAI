# LaunchCheck AI

The campaign readiness and tracking QA platform for teams that run paid ads. LaunchCheck AI audits a
campaign's landing page, tracking setup, UTMs, forms, WhatsApp links, creative assets, and reporting
readiness **before** budget goes live — producing a weighted readiness score, prioritized fixes, and a
client-ready report.

## Tech stack

- **Vite + React 18 + TypeScript** single-page app (HashRouter)
- **Tailwind CSS** for styling
- **Serverless page scanner** — a Node function (`api/scan.ts`) that fetches a landing page and detects the
  tracking tags actually installed (GA4, GTM, Meta Pixel, TikTok, LinkedIn, Microsoft UET, Google Ads,
  Clarity, Hotjar, consent banners, forms). SSRF-hardened.
- Client state persists to **localStorage** (no backend database yet — see Roadmap).

## Local development

```bash
npm install
npm run dev        # http://localhost:5173  (includes the /api/scan endpoint via a Vite middleware)
```

Other scripts:

```bash
npm run build      # type-check + production build to dist/
npm run preview    # preview the production build
```

## The page scanner

`GET /api/scan?url=<page>` returns JSON describing the tracking tags detected on a page.

- Core logic: `src/server/scanner.ts` (`scanUrl()`) — shared by the Vercel function and the Vite dev middleware.
- Client helper + types: `src/lib/scan.ts` (browser-safe).
- UI: `src/components/ScanPanel.tsx`, embedded in the New Audit flow (Step 3).

Security: the endpoint fetches user-supplied URLs, so every hostname is DNS-resolved and every resolved IP
(and each redirect hop) is checked against private/reserved ranges. Requests time out at 9s and read at most
1.5MB of HTML.

## Deployment (Vercel)

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project → import the repo**. The Vite framework preset and the `/api` function are
   auto-detected (`vercel.json` is included). No environment variables are required.
3. After the first deploy, sanity-check the function:
   `https://<your-app>.vercel.app/api/scan?url=https://example.com`
4. Add a custom domain in the Vercel dashboard and point your DNS. HTTPS is automatic.

Netlify or Cloudflare Pages + Functions work equivalently; only the function wrapper would change.

## Roadmap to a production SaaS

The app is currently frontend-only (auth, plans, and billing are simulated; data lives in localStorage).
To operate as a paid product, add:

- **Auth** — Clerk or Supabase Auth
- **Database** — Supabase or Neon (Postgres) to persist users, projects, audits, UTMs, and reports server-side
- **Billing** — Stripe subscriptions wired to the existing Free / Basic / Pro / Agency plans
- **Scanner v2** — scheduled re-scans / launch-day monitoring, and deeper checks (page speed, redirects, form testing)
