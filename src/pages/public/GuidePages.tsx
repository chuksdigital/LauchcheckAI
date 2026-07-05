import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  Gauge,
  HelpCircle,
  Link2,
  ListChecks,
  PieChart,
  XCircle,
} from "lucide-react";
import { PublicHero } from "../../components/PublicLayout";
import { BLOG_POSTS } from "../../lib/blogPosts";
import { formatDate } from "../../lib/types";

/* ================================================================== */
/* Resources index                                                     */
/* ================================================================== */

const GUIDES = [
  {
    to: "/resources/launch-qa-checklist",
    icon: ListChecks,
    title: "The Campaign Launch QA Checklist",
    body: "The 22 checks we run before any paid campaign goes live — copy it, share it, or let the software run it.",
    tag: "Checklist",
  },
  {
    to: "/resources/utm-guide",
    icon: Link2,
    title: "The UTM Guide",
    body: "One naming convention that keeps GA4, your CRM, and your client reports in agreement.",
    tag: "Guide",
  },
  {
    to: "/resources/tracking-setup-guide",
    icon: Gauge,
    title: "The Tracking Setup Guide",
    body: "GA4, GTM, Meta Pixel + CAPI, Google Ads conversions, LinkedIn and TikTok tags — what to install and how to prove it works.",
    tag: "Guide",
  },
  {
    to: "/resources/readiness-score-guide",
    icon: PieChart,
    title: "How the Readiness Score Works",
    body: "The seven weighted categories, the status thresholds, critical overrides, and how to raise a score fastest.",
    tag: "Product guide",
  },
  {
    to: "/resources/reporting-readiness-guide",
    icon: FileText,
    title: "The Reporting Readiness Guide",
    body: "The nine pre-launch reporting checks most teams skip — and the weekly review structure that replaces guesswork.",
    tag: "Guide",
  },
];

