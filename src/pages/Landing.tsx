import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Gauge,
  Image,
  Link2,
  ListChecks,
  MessageCircle,
  MonitorSmartphone,
  PieChart,
  Radar,
  Search,
  ShieldCheck,
  Sparkles,
  Wallet,
  XCircle,
} from "lucide-react";
import { Logo } from "../components/ui";

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const VALUE_CHIPS = [
  { icon: Wallet, label: "Save ad budget" },
  { icon: AlertOctagon, label: "Catch critical issues" },
  { icon: ShieldCheck, label: "Launch with confidence" },
];

const TRUST_SEGMENTS = ["Agencies", "Admissions Teams", "SMEs", "Consultants", "Real Estate Marketers", "Training Institutions"];

const PAIN_CARDS = [
  "Forms not sending leads to the right place",
  "Meta Pixel or GA4 missing",
  "No conversion events configured",
  "WhatsApp links broken or untested",
  "UTMs inconsistent or missing",
  "Thank-you pages not tracking conversions",
  "Creative sizes incomplete",
  "No reporting structure before launch",
];

const SOLUTION_CARDS = [
  {
    icon: Search,
    title: "Audit campaign readiness",
    body: "Check landing pages, links, tracking, UTMs, forms, and creative assets before launch.",
  },
  {
    icon: AlertOctagon,
    title: "Find critical issues early",
    body: "Identify setup gaps that can damage attribution, reporting, lead flow, or conversion tracking.",
  },
  {
    icon: FileText,
    title: "Generate client-ready reports",
    body: "Export polished reports for approvals, client reviews, and internal launch documentation.",
  },
  {
    icon: ListChecks,
    title: "Standardize launch QA",
    body: "Give your team a repeatable pre-launch process instead of relying on memory or scattered checklists.",
  },
];

const HOW_STEPS = [
  { n: "01", title: "Add your campaign", body: "Enter the campaign name, objective, target country, platforms, and launch details." },
  { n: "02", title: "Check your setup", body: "Review landing page, tracking, UTMs, lead capture, WhatsApp links, creative assets, and reporting readiness." },
  { n: "03", title: "Get your readiness score", body: "See what is ready, what needs attention, and what should be fixed before launch." },
  { n: "04", title: "Export the report", body: "Share a polished campaign readiness report with your client, team, or manager." },
];

const FEATURES: { icon: typeof Gauge; title: string; body: string; badge?: string }[] = [
  { icon: Radar, title: "Automated Page Scan", body: "Paste your landing page URL and we detect the tracking tags actually installed — GA4, GTM, Meta Pixel, TikTok, LinkedIn, and more — then pre-fill the checklist.", badge: "New" },
  { icon: Gauge, title: "Campaign Readiness Score", body: "One weighted score out of 100 that tells you instantly whether a campaign is safe to fund." },
  { icon: ListChecks, title: "Tracking Setup Checklist", body: "Platform-specific checks for GA4, GTM, Meta Pixel, CAPI, Google Ads conversions, LinkedIn and TikTok tags." },
  { icon: Link2, title: "UTM Builder", body: "Generate clean, consistent campaign URLs with platform presets and automatic naming warnings." },
  { icon: MessageCircle, title: "WhatsApp Link QA", body: "Verify the number, prefill message, click tracking, and human handoff behind every wa.me link." },
  { icon: MonitorSmartphone, title: "Landing Page Review", body: "Confirm the destination, thank-you page, and primary CTA before a single click is paid for." },
  { icon: Image, title: "Creative Asset Checklist", body: "Catch missing 1:1, 4:5, 9:16, and 16:9 formats before platforms auto-crop your ads." },
  { icon: PieChart, title: "Reporting Readiness Review", body: "Lock in KPIs, lead source tracking, follow-up owners, and a weekly review cadence pre-launch." },
  { icon: FileText, title: "Client-Ready Reports", body: "Branded, executive-friendly readiness reports you can send to clients or stakeholders as-is." },
];

