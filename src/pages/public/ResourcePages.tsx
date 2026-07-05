import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Copy, FileText, Link2 } from "lucide-react";
import { PublicHero } from "../../components/PublicLayout";
import { BLOG_POSTS } from "../../lib/blogPosts";
import { formatDate } from "../../lib/types";
import { useStore } from "../../lib/store";

/* ================================================================== */
/* Launch QA Checklist                                                 */
/* ================================================================== */

const CHECKLIST = [
  {
    group: "Landing page",
    items: [
      "Landing page URL loads on mobile and desktop (test on real devices, not just the preview)",
      "Primary CTA matches the ad promise word for word",
      "Thank-you page exists and is reachable only after conversion",
      "Page speed is acceptable on 4G — heavy pages burn paid clicks",
    ],
  },
  {
    group: "Tracking",
    items: [
      "GA4 and Google Tag Manager installed and receiving data",
      "Primary conversion event configured and test-fired",
      "Meta Pixel (+ Conversions API) verified in Events Manager",
      "Google Ads conversion action created and linked",
      "Form submission and button click tracking wired up",
    ],
  },
  {
    group: "UTMs & links",
    items: [
      "Every paid destination URL carries utm_source, utm_medium, utm_campaign",
      "All values lowercase, no spaces, one naming convention",
      "utm_campaign matches the platform campaign name exactly",
      "WhatsApp link tested end-to-end on mobile and desktop",
    ],
  },
  {
    group: "Lead flow",
    items: [
      "Test submission arrives in the CRM / inbox the sales team actually checks",
      "Lead follow-up owner named, response SLA agreed",
      "Autoresponder or confirmation message reviewed",
    ],
  },
  {
    group: "Creative & compliance",
    items: [
      "1:1, 4:5, and 9:16 formats exported for every concept",
      "Copy approved and offer clearly stated",
      "Consent banner live; unsubscribe link present in email",
    ],
  },
  {
    group: "Reporting",
    items: [
      "KPIs agreed before launch (and written down)",
      "Weekly reporting template prepared with a named reviewer",
      "Budget pacing check scheduled for week one",
    ],
  },
];