export function ResourcesIndex() {
  return (
    <>
      <PublicHero
        eyebrow="Resource library"
        title="Everything you need to run cleaner launches."
        sub="Free guides, checklists, and field notes from auditing real campaigns — the same thinking that powers the LaunchCheck AI audit engine."
      />
      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-16">
        {/* Guides */}
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-4">Guides & checklists</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-14">
          {GUIDES.map(({ to, icon: Icon, title, body, tag }) => (
            <Link key={to} to={to} className="card p-6 flex flex-col hover:shadow-lift transition-shadow group">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-accent-400">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">{tag}</span>
              </div>
              <h3 className="mt-4 font-bold text-navy-900 leading-snug group-hover:text-brand-600 transition">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-500 leading-relaxed flex-1">{body}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-600">Read <ArrowRight className="h-3.5 w-3.5" /></span>
            </Link>
          ))}
          {/* FAQ card */}
          <Link to="/faq" className="card p-6 flex flex-col hover:shadow-lift transition-shadow group border-brand-200 bg-brand-50/40">
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
                <HelpCircle className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">FAQ</span>
            </div>
            <h3 className="mt-4 font-bold text-navy-900 leading-snug group-hover:text-brand-600 transition">Frequently asked questions</h3>
            <p className="mt-1.5 text-sm text-slate-500 leading-relaxed flex-1">Product, scoring, pricing, reports, and data — answered plainly.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-600">Browse the FAQ <ArrowRight className="h-3.5 w-3.5" /></span>
          </Link>
        </div>

        {/* Articles */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">From the blog</h2>
          <Link to="/blog" className="text-sm font-bold text-brand-600 hover:text-brand-700">All articles →</Link>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {BLOG_POSTS.map((post) => (
            <Link key={post.slug} to={`/blog/${post.slug}`} className="card p-6 flex flex-col hover:shadow-lift transition-shadow group">
              <span className="inline-flex self-start rounded-full bg-brand-50 border border-brand-200 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">{post.category}</span>
              <h3 className="mt-3.5 font-bold text-navy-900 leading-snug group-hover:text-brand-600 transition">{post.title}</h3>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed flex-1">{post.excerpt}</p>
              <div className="mt-4 text-xs text-slate-400">{formatDate(post.date)} · {post.readTime}</div>
            </Link>
          ))}
        </div>

        <div className="mt-14 rounded-2xl bg-navy-950 p-8 text-center">
          <BookOpen className="h-6 w-6 text-brand-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white">Reading is good. Auditing is better.</h2>
          <p className="mt-2 text-sm text-navy-100/70">Everything in these guides is built into the LaunchCheck AI audit — scored, prioritized, and reported.</p>
          <Link to="/signup" className="btn bg-brand-500 text-white hover:bg-brand-600 mt-5">Run a Free Audit <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}

/* ================================================================== */
/* Tracking Setup Guide                                                */
/* ================================================================== */

const TRACKING_STACKS = [
  {
    title: "The foundation: GA4 + Google Tag Manager",
    points: [
      "Install GTM once, then deploy every other tag through it — one container, one place to debug.",
      "Connect GA4 through GTM and confirm data flows in Realtime before doing anything else.",
      "Define your primary conversion event (lead, purchase, booking) as a GA4 key event — clicks are not conversions.",
    ],
  },
  {
    title: "Meta Ads: Pixel + Conversions API",
    points: [
      "Install the Meta Pixel via GTM and verify it in Events Manager — 'probably installed' is not installed.",
      "Add the Conversions API alongside the Pixel. Browser-only tracking under-reports conversions by 15–30% due to ad blockers and iOS privacy limits.",
      "Configure the Lead (or Purchase) event on the thank-you page, and ViewContent on the landing page.",
      "Running WhatsApp campaigns? Track the WhatsApp click as its own event so Meta can optimize toward it.",
    ],
  },
  {
    title: "Google Ads: conversion actions",
    points: [
      "Create a conversion action in Google Ads — importing the GA4 key event is the fastest reliable route.",
      "Enable the conversion linker tag in GTM so clicks and conversions connect across domains.",
      "Consider enhanced conversions (hashed email matching) for lead campaigns — it recovers attribution iOS takes away.",
    ],
  },
  {
    title: "LinkedIn & TikTok",
    points: [
      "LinkedIn: install the Insight Tag sitewide and define conversion rules for your thank-you URL.",
      "TikTok: install the TikTok Pixel and configure the events that match your objective — CompleteRegistration or SubmitForm for lead gen.",
    ],
  },
];

export function TrackingGuide() {
  return (
    <>
      <PublicHero
        eyebrow="Free resource"
        title="The Tracking Setup Guide"
        sub="What to install, in what order, and — the part most teams skip — how to prove each piece actually works before spend goes live."
      />
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-16 space-y-12">
        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-3">Verified, not assumed</h2>
          <p className="text-[15px] text-slate-600 leading-relaxed">
            Tracking is the highest-weighted category in a campaign readiness audit (25% of the score) for one
            reason: when it's broken, everything downstream is fiction. The platform optimizes toward the wrong
            thing, the reports disagree with the CRM, and nobody can say which ad produced a single lead. The rule
            that prevents all of it: <span className="font-semibold text-navy-900">no tracking item counts as done until you've watched it fire on a real test.</span>
          </p>
        </div>

        {TRACKING_STACKS.map((s) => (
          <div key={s.title}>
            <h2 className="text-xl font-bold text-navy-900 mb-4">{s.title}</h2>
            <ul className="space-y-2.5">
              {s.points.map((p) => (
                <li key={p.slice(0, 40)} className="flex items-start gap-3 text-[15px] text-slate-600 leading-relaxed">
                  <CheckCircle2 className="h-4 w-4 mt-1 shrink-0 text-accent-500" /> {p}
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-4">The 10-minute verification ritual</h2>
          <p className="text-[15px] text-slate-600 leading-relaxed mb-4">
            Run this once before every launch, on a real phone, not just your laptop:
          </p>
          <ol className="space-y-3">
            {[
              "Click a fully tagged ad link (with UTMs) from an incognito browser.",
              "Complete the form, booking, or WhatsApp action like a real lead would.",
              "Confirm the conversion appears in GA4 Realtime and the platform's events manager.",
              "Confirm the lead itself arrived where the sales or admissions team will actually see it.",
              "Check the session's source/medium in GA4 matches your UTM tags — not 'direct'.",
            ].map((step, i) => (
              <li key={step.slice(0, 30)} className="flex items-start gap-3 text-[15px] text-slate-600 leading-relaxed">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white mt-0.5">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl bg-navy-950 p-8 text-center">
          <h2 className="text-xl font-bold text-white">LaunchCheck runs this as a scored checklist.</h2>
          <p className="mt-2 text-sm text-navy-100/70">Platform-specific tracking checks, critical-issue flags, and a report that proves the setup to your client.</p>
          <Link to="/signup" className="btn bg-brand-500 text-white hover:bg-brand-600 mt-5">Run a Free Audit <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}

/* ================================================================== */
/* Readiness Score Guide                                               */
/* ================================================================== */

const SCORE_WEIGHTS = [
  ["Tracking Setup", "25%", "Pixels, tags, conversion events, and click tracking — verified working, per platform."],
  ["Landing Page", "20%", "A valid destination URL, a thank-you page, and one clear primary CTA."],
  ["UTM Setup", "15%", "Consistent UTM tagging on every paid destination link."],
  ["Lead Capture Flow", "15%", "A working capture path (form, booking, WhatsApp, payment) with a confirmed destination."],
  ["Creative Assets", "10%", "Formats, copy approval, offer clarity, and platform specs."],
  ["Reporting Readiness", "10%", "KPIs, naming conventions, lead source tracking, owners, and review cadence."],
  ["Compliance & Consent", "5%", "Consent banner, unsubscribe links, sender verification, compliance review."],
];

export function ScoreGuide() {
  return (
    <>
      <PublicHero
        eyebrow="Product guide"
        title="How the Campaign Readiness Score works"
        sub="One number out of 100, seven weighted categories, and a set of critical overrides that no score can outrank."
      />
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-16 space-y-12">
        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-4">The seven categories and their weights</h2>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400 border-b border-slate-100 bg-slate-50/60">
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Weight</th>
                  <th className="px-4 py-3">What it measures</th>
                </tr>
              </thead>
              <tbody>
                {SCORE_WEIGHTS.map(([cat, w, what]) => (
                  <tr key={cat} className="border-b border-slate-50 last:border-0 align-top">
                    <td className="px-4 py-3 font-bold text-navy-900 whitespace-nowrap">{cat}</td>
                    <td className="px-4 py-3 font-extrabold text-brand-600">{w}</td>
                    <td className="px-4 py-3 text-slate-600">{what}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            WhatsApp / Contact Journey is scored separately when WhatsApp is part of the campaign, and feeds into the
            Lead Capture Flow result.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-4">Statuses and launch recommendations</h2>
          <div className="space-y-3">
            {[
              ["85–100", "Ready to Launch", "border-accent-300 bg-accent-50", "Fundamentals verified. Run one end-to-end conversion test on launch day, then scale gradually."],
              ["65–84", "Needs Fixes → Launch After Fixes", "border-amber-300 bg-amber-50", "The foundation is workable, but launching now risks partial data loss. Fix the priority items, rerun, then launch."],
              ["0–64", "Critical Issues → Do Not Launch Yet", "border-red-300 bg-red-50", "Setup gaps would cause lost leads or untrackable spend from day one. Pause the launch until they're resolved."],
            ].map(([range, label, cls, body]) => (
              <div key={range} className={`rounded-xl border-2 px-5 py-4 ${cls}`}>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-extrabold text-navy-900">{range}</span>
                  <span className="text-sm font-bold text-navy-900">{label}</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{body}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-3">Critical overrides: when a high score isn't enough</h2>
          <p className="text-[15px] text-slate-600 leading-relaxed mb-4">
            Some failures break a campaign on their own, no matter how good everything else is. These are flagged as
            critical issues even on a 90+ score, and they downgrade the launch recommendation until they're resolved:
          </p>
          <ul className="space-y-2">
            {[
              "No valid landing page URL",
              "No lead capture path — no form, WhatsApp, booking, or payment link",
              "Conversion events not configured",
              "No UTM structure on paid campaign links",
              "No thank-you page or conversion confirmation event",
              "WhatsApp link untested (when WhatsApp is a campaign channel)",
              "Lead destination (CRM, inbox, or contact list) not confirmed",
            ].map((c) => (
              <li key={c} className="flex items-start gap-3 text-[15px] text-slate-600">
                <XCircle className="h-4 w-4 mt-1 shrink-0 text-red-400" /> {c}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-3">How to raise a score fastest</h2>
          <p className="text-[15px] text-slate-600 leading-relaxed">
            Work the weights. Tracking (25%) and Landing Page (20%) move the score most per fix — configuring a
            conversion event and adding a thank-you page routinely lifts a campaign from the low 60s into the high
            70s. Then clear every critical issue before polishing creative or compliance: the recommendation follows
            the criticals, not just the number.
          </p>
        </div>

        <div className="rounded-2xl bg-navy-950 p-8 text-center">
          <Gauge className="h-6 w-6 text-brand-400 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-white">See your campaign's score in 20 minutes.</h2>
          <Link to="/signup" className="btn bg-brand-500 text-white hover:bg-brand-600 mt-4">Run a Free Audit <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}

/* ================================================================== */
/* Reporting Readiness Guide                                           */
/* ================================================================== */

const REPORTING_GROUPS = [
  {
    title: "Reporting structure",
    items: [
      ["Campaign naming convention defined", "client-objective-platform-yyyymm, agreed before the first campaign is created. Consistent names are what make cross-platform reporting filterable later."],
      ["UTM structure defined", "The naming rules written down and applied by everyone who builds a link — see our UTM Guide."],
      ["Weekly reporting template prepared", "One page: spend, results, cost per result, and this week's decision. Built before launch, not after the first awkward client call."],
      ["Lead source tracking defined", "Every lead record carries its source — a hidden form field, UTM capture, or CRM automation."],
    ],
  },
  {
    title: "Lead handling",
    items: [
      ["CRM / contact list destination confirmed", "One live test submission, verified to arrive where the follow-up team actually works. The single most common silent failure we find."],
      ["Lead follow-up owner assigned", "A named person, not a team. Response time is the biggest controllable factor in lead-to-sale conversion."],
    ],
  },
  {
    title: "Launch review",
    items: [
      ["Performance KPIs defined", "Agree the two or three numbers that mean success — and the source of truth (GA4 vs. platform) — before spend starts."],
      ["Budget pacing review process defined", "A 10-minute daily spend check in week one prevents the classic 'month's budget gone in four days' incident."],
      ["Client / internal approval completed", "Offer, copy, targeting, and budget signed off in writing. Protects the relationship as much as the campaign."],
    ],
  },
];

export function ReportingGuide() {
  return (
    <>
      <PublicHero
        eyebrow="Free resource"
        title="The Reporting Readiness Guide"
        sub="The nine pre-launch checks most teams skip — and regret in week two, when someone asks 'so… is it working?'"
      />
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-16 space-y-12">
        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-3">Why reporting readiness is part of the audit</h2>
          <p className="text-[15px] text-slate-600 leading-relaxed">
            Tracking tells you whether data will exist. Reporting readiness tells you whether anyone will be able to
            use it. A campaign can have perfect pixels and still fail operationally: no agreed KPIs, no named
            follow-up owner, leads landing in an inbox nobody checks, and a client asking questions the team can't
            answer. That's why it carries 10% of the readiness score — and why its checks are about people and
            process, not tags.
          </p>
        </div>

        {REPORTING_GROUPS.map((g) => (
          <div key={g.title}>
            <h2 className="text-xl font-bold text-navy-900 mb-4">{g.title}</h2>
            <div className="space-y-3">
              {g.items.map(([check, why]) => (
                <div key={check} className="card px-5 py-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-accent-500" />
                    <div>
                      <div className="text-sm font-bold text-navy-900">{check}</div>
                      <p className="mt-1 text-sm text-slate-500 leading-relaxed">{why}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-3">The weekly template that answers "is it working?"</h2>
          <p className="text-[15px] text-slate-600 leading-relaxed mb-4">Four rows, updated weekly, reviewed by a named person:</p>
          <ul className="space-y-2">
            {[
              "Spend — this week, month to date, vs. plan",
              "Results — leads / bookings / sales, by platform and campaign",
              "Cost per result — trending up or down, and why",
              "This week's decision — scale, hold, fix, or kill (every review ends in one of these)",
            ].map((r) => (
              <li key={r} className="flex items-start gap-3 text-[15px] text-slate-600">
                <CheckCircle2 className="h-4 w-4 mt-1 shrink-0 text-accent-500" /> {r}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-navy-950 p-8 text-center">
          <FileText className="h-6 w-6 text-brand-400 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-white">These nine checks are scored in every audit.</h2>
          <p className="mt-2 text-sm text-navy-100/70">The Reporting &amp; Launch Review step turns process gaps into visible, fixable line items.</p>
          <Link to="/signup" className="btn bg-brand-500 text-white hover:bg-brand-600 mt-5">Run a Free Audit <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}