const USE_CASES = [
  { title: "Marketing Agencies", body: "Audit client campaigns before launch and send professional readiness reports." },
  { title: "Admissions Teams", body: "Check enrolment campaigns, WhatsApp links, lead forms, and reporting readiness before campaigns go live." },
  { title: "SMEs", body: "Avoid wasting limited ad budgets because of broken tracking or poor setup." },
  { title: "Consultants", body: "Standardize pre-launch reviews and give clients clearer recommendations." },
  { title: "Real Estate Marketers", body: "Confirm forms, calls, WhatsApp links, and conversion tracking before sending traffic." },
  { title: "Training Institutions", body: "Review enrolment funnels, lead capture, email follow-up, and campaign reporting before launch." },
];

const PREVIEW_PLANS = [
  {
    name: "Free",
    price: 0,
    blurb: "Test the basics before your next launch.",
    heading: null,
    highlights: ["1 campaign audit/month", "Basic readiness score", "UTM builder access", "Watermarked sample report"],
    cta: "Start Free",
  },
  {
    name: "Basic",
    price: 39,
    blurb: "For freelancers and solo marketers running occasional campaigns.",
    heading: "Everything in Free, plus:",
    highlights: ["5 campaign audits/month", "Saved UTM links", "Basic PDF reports", "Audit history"],
    cta: "Start Basic Plan",
  },
  {
    name: "Pro",
    price: 99,
    blurb: "For active teams that need stronger audit logic, AI recommendations, and branded reports.",
    heading: "Everything in Basic, plus:",
    highlights: [
      "25 campaign audits/month",
      "AI recommendations",
      "Branded PDF reports",
      "Saved projects",
      "Reporting readiness checks",
      "Shareable client reports",
      "Priority support",
    ],
    cta: "Start Pro Plan",
    popular: true,
  },
  {
    name: "Agency",
    price: 249,
    blurb: "For agencies and consultants managing multiple client campaigns.",
    heading: "Everything in Pro, plus:",
    highlights: [
      "100 campaign audits/month",
      "Client workspaces",
      "White-label reports",
      "Team members",
      "Advanced reporting",
      "Multi-client audit history",
    ],
    cta: "Start Agency Plan",
  },
];

const HOME_FAQS = [
  ["Can I start for free?", "Yes. The Free plan includes 1 campaign audit per month so you can test the core readiness check before upgrading."],
  ["Is LaunchCheck AI only for paid ads?", "No. It is built mainly for paid media readiness, but it can also support organic campaigns, email campaigns, WhatsApp campaigns, and launch workflows."],
  ["Which plan is best for most teams?", "Pro is the best default for active teams because it includes AI recommendations, branded reports, saved projects, and reporting readiness checks."],
  ["Can agencies use it for multiple clients?", "Yes. The Agency plan includes client workspaces, white-label reports, team members, and multi-client audit history."],
];

const HERO_CATEGORIES = [
  { label: "Landing Page", score: 82 },
  { label: "Tracking", score: 65 },
  { label: "UTM Setup", score: 90 },
  { label: "Lead Flow", score: 70 },
  { label: "Creatives", score: 80 },
  { label: "Reporting", score: 60 },
  { label: "Compliance", score: 95 },
];

const DASH_AUDITS = [
  { name: "AIT September Admissions", score: 78, status: "Needs Fixes", tone: "amber" },
  { name: "Real Estate Lead Campaign", score: 54, status: "Critical Issues", tone: "red" },
  { name: "SME Product Launch", score: 88, status: "Ready to Launch", tone: "green" },
  { name: "Training Program Enrolment", score: 82, status: "Needs Fixes", tone: "amber" },
  { name: "Agency Client Meta Ads", score: 91, status: "Ready to Launch", tone: "green" },
];

const DASH_ISSUES = [
  ["Missing Meta Pixel", 3],
  ["No thank-you page", 3],
  ["UTM inconsistency", 2],
  ["WhatsApp link not tested", 2],
  ["Form tracking incomplete", 2],
] as const;

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

