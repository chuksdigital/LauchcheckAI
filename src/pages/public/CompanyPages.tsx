import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Gauge, Globe2, Mail, MapPin, ShieldCheck, Target, Users } from "lucide-react";
import { PublicHero } from "../../components/PublicLayout";
import { useStore } from "../../lib/store";
import { isValidEmail } from "../../lib/types";

/* ================================================================== */
/* About                                                               */
/* ================================================================== */

export function About() {
  return (
    <>
      <PublicHero
        eyebrow="About"
        title="We think launch day should be a decision, not a gamble."
        sub="LaunchCheck AI exists because too much ad budget dies for reasons that were visible — and fixable — before the first impression was ever served."
      />
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-16 space-y-12">
        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-3">Why we built this</h2>
          <p className="text-[15px] text-slate-600 leading-relaxed">
            LaunchCheck AI started inside a marketing operations practice that audited paid campaigns for schools,
            agencies, real estate developers, and SMEs. The same pattern kept repeating: campaigns failed not because
            the ads were bad, but because a form didn't deliver, a pixel was missing, a WhatsApp number had a typo,
            or nobody agreed how success would be measured. Each failure was invisible from inside the ads manager —
            and each was preventable with a thirty-minute check.
          </p>
          <p className="mt-4 text-[15px] text-slate-600 leading-relaxed">
            So we turned that check into a product. LaunchCheck AI is the pre-launch QA process we wished every
            client already had: a weighted readiness score, platform-specific tracking checklists, a UTM builder that
            enforces clean naming, and a report professional enough to send straight to a client or a board.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-5">What we believe</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: Gauge, title: "Measurement before media", body: "Not one dollar of spend until the campaign can prove what it produced." },
              { icon: Target, title: "Checklists beat memory", body: "Great launches are boring and repeatable. Heroics are a process failure." },
              { icon: Users, title: "Reports are for humans", body: "A readiness report should make sense to a client, a principal, or a CFO — not just the media buyer." },
              { icon: Globe2, title: "Built for real markets", body: "WhatsApp-first lead flows and multi-market campaigns are first-class citizens, not edge cases." },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="card p-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Icon className="h-4.5 w-4.5" style={{ height: 18, width: 18 }} />
                </span>
                <h3 className="mt-3 font-bold text-navy-900 text-sm">{title}</h3>
                <p className="mt-1 text-[13px] text-slate-500 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-navy-950 p-8 text-center">
          <h2 className="text-xl font-bold text-white">See the product in two minutes</h2>
          <p className="mt-2 text-sm text-navy-100/70">The sample report shows exactly what your team or client receives.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link to="/demo-report" className="btn bg-white text-navy-900 hover:bg-brand-50">View Sample Report</Link>
            <Link to="/signup" className="btn bg-brand-500 text-white hover:bg-brand-600">Run a Free Audit <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}

/* ================================================================== */
/* Contact                                                             */
/* ================================================================== */

export function Contact() {
  const { toast } = useStore();
  const [form, setForm] = useState({ name: "", email: "", topic: "Product question", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Please enter your name.";
    if (!isValidEmail(form.email)) errs.email = "Please enter a valid email address.";
    if (form.message.trim().length < 10) errs.message = "Tell us a little more — at least a sentence.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSent(true);
    toast("Message sent — we'll reply within one business day.");
  };

  return (
    <>
      <PublicHero
        eyebrow="Contact"
        title="Talk to a human about your launch process."
        sub="Product questions, agency onboarding, partnership ideas, or feedback — we read everything."
      />
      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-16 grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-5">
          {[
            { icon: Mail, title: "Email", body: "hello@launchcheck.ai", sub: "Replies within one business day" },
            { icon: Users, title: "Agencies & partnerships", body: "partners@launchcheck.ai", sub: "Multi-client onboarding and white-label setup" },
            { icon: MapPin, title: "Where we work", body: "Remote-first", sub: "Accra · Lagos · Nairobi · London" },
          ].map(({ icon: Icon, title, body, sub }) => (
            <div key={title} className="card p-5 flex items-start gap-3.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-bold text-navy-900">{title}</div>
                <div className="text-sm font-semibold text-brand-600">{body}</div>
                <div className="text-xs text-slate-400 mt-0.5">{sub}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-3">
          {sent ? (
            <div className="card p-8 text-center">
              <CheckCircle2 className="h-10 w-10 text-accent-500 mx-auto mb-4" />
              <h2 className="text-lg font-bold text-navy-900">Message received</h2>
              <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">
                Thanks, {form.name.split(" ")[0]}. We'll get back to {form.email} within one business day.
                Meanwhile, the sample report is the fastest way to see the product.
              </p>
              <Link to="/demo-report" className="btn-brand mt-5">View Sample Report</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="card p-6 sm:p-7 space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="ct-name">Name</label>
                  <input id="ct-name" className="input" placeholder="Ada Obi" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
                  {errors.name && <p className="field-error">{errors.name}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="ct-email">Work email</label>
                  <input id="ct-email" type="email" className="input" placeholder="you@agency.com" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
                  {errors.email && <p className="field-error">{errors.email}</p>}
                </div>
              </div>
              <div>
                <label className="label" htmlFor="ct-topic">Topic</label>
                <select id="ct-topic" className="input" value={form.topic} onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))}>
                  {["Product question", "Agency onboarding", "Partnership", "Billing", "Feedback", "Something else"].map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="ct-msg">Message</label>
                <textarea id="ct-msg" className="input min-h-[130px]" placeholder="Tell us about your campaigns, your clients, or what you're trying to fix…" value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} />
                {errors.message && <p className="field-error">{errors.message}</p>}
              </div>
              <button type="submit" className="btn-brand w-full !py-3">Send message</button>
              <p className="text-xs text-slate-400 text-center">This demo form simulates delivery — no email is actually sent.</p>
            </form>
          )}
        </div>
      </section>
    </>
  );
}

/* ================================================================== */
/* Careers                                                             */
/* ================================================================== */

const ROLES = [
  {
    title: "Founding Frontend Engineer",
    type: "Full-time · Remote",
    blurb: "Own the audit experience end to end — from the multi-step flow to the report renderer agencies send to their clients.",
  },
  {
    title: "Marketing Ops Specialist (Tracking QA)",
    type: "Full-time · Remote",
    blurb: "You've configured GA4, GTM, Meta CAPI, and Google Ads conversions more times than you can count. Help us encode that expertise into the product's audit logic.",
  },
  {
    title: "Growth Marketer",
    type: "Contract · Remote",
    blurb: "Run our own campaigns the way the product preaches — fully tracked, fully tagged, and reported weekly. Practice what we ship.",
  },
];

export function Careers() {
  return (
    <>
      <PublicHero
        eyebrow="Careers"
        title="Help campaign teams stop wasting ad budget."
        sub="We're a small, remote-first team building the QA layer for paid media launches. High ownership, real users, no launch-day chaos — we check our own setup first."
      />
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <h2 className="text-xl font-bold text-navy-900 mb-5">Open roles</h2>
        <div className="space-y-4">
          {ROLES.map((r) => (
            <div key={r.title} className="card p-6 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1">
                <div className="font-bold text-navy-900">{r.title}</div>
                <div className="text-xs font-semibold text-brand-600 mt-0.5">{r.type}</div>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed">{r.blurb}</p>
              </div>
              <a href={`mailto:careers@launchcheck.ai?subject=${encodeURIComponent(r.title)}`} className="btn-secondary shrink-0">
                Apply <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-2xl border border-dashed border-slate-200 p-6 text-center">
          <ShieldCheck className="h-6 w-6 text-brand-500 mx-auto mb-2" />
          <p className="text-sm text-slate-600">
            Don't see your role? We keep a talent pool for people who care about clean launches.
            Email <a className="font-semibold text-brand-600 hover:underline" href="mailto:careers@launchcheck.ai">careers@launchcheck.ai</a> with what you'd own.
          </p>
        </div>
      </section>
    </>
  );
}
