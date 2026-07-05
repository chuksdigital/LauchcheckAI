export type PlatformId =
  | "meta"
  | "google"
  | "linkedin"
  | "tiktok"
  | "youtube"
  | "microsoft"
  | "email"
  | "whatsapp"
  | "sms"
  | "organic"
  | "chat"
  | "other";

export interface Platform {
  id: PlatformId;
  label: string;
  paid: boolean;
}

export const PLATFORMS: Platform[] = [
  { id: "meta", label: "Meta Ads", paid: true },
  { id: "google", label: "Google Ads", paid: true },
  { id: "linkedin", label: "LinkedIn Ads", paid: true },
  { id: "tiktok", label: "TikTok Ads", paid: true },
  { id: "youtube", label: "YouTube Ads", paid: true },
  { id: "microsoft", label: "Microsoft Ads", paid: true },
  { id: "email", label: "Email Marketing", paid: false },
  { id: "whatsapp", label: "WhatsApp", paid: false },
  { id: "sms", label: "SMS", paid: false },
  { id: "organic", label: "Organic Social", paid: false },
  { id: "chat", label: "Website Chat", paid: false },
  { id: "other", label: "Other", paid: false },
];

export const OBJECTIVES = [
  "Lead generation",
  "Sales / conversions",
  "Admissions / enrolment",
  "Event registration",
  "Brand awareness",
  "App downloads",
  "Consultation bookings",
  "Product launch",
  "Other",
] as const;

export const INDUSTRIES = [
  "Education & Admissions",
  "Real Estate",
  "E-commerce & Retail",
  "Professional Services",
  "Training & Coaching",
  "Healthcare",
  "Finance & Insurance",
  "Technology / SaaS",
  "Hospitality & Events",
  "Non-profit",
  "Other",
] as const;

export type CategoryId =
  | "landingPage"
  | "tracking"
  | "utm"
  | "leadCapture"
  | "whatsappJourney"
  | "creative"
  | "reporting"
  | "compliance";

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  landingPage: "Landing Page",
  tracking: "Tracking Setup",
  utm: "UTM Structure",
  leadCapture: "Lead Capture Flow",
  whatsappJourney: "WhatsApp / Contact Journey",
  creative: "Creative Assets",
  reporting: "Reporting Readiness",
  compliance: "Compliance & Consent",
};

/** Weights used for the overall score (whatsappJourney is blended into leadCapture). */
export const CATEGORY_WEIGHTS: Record<Exclude<CategoryId, "whatsappJourney">, number> = {
  landingPage: 20,
  tracking: 25,
  utm: 15,
  leadCapture: 15,
  creative: 10,
  reporting: 10,
  compliance: 5,
};

export type AuditStatus = "ready" | "fixes" | "critical";

export const STATUS_META: Record<AuditStatus, { label: string; color: "green" | "amber" | "red" }> = {
  ready: { label: "Ready to Launch", color: "green" },
  fixes: { label: "Needs Fixes", color: "amber" },
  critical: { label: "Critical Issues", color: "red" },
};

export interface AuditBasics {
  campaignName: string;
  clientName: string;
  industry: string;
  targetCountry: string;
  objective: string;
  startDate: string;
  owner: string;
  notes: string;
}

export interface AuditLinks {
  landingPageUrl: string;
  thankYouPageUrl: string;
  whatsappLink: string;
  bookingLink: string;
  formUrl: string;
  paymentLink: string;
  ctaText: string;
}

export interface AuditInput {
  projectId: string;
  basics: AuditBasics;
  channels: PlatformId[];
  links: AuditLinks;
  tracking: Record<string, boolean>;
  creative: Record<string, boolean>;
  reporting: Record<string, boolean>;
}

export type Priority = "high" | "medium" | "low";

export interface Recommendation {
  priority: Priority;
  text: string;
}

export interface AuditResultData {
  score: number;
  status: AuditStatus;
  categoryScores: Partial<Record<CategoryId, number>>; // whatsappJourney omitted when N/A
  criticalIssues: string[];
  recommendations: Recommendation[];
  passed: string[]; // labels of passed checks
  failed: string[]; // labels of failed/missing checks
  summary: string;
}

export interface Audit extends AuditInput, AuditResultData {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  projectName: string;
  clientName: string;
  industry: string;
  website: string;
  status: "active" | "paused" | "completed";
  notes: string;
  createdAt: string;
}

export interface UTM {
  id: string;
  projectId: string | null;
  websiteUrl: string;
  source: string;
  medium: string;
  campaign: string;
  term: string;
  content: string;
  finalUrl: string;
  createdAt: string;
}

export interface Report {
  id: string;
  auditId: string;
  title: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  company: string;
  role: string;
  plan: "free" | "basic" | "pro" | "agency";
}

export interface Settings {
  companyName: string;
  companyWebsite: string;
  brandColor: string;
  currency: string;
  defaultPlatforms: PlatformId[];
  utmNamingStyle: "lowercase-hyphen" | "lowercase-underscore";
  reportBranding: "launchcheck" | "company" | "whitelabel";
  defaultCountry: string;
}

export interface AppState {
  user: User | null;
  settings: Settings;
  projects: Project[];
  audits: Audit[];
  utms: UTM[];
  reports: Report[];
  /** Audits generated in the current billing month (demo counter, seeded per plan). */
  auditsUsedThisMonth: number;
}

export function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function isValidUrl(value: string): boolean {
  if (!value) return false;
  try {
    const u = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return u.hostname.includes(".");
  } catch {
    return false;
  }
}

export function normalizeUrl(value: string): string {
  if (!value) return value;
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
