export interface BlogSection {
  heading?: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  sections: BlogSection[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "why-ads-dont-work",
    title: "\"The ads aren't working\" — and other things people say when tracking is broken",
    excerpt:
      "Before you blame the creative, the audience, or the algorithm, check whether the campaign could ever have reported success in the first place.",
    category: "Tracking QA",
    date: "2026-06-24",
    readTime: "6 min read",
    sections: [
      {
        paragraphs: [
          "Every agency has lived this meeting. Three weeks into a campaign, the client asks why the ads aren't working. The dashboard shows clicks but no conversions. Someone suggests new creative. Someone else suggests a new audience. Nobody suggests checking whether the conversion event ever fired once.",
          "In our experience auditing campaigns across education, real estate, e-commerce, and services, the majority of \"underperforming\" campaigns share the same root cause: the measurement layer was broken before the first ad was approved. The ads were fine. The setup wasn't.",
        ],
      },
      {
        heading: "The three silent killers",
        paragraphs: [
          "Three setup failures account for most wasted spend, and none of them are visible from inside the ads manager:",
        ],
        bullets: [
          "No conversion event. The platform optimizes toward clicks because it has nothing better to optimize toward. You pay for traffic, not results.",
          "Broken lead delivery. The form works, the pixel fires, and the submissions go to an inbox nobody checks — or worse, nowhere at all.",
          "Untagged links. Without UTMs, analytics attributes your paid traffic to 'direct' and the channel that actually worked never gets credit.",
        ],
      },
      {
        heading: "Fix it before launch, not after",
        paragraphs: [
          "The uncomfortable truth is that all three failures are cheap to catch before launch and expensive to discover after. A pre-launch readiness check — landing page, tracking, UTMs, lead flow, creative, reporting — takes under thirty minutes. Diagnosing the same problems from inside a live campaign takes weeks, and the spend from those weeks never comes back.",
          "That's the whole thesis behind LaunchCheck AI: make the pre-launch check so fast and so standard that no campaign goes live without one.",
        ],
      },
    ],
  },
  {
    slug: "utm-naming-convention",
    title: "The UTM naming convention that keeps agency reports clean",
    excerpt:
      "One lowercase pattern, applied everywhere, is the difference between attribution you trust and a GA4 property full of duplicate sources.",
    category: "UTM Strategy",
    date: "2026-06-10",
    readTime: "5 min read",
    sections: [
      {
        paragraphs: [
          "UTMs fail for a boring reason: inconsistency. GA4 treats \"Facebook\", \"facebook\", and \"FB\" as three different sources. Once inconsistent tags are clicked, the damage is permanent — you can't retroactively merge them, and every report from then on needs a footnote.",
          "The fix is not more tooling. It's one convention, written down, applied by everyone who ever builds a link.",
        ],
      },
      {
        heading: "The convention we recommend",
        paragraphs: ["Five rules cover almost every case:"],
        bullets: [
          "Everything lowercase, always. No exceptions, no proper nouns.",
          "No spaces — use hyphens (or underscores, but pick one for the whole team).",
          "utm_source is the platform the click comes from: facebook, instagram, google, linkedin, tiktok, newsletter, whatsapp.",
          "utm_medium describes the channel type and should come from a short fixed list: paid_social, cpc, email, messaging, organic_social.",
          "utm_campaign follows client-objective-yyyymm (e.g. bluekey-leadgen-202607) and matches the campaign name in the ad platform character for character.",
        ],
      },
      {
        heading: "Use utm_content for the creative test",
        paragraphs: [
          "The most underused parameter is utm_content. Tag each ad variant (carousel-eng-programs, reel-site-tour, static-founder-quote) and your analytics can answer the question every client asks: which ad actually produced the leads — not just which campaign.",
          "Build links with a tool, not by hand. A generator that enforces lowercase and blocks spaces turns the convention from a policy into a guarantee.",
        ],
      },
    ],
  },
  {
    slug: "whatsapp-lead-flow",
    title: "WhatsApp campaigns lose leads in the last metre — here's the QA that prevents it",
    excerpt:
      "The click worked, the chat opened, and the lead still died. Auditing the human handoff behind wa.me links matters as much as the link itself.",
    category: "Lead Flow",
    date: "2026-05-28",
    readTime: "7 min read",
    sections: [
      {
        paragraphs: [
          "In markets where WhatsApp is the primary business channel — much of Africa, South Asia, and Latin America — the wa.me link is the conversion. And yet it's the least-tested element in most campaigns. We've audited campaigns where the number had a typo, where the prefill message referenced a different offer, and where the account receiving messages belonged to a staff member who'd left.",
        ],
      },
      {
        heading: "The five-point WhatsApp QA",
        paragraphs: ["Before any WhatsApp-driven campaign goes live, verify all five:"],
        bullets: [
          "Link tested end-to-end on both mobile and desktop — the correct account opens, every time.",
          "Phone number confirmed against the business account, not someone's personal SIM.",
          "Prefill message matches the campaign offer, so the sales team knows which ad the lead came from.",
          "Click tracking configured, so WhatsApp conversations show up in your analytics as conversions.",
          "A named owner and a response SLA — a WhatsApp lead that waits four hours is a WhatsApp lead that bought from your competitor.",
        ],
      },
      {
        heading: "The handoff is part of the campaign",
        paragraphs: [
          "Media buyers tend to draw the campaign boundary at the click. Clients draw it at the sale. The gap between those two boundaries — who answers, how fast, with what information — decides whether the campaign 'worked'. Put the handoff in the pre-launch checklist and it stops being left to chance.",
        ],
      },
    ],
  },
];