export function LaunchChecklist() {
  const { toast } = useStore();

  const copyChecklist = async () => {
    const text = CHECKLIST.map((g) => `${g.group.toUpperCase()}\n${g.items.map((i) => `☐ ${i}`).join("\n")}`).join("\n\n");
    try {
      await navigator.clipboard.writeText(`LAUNCHCHECK AI — CAMPAIGN LAUNCH QA CHECKLIST\n\n${text}`);
      toast("Checklist copied — paste it anywhere.");
    } catch {
      toast("Could not access the clipboard.", "error");
    }
  };

  return (
    <>
      <PublicHero
        eyebrow="Free resource"
        title="The Campaign Launch QA Checklist"
        sub="The 22 checks we run before any paid campaign goes live. Copy it, share it with your team, or let LaunchCheck AI run it for you and score the result."
      />
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <p className="text-sm text-slate-500">Tick only what is <span className="font-semibold text-navy-900">verified working</span> — not what's "probably set up."</p>
          <button onClick={copyChecklist} className="btn-secondary"><Copy className="h-4 w-4" /> Copy checklist</button>
        </div>
        <div className="space-y-8">
          {CHECKLIST.map((g) => (
            <div key={g.group}>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">{g.group}</h2>
              <ul className="space-y-2">
                {g.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-card text-sm text-slate-700">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-accent-500" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 rounded-2xl bg-navy-950 p-8 text-center">
          <h2 className="text-xl font-bold text-white">Let the software run the checklist.</h2>
          <p className="mt-2 text-sm text-navy-100/70">LaunchCheck AI scores these checks, flags critical blockers, and exports a client-ready report.</p>
          <Link to="/signup" className="btn bg-brand-500 text-white hover:bg-brand-600 mt-5">Run a Free Audit <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}

/* ================================================================== */
/* UTM Guide                                                           */
/* ================================================================== */

const UTM_PARAMS = [
  ["utm_source", "The platform the click comes from", "facebook, instagram, google, linkedin, tiktok, newsletter, whatsapp"],
  ["utm_medium", "The channel type — keep a short fixed list", "paid_social, cpc, email, messaging, organic_social"],
  ["utm_campaign", "The campaign identifier — match the ad platform name exactly", "bluekey-leadgen-202607"],
  ["utm_term", "Optional: the keyword (search campaigns)", "engineering-degree-ghana"],
  ["utm_content", "Optional: the ad variant, for creative comparison", "carousel-eng-programs, reel-site-tour"],
];

export function UtmGuide() {
  return (
    <>
      <PublicHero
        eyebrow="Free resource"
        title="The UTM Guide for clean campaign reporting"
        sub="How to tag every campaign link so GA4, your CRM, and your client reports finally agree with each other."
      />
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-16 space-y-12">
        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-3">Why UTMs decide whether reporting is possible</h2>
          <p className="text-[15px] text-slate-600 leading-relaxed">
            Without UTM parameters, analytics tools guess where traffic came from — and paid clicks routinely land in
            "direct" or "referral" buckets where no one can credit them. With consistent UTMs, every dollar of spend
            is attributable to a platform, a campaign, and even a specific ad variant. The catch: UTMs are
            case-sensitive and permanent once clicked. A typo made today pollutes reports forever.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-4">The five parameters</h2>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400 border-b border-slate-100 bg-slate-50/60">
                  <th className="px-4 py-3">Parameter</th>
                  <th className="px-4 py-3">What it is</th>
                  <th className="px-4 py-3">Examples</th>
                </tr>
              </thead>
              <tbody>
                {UTM_PARAMS.map(([p, what, ex]) => (
                  <tr key={p} className="border-b border-slate-50 last:border-0 align-top">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-brand-700 whitespace-nowrap">{p}</td>
                    <td className="px-4 py-3 text-slate-600">{what}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{ex}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-3">The five rules</h2>
          <ul className="space-y-2.5">
            {[
              "Everything lowercase, always — GA4 treats \"Facebook\" and \"facebook\" as different sources.",
              "No spaces. Use hyphens or underscores, and pick one convention for the whole team.",
              "utm_campaign follows client-objective-yyyymm and matches the ad platform campaign name character for character.",
              "Use utm_content to separate ad variants so you can compare creative performance.",
              "Never tag internal links on your own site — it overwrites the visitor's original source.",
            ].map((r) => (
              <li key={r} className="flex items-start gap-3 text-[15px] text-slate-600">
                <CheckCircle2 className="h-4 w-4 mt-1 shrink-0 text-accent-500" /> {r}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-bold text-navy-900 mb-3">A worked example</h2>
          <div className="rounded-xl bg-navy-900 p-5">
            <p className="font-mono text-[13px] leading-relaxed text-brand-200 break-all">
              https://bluekeyproperties.ng/lekki-pearl<span className="text-white/40">?</span>utm_source=instagram<span className="text-white/40">&amp;</span>utm_medium=paid_social<span className="text-white/40">&amp;</span>utm_campaign=bluekey-leadgen-202607<span className="text-white/40">&amp;</span>utm_content=reel-site-tour
            </p>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Readable at a glance: an Instagram paid-social click, from the July 2026 BlueKey lead-gen campaign, driven
            by the site-tour reel.
          </p>
        </div>

        <div className="rounded-2xl bg-navy-950 p-8 text-center">
          <Link2 className="h-6 w-6 text-brand-400 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-white">Stop building UTMs by hand.</h2>
          <p className="mt-2 text-sm text-navy-100/70">The LaunchCheck UTM Builder enforces these rules automatically — presets, warnings, and saved links per client.</p>
          <Link to="/signup" className="btn bg-brand-500 text-white hover:bg-brand-600 mt-5">Try the UTM Builder <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}

/* ================================================================== */
/* Blog index + post                                                   */
/* ================================================================== */

export function Blog() {
  return (
    <>
      <PublicHero
        eyebrow="Resources"
        title="Launch QA, tracking, and reporting — done properly."
        sub="Practical guides and field notes from auditing real campaigns across education, real estate, e-commerce, and services."
      />
      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-16">
        {/* Guides */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Free guides</h2>
          <Link to="/resources" className="text-sm font-bold text-brand-600 hover:text-brand-700">All resources →</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 mb-14">
          {[
            { to: "/resources/launch-qa-checklist", icon: FileText, title: "The Campaign Launch QA Checklist", body: "The 22 checks we run before any paid campaign goes live — copy it or let the software run it." },
            { to: "/resources/utm-guide", icon: Link2, title: "The UTM Guide", body: "One naming convention that keeps GA4, your CRM, and your client reports in agreement." },
          ].map(({ to, icon: Icon, title, body }) => (
            <Link key={to} to={to} className="card p-6 hover:shadow-lift transition-shadow group">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-accent-400">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-bold text-navy-900 group-hover:text-brand-600 transition">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{body}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-600">Read the guide <ArrowRight className="h-3.5 w-3.5" /></span>
            </Link>
          ))}
        </div>

        {/* Posts */}
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-4">From the blog</h2>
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
      </section>
    </>
  );
}

export function BlogPostPage() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return <Navigate to="/blog" replace />;

  return (
    <>
      <PublicHero eyebrow={post.category} title={post.title} sub={`${formatDate(post.date)} · ${post.readTime}`} />
      <article className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
        <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 mb-8">
          <ArrowLeft className="h-4 w-4" /> All articles
        </Link>
        <div className="space-y-8">
          {post.sections.map((s, i) => (
            <section key={i}>
              {s.heading && <h2 className="text-xl font-bold text-navy-900 mb-3">{s.heading}</h2>}
              {s.paragraphs.map((p) => (
                <p key={p.slice(0, 40)} className="text-[15px] text-slate-600 leading-relaxed mb-4">{p}</p>
              ))}
              {s.bullets && (
                <ul className="space-y-2.5 mt-2">
                  {s.bullets.map((b) => (
                    <li key={b.slice(0, 40)} className="flex items-start gap-3 text-[15px] text-slate-600 leading-relaxed">
                      <CheckCircle2 className="h-4 w-4 mt-1 shrink-0 text-accent-500" /> {b}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
        <div className="mt-12 rounded-2xl bg-navy-950 p-8 text-center">
          <BookOpen className="h-6 w-6 text-brand-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white">Check your next campaign before it spends.</h2>
          <Link to="/signup" className="btn bg-brand-500 text-white hover:bg-brand-600 mt-4">Run a Free Audit <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </article>
    </>
  );
}
