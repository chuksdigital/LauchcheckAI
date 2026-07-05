import { PRICING_FAQS } from "./plans";

export interface FaqCategory {
  category: string;
  intro?: string;
  items: [string, string][];
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    category: "Getting started",
    items: [
      [
        "What is LaunchCheck AI?",
        "LaunchCheck AI is a campaign readiness and tracking QA platform. Before you spend money on ads, it audits your landing page, tracking setup, UTMs, forms, WhatsApp links, creative assets, and reporting structure — then gives you a readiness score, a prioritized fix list, and a client-ready report.",
      ],
      [
        "Who is it built for?",
        "Marketing agencies, freelance marketers, consultants, school and university admissions teams, SMEs, real estate marketers, training institutions, and internal marketing teams — anyone who answers for ad budget and can't afford a broken launch.",
      ],
      [
        "Do I need technical skills to use it?",
        "No. The audit flow is a guided checklist written in plain marketing language. If you can answer \"is the Meta Pixel installed?\" — or know who to ask — you can complete an audit. The report explains every issue and what to do about it.",
      ],
      [
        "How long does an audit take?",
        "Most teams complete a full audit in 20–30 minutes the first time, and under 15 minutes once the checklist becomes routine. That's the point: a half-hour check that prevents weeks of unmeasurable spend.",
      ],
      [
        "Is this only for paid ads?",
        "No. LaunchCheck AI is built mainly for paid media readiness, but it also helps review organic campaigns, email campaigns, WhatsApp campaigns, and launch workflows.",
      ],
    ],
  },
  {
    category: "Audits & scoring",
    items: [
      [
        "What counts as a campaign audit?",
        "A campaign audit is one completed readiness check for a campaign, landing page, or launch setup. Rerunning or duplicating an existing audit does not consume additional quota within the same month.",
      ],
      [
        "How is the readiness score calculated?",
        "The score is weighted across seven categories: Tracking Setup (25%), Landing Page (20%), UTM Setup (15%), Lead Capture Flow (15%), Creative Assets (10%), Reporting Readiness (10%), and Compliance & Consent (5%). Each category is scored from your answers, then combined into one score out of 100.",
      ],
      [
        "What do the three statuses mean?",
        "85–100 is Ready to Launch, 65–84 is Needs Fixes, and 0–64 is Critical Issues. The status maps to a launch recommendation: Ready to Launch, Launch After Fixes, or Do Not Launch Yet — with a plain-English explanation of why.",
      ],
      [
        "What are critical issues?",
        "Certain gaps are flagged regardless of the overall score, because they break campaigns on their own: no landing page URL, no lead capture path, no conversion tracking, missing UTMs on paid links, an untested WhatsApp link, no thank-you page or conversion event, or an unconfirmed lead destination. A 90-score campaign with one critical issue still gets a warning.",
      ],
      [
        "Does LaunchCheck AI scan my website automatically?",
        "The current version is a guided, expert-built audit — you verify each item and the platform scores, prioritizes, and reports. Automated URL crawling, pixel detection, and form testing are on the roadmap and the audit structure is built to support them.",
      ],
      [
        "Can I rerun or duplicate an audit?",
        "Yes. Rerun re-scores an audit against the latest scoring logic, and Duplicate pre-fills a new audit with the same campaign setup — useful for re-checking after fixes or auditing a similar campaign.",
      ],
    ],
  },
  {
    category: "Pricing & plans",
    items: [...PRICING_FAQS],
  },
  {
    category: "Reports & sharing",
    items: [
      [
        "What's included in an audit report?",
        "Every report includes the campaign details, overall readiness score, executive summary, critical issues, priority-ranked fixes, category scores, the full tracking and creative checklists, UTM recommendations, and a final launch recommendation.",
      ],
      [
        "Can I export reports as PDF?",
        "Yes — every plan can export. Free exports a watermarked sample report, Basic exports standard PDF reports, Pro adds your company branding, and Agency supports fully white-label reports.",
      ],
      [
        "What's the difference between branded and white-label reports?",
        "Branded reports (Pro) carry both LaunchCheck AI and your company name — 'Prepared by Your Agency'. White-label reports (Agency) remove LaunchCheck AI branding entirely, so the report reads as your own deliverable.",
      ],
      [
        "Can clients view reports without an account?",
        "Yes. Shareable client reports (Pro and Agency) generate a link your client can open directly — no login required.",
      ],
    ],
  },
  {
    category: "Teams & data",
    items: [
      [
        "Can my team collaborate on audits?",
        "Team members are included on the Agency plan, with roles for Owner, Admin, Marketer, and Viewer. Pro users work solo but can share reports with anyone.",
      ],
      [
        "Is my campaign data private?",
        "Yes. Workspaces are isolated — one customer's audits, UTMs, and reports are never visible to another. We don't sell data or share client campaign information with third parties. See our Security page for details.",
      ],
      [
        "Can I delete my data?",
        "Yes, at any time from Settings or by emailing privacy@launchcheck.ai. Deletion requests are honoured within 30 days, including backups.",
      ],
    ],
  },
];