function barColor(score: number) {
  return score >= 85 ? "bg-accent-500" : score >= 65 ? "bg-amber-400" : "bg-red-400";
}
function textTone(tone: string) {
  return tone === "green" ? "text-accent-600 bg-accent-50 border-accent-200" : tone === "amber" ? "text-amber-600 bg-amber-50 border-amber-200" : "text-red-600 bg-red-50 border-red-200";
}

function SectionHeading({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center mb-12">
      {eyebrow && <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600 mb-3">{eyebrow}</div>}
      <h2 className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-navy-900 leading-tight">{title}</h2>
      {sub && <p className="mt-4 text-[15px] text-slate-500 leading-relaxed">{sub}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero audit mockup                                                   */
/* ------------------------------------------------------------------ */

function HeroMockup() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 rounded-[32px] bg-gradient-to-br from-brand-500/25 via-accent-500/10 to-transparent blur-2xl" aria-hidden />
      <div className="relative rounded-2xl border border-white/10 bg-navy-800/80 backdrop-blur shadow-lift overflow-hidden text-left">
        {/* Window chrome */}
        <div className="flex items-center gap-2 border-b border-white/10 bg-navy-900/70 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-accent-400/70" />
          <span className="ml-3 text-[11px] font-medium text-white/40">launchcheck.ai — Campaign Audit</span>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-white/40">Campaign audit</div>
              <div className="mt-1 text-[15px] font-bold text-white leading-snug">AIT September Admissions Campaign</div>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/10 px-2.5 py-1 text-[11px] font-bold text-amber-300">
                <AlertTriangle className="h-3 w-3" /> Launch After Fixes
              </span>
            </div>
            <div className="text-right shrink-0">
              <div className="text-4xl font-extrabold text-white leading-none">78<span className="text-base font-semibold text-white/40">/100</span></div>
              <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-white/40">Readiness score</div>
            </div>
          </div>

          {/* Counts */}
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-2.5">
              <div className="text-lg font-extrabold text-red-300 leading-none">3</div>
              <div className="mt-1 text-[10px] font-semibold text-white/50">Critical issues</div>
            </div>
            <div className="rounded-xl border border-amber-400/20 bg-amber-400/10 px-3 py-2.5">
              <div className="text-lg font-extrabold text-amber-300 leading-none">5</div>
              <div className="mt-1 text-[10px] font-semibold text-white/50">Warnings</div>
            </div>
            <div className="rounded-xl border border-accent-400/20 bg-accent-400/10 px-3 py-2.5">
              <div className="text-lg font-extrabold text-accent-300 leading-none">24</div>
              <div className="mt-1 text-[10px] font-semibold text-white/50">Passed checks</div>
            </div>
          </div>

          {/* Category bars */}
          <div className="mt-5 space-y-2.5">
            {HERO_CATEGORIES.map((c) => (
              <div key={c.label} className="flex items-center gap-3">
                <span className="w-24 shrink-0 text-[11px] font-semibold text-white/60">{c.label}</span>
                <div className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden">
                  <div className={`h-full rounded-full ${barColor(c.score)}`} style={{ width: `${c.score}%` }} />
                </div>
                <span className="w-8 shrink-0 text-right text-[11px] font-bold text-white/80">{c.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating chip */}
      <div className="absolute -bottom-5 -left-4 hidden sm:flex items-center gap-2.5 rounded-xl border border-white/10 bg-navy-900/90 backdrop-blur px-4 py-3 shadow-lift">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500/15 text-accent-400"><CheckCircle2 className="h-4 w-4" /></span>
        <div>
          <div className="text-xs font-bold text-white">Report exported</div>
          <div className="text-[10px] text-white/50">Ready for client review</div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard preview mockup                                            */
/* ------------------------------------------------------------------ */

function DashboardMockup() {
  return (
    <div className="relative mx-auto max-w-5xl">
      <div className="absolute -inset-8 rounded-[40px] bg-gradient-to-b from-brand-100 via-slate-100 to-transparent blur-2xl" aria-hidden />
      <div className="relative rounded-2xl border border-slate-200 bg-white shadow-lift overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-accent-300" />
          <span className="ml-3 text-[11px] font-medium text-slate-400">launchcheck.ai — Dashboard</span>
        </div>
        <div className="p-4 sm:p-6">
          {/* Stat row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {[
              ["Total audits", "24", "text-navy-900"],
              ["Average score", "79/100", "text-navy-900"],
              ["Critical issues", "8", "text-red-500"],
              ["Ready to launch", "9", "text-accent-600"],
              ["Needs fixes", "11", "text-amber-600"],
            ].map(([l, v, c]) => (
              <div key={l} className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5">
                <div className="text-[10px] font-semibold text-slate-400">{l}</div>
                <div className={`mt-0.5 text-base font-extrabold ${c}`}>{v}</div>
              </div>
            ))}
            <div className="rounded-xl border border-brand-100 bg-brand-50/60 px-3 py-2.5">
              <div className="text-[10px] font-semibold text-slate-400">Audit usage · Pro</div>
              <div className="mt-0.5 text-[11px] font-bold text-navy-900">14 of 25 used</div>
              <div className="mt-1.5 h-1 rounded-full bg-slate-200 overflow-hidden"><div className="h-full w-[56%] rounded-full bg-brand-500" /></div>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {/* Recent audits */}
            <div className="lg:col-span-2 rounded-xl border border-slate-100 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-100 text-xs font-bold text-navy-900">Recent audits</div>
              <div>
                {DASH_AUDITS.map((a) => (
                  <div key={a.name} className="flex items-center gap-3 border-b border-slate-50 last:border-0 px-4 py-2.5">
                    <span className="flex-1 min-w-0 truncate text-xs font-semibold text-navy-900">{a.name}</span>
                    <div className="hidden sm:block w-24 h-1.5 rounded-full bg-slate-100 overflow-hidden shrink-0">
                      <div className={`h-full rounded-full ${barColor(a.score)}`} style={{ width: `${a.score}%` }} />
                    </div>
                    <span className="w-7 text-right text-xs font-extrabold text-navy-900 shrink-0">{a.score}</span>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${textTone(a.tone)}`}>{a.status}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Side column */}
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-100 p-4">
                <div className="text-xs font-bold text-navy-900 mb-2.5">Common issues detected</div>
                <div className="space-y-2">
                  {DASH_ISSUES.map(([issue, n]) => (
                    <div key={issue} className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500">{issue}</span>
                      <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">×{n}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-slate-100 p-4">
                <div className="text-xs font-bold text-navy-900 mb-2.5">Score distribution</div>
                <div className="flex items-end gap-1.5 h-14">
                  {[35, 55, 40, 70, 85, 60, 90, 78, 95, 82].map((h, i) => (
                    <div key={i} className={`flex-1 rounded-t ${barColor(h)}`} style={{ height: `${h}%` }} />
                  ))}
                </div>
                <div className="mt-1.5 flex justify-between text-[9px] font-semibold text-slate-300">
                  <span>0</span><span>50</span><span>100</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Report preview mockup                                               */
/* ------------------------------------------------------------------ */

function ReportMockup() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 rounded-[32px] bg-gradient-to-tr from-accent-100 via-brand-50 to-transparent blur-2xl" aria-hidden />
      <div className="relative rounded-2xl border border-slate-200 bg-white shadow-lift overflow-hidden text-left">
        <div className="bg-navy-900 px-6 py-5">
          <div className="flex items-center justify-between gap-3">
            <Logo dark size="sm" />
            <span className="text-[10px] font-medium text-white/50">Campaign Readiness Report</span>
          </div>
          <div className="mt-3 text-sm font-bold text-white">AIT September Admissions Campaign</div>
          <div className="text-[11px] text-white/50">Prepared for Accra Institute of Technology</div>
        </div>
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-5">
            <div className="relative h-16 w-16 shrink-0">
              <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
                <circle cx="18" cy="18" r="15" fill="none" stroke="#e2e8f0" strokeWidth="4" />
                <circle cx="18" cy="18" r="15" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" strokeDasharray="73.5 94.2" />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-navy-900">78</span>
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                <AlertTriangle className="h-3 w-3" /> Launch After Fixes
              </span>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                This campaign has a strong foundation, but tracking and reporting gaps should be fixed before paid media goes live.
              </p>
            </div>
          </div>
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-2 pb-1.5 border-b border-slate-100">Critical issues</div>
            <div className="space-y-1.5">
              {["Thank-you page missing — conversions cannot be verified", "Google Ads conversion action not confirmed", "WhatsApp link not tested end-to-end"].map((t) => (
                <div key={t} className="flex items-start gap-2 text-[11px] text-slate-600">
                  <XCircle className="h-3 w-3 mt-0.5 shrink-0 text-red-400" /> {t}
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-2 pb-1.5 border-b border-slate-100">Category scores</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              {HERO_CATEGORIES.slice(0, 6).map((c) => (
                <div key={c.label} className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">{c.label}</span>
                  <span className="font-extrabold text-navy-900">{c.score}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Landing() {
  const location = useLocation();

  // Arriving from another public page with a target section (nav/footer links).
  useEffect(() => {
    const target = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (target) {
      const t = setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      return () => clearTimeout(t);
    }
  }, [location.state]);

  return (
    <div className="bg-white text-slate-800">
      {/* ---------- 1 · Hero ---------- */}
      <section className="relative overflow-hidden bg-navy-950">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(900px 500px at 80% -10%, rgba(51,130,255,0.28), transparent), radial-gradient(600px 400px at 5% 110%, rgba(16,185,129,0.18), transparent)",
          }}
        />
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-16 lg:py-24">
          <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
            {/* Copy */}
            <div className="text-center lg:text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-brand-200">
                <Gauge className="h-3.5 w-3.5" /> Campaign readiness &amp; tracking QA
              </span>
              <h1 className="mt-6 text-4xl sm:text-5xl xl:text-[56px] font-extrabold tracking-tight text-white leading-[1.06]">
                Stop launching campaigns with <span className="bg-gradient-to-r from-brand-400 to-accent-400 bg-clip-text text-transparent">broken tracking.</span>
              </h1>
              <p className="mt-6 text-lg text-navy-100/75 leading-relaxed max-w-xl mx-auto lg:mx-0">
                LaunchCheck AI audits your landing page, UTMs, tracking setup, forms, WhatsApp links, creative
                assets, and reporting readiness before you spend money on ads.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <Link to="/signup" className="btn bg-brand-500 text-white hover:bg-brand-600 !px-7 !py-3.5 text-base shadow-lift">
                  Run a Free Audit <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/demo-report" className="btn bg-white/10 text-white border border-white/15 hover:bg-white/15 !px-7 !py-3.5 text-base">
                  View Sample Report
                </Link>
              </div>
              <p className="mt-5 text-[13px] text-navy-100/50 max-w-md mx-auto lg:mx-0">
                Built for marketers, agencies, schools, consultants, and SMEs that need cleaner campaign launches.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                {VALUE_CHIPS.map(({ icon: Icon, label }) => (
                  <span key={label} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white/75">
                    <Icon className="h-3.5 w-3.5 text-accent-400" /> {label}
                  </span>
                ))}
              </div>
            </div>

            {/* Mockup */}
            <HeroMockup />
          </div>
        </div>
      </section>

      {/* ---------- 2 · Trust strip ---------- */}
      <section className="border-b border-slate-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
          <p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
            Built for campaign teams that need launch confidence
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
            {TRUST_SEGMENTS.map((s) => (
              <span key={s} className="text-sm font-bold tracking-wide text-slate-300">{s}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 3 · Pain ---------- */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-red-500 mb-3">The real reason "ads don't work"</div>
            <h2 className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-navy-900 leading-tight">
              Most campaigns do not fail because of bad ads. They fail because the setup was broken before launch.
            </h2>
            <p className="mt-5 text-[15px] text-slate-500 leading-relaxed">
              Ad platforms will happily spend your budget whether or not your setup works. Every week, teams launch
              campaigns with broken forms, missing pixels, and untagged links — then spend the next month unable to
              explain the results. The ads were fine. The setup wasn't.
            </p>
            <p className="mt-4 text-[15px] font-semibold text-navy-900">
              A 30-minute readiness check prevents weeks of unmeasurable, unrecoverable spend.
            </p>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {PAIN_CARDS.map((p, i) => (
              <div key={p} className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-card">
                <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${i % 3 === 0 ? "bg-red-400" : "bg-amber-400"}`} />
                <span className="text-sm font-medium text-slate-700 leading-snug">{p}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 4 · Solution ---------- */}
      <section className="bg-slate-50 border-y border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20 lg:py-24">
          <SectionHeading
            eyebrow="The fix"
            title="Know what to fix before the campaign goes live."
            sub="LaunchCheck AI turns campaign setup into a clear readiness score, prioritized fixes, and a professional report your team or client can act on."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SOLUTION_CARDS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="card p-6 hover:shadow-lift transition-shadow">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-accent-400">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-bold text-navy-900">{title}</h3>
                <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 5 · Product preview ---------- */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20 lg:py-24">
        <SectionHeading
          eyebrow="The product"
          title="Everything you need to launch with confidence."
          sub="From campaign audits to UTM building and client reporting, LaunchCheck AI gives your team control over campaign readiness."
        />
        <DashboardMockup />
      </section>

      {/* ---------- 6 · How it works ---------- */}
      <section id="how" className="bg-navy-950 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(700px 400px at 50% 120%, rgba(51,130,255,0.3), transparent)" }} />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-20 lg:py-24">
          <div className="mx-auto max-w-2xl text-center mb-14">
            <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-400 mb-3">The workflow</div>
            <h2 className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-white leading-tight">
              A cleaner way to prepare every campaign launch.
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_STEPS.map((s, i) => (
              <div key={s.n} className="relative rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-brand-400">{s.n}</span>
                  {i < HOW_STEPS.length - 1 && <ArrowRight className="hidden lg:block h-4 w-4 text-white/20" />}
                </div>
                <h3 className="mt-3 font-bold text-white">{s.title}</h3>
                <p className="mt-1.5 text-sm text-navy-100/60 leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 7 · Feature grid ---------- */}
      <section id="features" className="mx-auto max-w-7xl px-4 sm:px-6 py-20 lg:py-24">
        <SectionHeading
          eyebrow="Capabilities"
          title="Purpose-built for paid media launch preparation."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body, badge }) => (
            <div key={title} className={`card p-6 hover:shadow-lift hover:-translate-y-0.5 transition-all ${badge ? "ring-1 ring-brand-200" : ""}`}>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </span>
                {badge && (
                  <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">{badge}</span>
                )}
              </div>
              <h3 className="mt-4 font-bold text-navy-900 text-[15px]">{title}</h3>
              <p className="mt-1.5 text-[13px] text-slate-500 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- 8 · Sample report ---------- */}
      <section className="bg-slate-50 border-y border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600 mb-3">The deliverable</div>
              <h2 className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-navy-900 leading-tight">
                Turn campaign QA into a professional report.
              </h2>
              <p className="mt-5 text-[15px] text-slate-500 leading-relaxed">
                Give your team or client a clear launch recommendation, priority fixes, category scores, and tracking
                checklist before the campaign goes live.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Executive summary and overall readiness score",
                  "Critical issues with priority-ranked fixes",
                  "Category scores across all 8 readiness areas",
                  "A final launch recommendation your client can act on",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-accent-500" /> {t}
                  </li>
                ))}
              </ul>
              <Link to="/demo-report" className="btn-primary mt-8 !px-6">
                View Sample Report <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ReportMockup />
          </div>
        </div>
      </section>

      {/* ---------- 9 · Use cases ---------- */}
      <section id="use-cases" className="mx-auto max-w-7xl px-4 sm:px-6 py-20 lg:py-24">
        <SectionHeading
          eyebrow="Who it's for"
          title="Built for the teams that cannot afford messy launches."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {USE_CASES.map(({ title, body }) => (
            <div key={title} className="card p-6">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent-50 text-accent-600">
                <ClipboardCheck className="h-4.5 w-4.5" style={{ height: 18, width: 18 }} />
              </span>
              <h3 className="mt-3.5 font-bold text-navy-900">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- 10 · Pricing preview ---------- */}
      <section className="bg-slate-50 border-y border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20 lg:py-24">
          <SectionHeading
            eyebrow="Pricing"
            title="Simple pricing for smarter campaign launches."
            sub="Start free, then upgrade when your campaign workload grows."
          />
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4 max-w-6xl mx-auto items-stretch">
            {PREVIEW_PLANS.map((p) => (
              <div key={p.name} className={`card p-6 relative flex flex-col ${p.popular ? "ring-2 ring-brand-500 shadow-lift" : ""}`}>
                {p.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-bold text-white whitespace-nowrap">
                    MOST POPULAR
                  </span>
                )}
                <h3 className="font-bold text-navy-900">{p.name}</h3>
                <div className="mt-2 text-3xl font-extrabold text-navy-900">
                  ${p.price}<span className="text-sm font-medium text-slate-400">/month</span>
                </div>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed min-h-[32px]">{p.blurb}</p>
                {p.heading && <p className="mt-4 text-[12px] font-bold text-navy-900">{p.heading}</p>}
                <ul className={`${p.heading ? "mt-2" : "mt-4"} space-y-2 flex-1`}>
                  {p.highlights.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-[13px] text-slate-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-accent-500 shrink-0 mt-0.5" /> {f}
                    </li>
                  ))}
                </ul>
                <Link to="/signup" className={`${p.popular ? "btn-brand" : "btn-secondary"} w-full mt-5 !py-2 text-[13px]`}>
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-xl text-center text-sm text-slate-500 leading-relaxed">
            Most teams start with <span className="font-semibold text-navy-900">Pro</span> because it includes AI
            recommendations, branded reports, saved projects, and reporting readiness checks.
          </p>
          <div className="text-center mt-4">
            <Link to="/pricing" className="text-sm font-bold text-brand-600 hover:text-brand-700">Compare all features →</Link>
          </div>
        </div>
      </section>

      {/* ---------- 11 · FAQ preview ---------- */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-20">
        <SectionHeading eyebrow="Questions" title="Answers before you ask." />
        <div className="grid gap-4 sm:grid-cols-2">
          {HOME_FAQS.map(([q, a]) => (
            <div key={q} className="card p-5">
              <h3 className="font-bold text-navy-900 text-sm">{q}</h3>
              <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-8 flex flex-wrap justify-center gap-x-8 gap-y-2">
          <Link to="/faq" className="text-sm font-bold text-brand-600 hover:text-brand-700">Browse the full FAQ →</Link>
          <Link to="/pricing" className="text-sm font-bold text-brand-600 hover:text-brand-700">See full pricing and plan details →</Link>
        </div>
      </section>

      {/* ---------- 12 · Final CTA ---------- */}
      <section className="relative overflow-hidden bg-navy-950">
        <div className="absolute inset-0 opacity-40" style={{ background: "radial-gradient(700px 380px at 50% -20%, rgba(51,130,255,0.4), transparent)" }} />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 py-20 lg:py-24 text-center">
          <Sparkles className="h-7 w-7 text-brand-400 mx-auto mb-5" />
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Before you launch the next campaign, check what could break.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-navy-100/70 leading-relaxed">
            Run a campaign readiness audit and know exactly what to fix before spending money on ads.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/signup" className="btn bg-brand-500 text-white hover:bg-brand-600 !px-7 !py-3.5 text-base shadow-lift">
              Run a Free Audit <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/demo-report" className="btn bg-white/10 text-white border border-white/15 hover:bg-white/15 !px-7 !py-3.5 text-base">
              View Sample Report
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
