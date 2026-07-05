export type PlanId = "free" | "basic" | "pro" | "agency";

export interface Plan {
  id: PlanId;
  name: string;
  price: number;
  description: string;
  cta: string;
  popular?: boolean;
  auditLimit: number;
  /** Cumulative heading shown above the feature list, e.g. "Everything in Free, plus:". */
  featureHeading?: string;
  features: string[];
  limitations?: string[];
  /** One-line summary shown under Billing in Settings. */
  billingSummary: string;
  flags: {
    scoreTier: "Basic" | "Standard" | "Advanced";
    savedUtms: boolean;
    auditHistory: boolean;
    aiRecommendations: boolean;
    brandedReports: boolean;
    whiteLabelReports: boolean;
    clientWorkspaces: boolean;
    teamMembers: boolean;
    shareableReports: boolean;
    prioritySupport: boolean;
  };
}

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    description: "Test the basics before your next launch.",
    cta: "Start Free",
    auditLimit: 1,
    features: [
      "1 campaign audit/month",
      "Basic campaign readiness score",
      "Basic checklist review",
      "UTM builder access",
      "Watermarked sample report",
      "Latest audit only",
    ],
    limitations: ["No branded PDF reports", "No AI recommendations", "No client workspaces", "No team members"],
    billingSummary:
      "Your Free plan includes 1 campaign audit/month, the basic readiness score, UTM builder access, and a watermarked sample report.",
    flags: {
      scoreTier: "Basic",
      savedUtms: false,
      auditHistory: false,
      aiRecommendations: false,
      brandedReports: false,
      whiteLabelReports: false,
      clientWorkspaces: false,
      teamMembers: false,
      shareableReports: false,
      prioritySupport: false,
    },
  },
  {
    id: "basic",
    name: "Basic",
    price: 39,
    description: "For freelancers and solo marketers running occasional campaigns.",
    cta: "Start Basic Plan",
    auditLimit: 5,
    featureHeading: "Everything in Free, plus:",
    features: [
      "5 campaign audits/month",
      "Saved UTM links",
      "Basic PDF reports",
      "Audit history",
      "Standard campaign readiness scoring",
      "Email support",
    ],
    billingSummary:
      "Your Basic plan includes everything in Free, plus 5 audits/month, saved UTM links, basic PDF reports, audit history, and email support.",
    flags: {
      scoreTier: "Standard",
      savedUtms: true,
      auditHistory: true,
      aiRecommendations: false,
      brandedReports: false,
      whiteLabelReports: false,
      clientWorkspaces: false,
      teamMembers: false,
      shareableReports: false,
      prioritySupport: false,
    },
  },
  {
    id: "pro",
    name: "Pro",
    price: 99,
    description: "For active teams that need stronger audit logic, AI recommendations, and branded reports.",
    cta: "Start Pro Plan",
    popular: true,
    auditLimit: 25,
    featureHeading: "Everything in Basic, plus:",
    features: [
      "25 campaign audits/month",
      "AI recommendations",
      "Branded PDF reports",
      "Saved projects",
      "Reporting readiness checks",
      "Shareable client reports",
      "Priority support",
    ],
    billingSummary:
      "Your Pro plan includes everything in Basic, plus 25 audits/month, AI recommendations, branded PDF reports, saved projects, reporting readiness checks, shareable client reports, and priority support.",
    flags: {
      scoreTier: "Advanced",
      savedUtms: true,
      auditHistory: true,
      aiRecommendations: true,
      brandedReports: true,
      whiteLabelReports: false,
      clientWorkspaces: true,
      teamMembers: false,
      shareableReports: true,
      prioritySupport: true,
    },
  },
  {
    id: "agency",
    name: "Agency",
    price: 249,
    description: "For agencies and consultants managing multiple client campaigns.",
    cta: "Start Agency Plan",
    auditLimit: 100,
    featureHeading: "Everything in Pro, plus:",
    features: [
      "100 campaign audits/month",
      "Client workspaces",
      "White-label reports",
      "Team members",
      "Advanced reporting",
      "Multi-client audit history",
      "Priority support",
    ],
    billingSummary:
      "Your Agency plan includes everything in Pro, plus 100 audits/month, client workspaces, white-label reports, team members, advanced reporting, and multi-client audit history.",
    flags: {
      scoreTier: "Advanced",
      savedUtms: true,
      auditHistory: true,
      aiRecommendations: true,
      brandedReports: true,
      whiteLabelReports: true,
      clientWorkspaces: true,
      teamMembers: true,
      shareableReports: true,
      prioritySupport: true,
    },
  },
];

export function getPlan(id: PlanId): Plan {
  return PLANS.find((p) => p.id === id) ?? PLANS[0];
}

/** Sample "audits used this month" baseline per plan, used to seed the demo. */
export const USAGE_BASELINE: Record<PlanId, number> = { free: 1, basic: 2, pro: 14, agency: 37 };

/** Feature comparison table for the pricing page. */
export interface ComparisonRow {
  label: string;
  values: Record<PlanId, string | boolean>;
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  { label: "Monthly campaign audits", values: { free: "1", basic: "5", pro: "25", agency: "100" } },
  { label: "Campaign readiness score", values: { free: "Basic", basic: "Standard", pro: "Advanced", agency: "Advanced" } },
  { label: "UTM builder", values: { free: true, basic: true, pro: true, agency: true } },
  { label: "Saved UTM links", values: { free: false, basic: true, pro: true, agency: true } },
  { label: "Audit history", values: { free: "Latest audit only", basic: true, pro: true, agency: true } },
  { label: "AI recommendations", values: { free: false, basic: false, pro: true, agency: true } },
  { label: "Basic PDF reports", values: { free: "Watermarked sample", basic: true, pro: true, agency: true } },
  { label: "Branded PDF reports", values: { free: false, basic: false, pro: true, agency: true } },
  { label: "White-label reports", values: { free: false, basic: false, pro: false, agency: true } },
  { label: "Client workspaces", values: { free: false, basic: false, pro: true, agency: true } },
  { label: "Team members", values: { free: false, basic: false, pro: false, agency: true } },
  { label: "Shareable client reports", values: { free: false, basic: false, pro: true, agency: true } },
  { label: "Priority support", values: { free: false, basic: false, pro: true, agency: true } },
];

export const PRICING_FAQS: [string, string][] = [
  [
    "Can I start for free?",
    "Yes. The Free plan includes 1 campaign audit per month so you can test the core readiness check before upgrading.",
  ],
  [
    "What is included in Basic?",
    "Basic includes everything in Free, plus 5 campaign audits/month, saved UTM links, basic PDF reports, audit history, standard campaign readiness scoring, and email support.",
  ],
  [
    "Which plan is best for most teams?",
    "Pro is best for most active marketers, SMEs, schools, and admissions teams because it includes everything in Basic, plus 25 audits/month, AI recommendations, branded reports, saved projects, reporting readiness checks, shareable client reports, and priority support.",
  ],
  [
    "Can agencies use this for multiple clients?",
    "Yes. Agency includes everything in Pro, plus 100 audits/month, client workspaces, white-label reports, team members, advanced reporting, and multi-client audit history.",
  ],
  ["Do you support white-label reports?", "Yes. White-label reports are available on the Agency plan."],
  ["Can I change plans later?", "Yes. You can upgrade or downgrade at any time as your campaign workload changes."],
  [
    "Is this only for paid ads?",
    "No. LaunchCheck AI is built mainly for paid media readiness, but it can also help review organic campaigns, email campaigns, WhatsApp campaigns, and launch workflows.",
  ],
];
