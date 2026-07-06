/**
 * Supabase data-access layer. Maps between database rows and the app's types,
 * and provides the CRUD operations the store uses when cloud mode is on.
 * All functions assume `supabase` is non-null (cloud mode is enabled).
 */
import { supabase } from "./supabase";
import { DEFAULT_SETTINGS } from "./seed";
import { buildSeedState } from "./seed";
import type { Audit, Project, Report, Settings, User, UTM } from "./types";

function sb() {
  if (!supabase) throw new Error("Supabase is not configured.");
  return supabase;
}

/* ---------- Row ↔ type mappers ---------- */

/* eslint-disable @typescript-eslint/no-explicit-any */
function rowToProject(r: any): Project {
  return {
    id: r.id,
    projectName: r.project_name ?? "",
    clientName: r.client_name ?? "",
    industry: r.industry ?? "",
    website: r.website ?? "",
    status: r.status ?? "active",
    notes: r.notes ?? "",
    createdAt: r.created_at,
  };
}
function projectToRow(p: Project, userId: string) {
  return {
    id: p.id,
    user_id: userId,
    project_name: p.projectName,
    client_name: p.clientName,
    industry: p.industry,
    website: p.website,
    status: p.status,
    notes: p.notes,
    created_at: p.createdAt,
  };
}

function auditToRow(a: Audit, userId: string) {
  return {
    id: a.id,
    user_id: userId,
    project_id: a.projectId || null,
    campaign_name: a.basics.campaignName,
    client_name: a.basics.clientName,
    objective: a.basics.objective,
    score: a.score,
    status: a.status,
    data: a, // full audit object
    created_at: a.createdAt,
    updated_at: a.updatedAt,
  };
}

function utmToRow(u: UTM, userId: string) {
  return {
    id: u.id,
    user_id: userId,
    project_id: u.projectId || null,
    website_url: u.websiteUrl,
    source: u.source,
    medium: u.medium,
    campaign: u.campaign,
    term: u.term,
    content: u.content,
    final_url: u.finalUrl,
    created_at: u.createdAt,
  };
}
function rowToUtm(r: any): UTM {
  return {
    id: r.id,
    projectId: r.project_id,
    websiteUrl: r.website_url ?? "",
    source: r.source ?? "",
    medium: r.medium ?? "",
    campaign: r.campaign ?? "",
    term: r.term ?? "",
    content: r.content ?? "",
    finalUrl: r.final_url ?? "",
    createdAt: r.created_at,
  };
}

function reportToRow(r: Report, userId: string) {
  return { id: r.id, user_id: userId, audit_id: r.auditId, title: r.title, created_at: r.createdAt };
}
function rowToReport(r: any): Report {
  return { id: r.id, auditId: r.audit_id, title: r.title ?? "", createdAt: r.created_at };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/* ---------- Profile ---------- */

export interface ProfileBundle {
  user: User;
  settings: Settings;
  auditsUsedThisMonth: number;
}

export async function fetchProfile(userId: string, email: string): Promise<ProfileBundle | null> {
  const { data, error } = await sb().from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const user: User = {
    id: userId,
    name: data.name || email.split("@")[0],
    email: data.email || email,
    company: data.company || "",
    role: data.role || "Owner",
    plan: (data.plan || "free") as User["plan"],
  };
  const settings: Settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
  return { user, settings, auditsUsedThisMonth: data.audits_used_this_month ?? 0 };
}

export async function updateProfile(
  userId: string,
  patch: Partial<Pick<User, "name" | "company" | "role" | "plan">>
): Promise<void> {
  const { error } = await sb().from("profiles").update(patch).eq("id", userId);
  if (error) throw error;
}

export async function updateSettingsCloud(userId: string, settings: Settings): Promise<void> {
  const { error } = await sb().from("profiles").update({ settings }).eq("id", userId);
  if (error) throw error;
}

export async function setUsage(userId: string, value: number): Promise<void> {
  const { error } = await sb().from("profiles").update({ audits_used_this_month: value }).eq("id", userId);
  if (error) throw error;
}

/* ---------- Bulk fetch ---------- */

export interface CloudData {
  projects: Project[];
  audits: Audit[];
  utms: UTM[];
  reports: Report[];
}

export async function fetchAll(userId: string): Promise<CloudData> {
  const client = sb();
  const [p, a, u, r] = await Promise.all([
    client.from("projects").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    client.from("audits").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    client.from("utms").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    client.from("reports").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
  ]);
  for (const res of [p, a, u, r]) if (res.error) throw res.error;
  return {
    projects: (p.data ?? []).map(rowToProject),
    audits: (a.data ?? []).map((row) => row.data as Audit),
    utms: (u.data ?? []).map(rowToUtm),
    reports: (r.data ?? []).map(rowToReport),
  };
}

/* ---------- Mutations ---------- */

export async function insertProject(p: Project, userId: string): Promise<void> {
  const { error } = await sb().from("projects").insert(projectToRow(p, userId));
  if (error) throw error;
}

export async function insertAudit(a: Audit, userId: string): Promise<void> {
  const { error } = await sb().from("audits").insert(auditToRow(a, userId));
  if (error) throw error;
}

export async function updateAudit(a: Audit, userId: string): Promise<void> {
  const { error } = await sb().from("audits").update(auditToRow(a, userId)).eq("id", a.id);
  if (error) throw error;
}

export async function deleteAuditCloud(id: string): Promise<void> {
  // reports cascade via FK
  const { error } = await sb().from("audits").delete().eq("id", id);
  if (error) throw error;
}

export async function insertReport(r: Report, userId: string): Promise<void> {
  const { error } = await sb().from("reports").insert(reportToRow(r, userId));
  if (error) throw error;
}

export async function insertUtm(u: UTM, userId: string): Promise<void> {
  const { error } = await sb().from("utms").insert(utmToRow(u, userId));
  if (error) throw error;
}

export async function deleteUtmCloud(id: string): Promise<void> {
  const { error } = await sb().from("utms").delete().eq("id", id);
  if (error) throw error;
}

/* ---------- Seed / reset a fresh account with sample data ---------- */

export async function seedCloud(userId: string): Promise<CloudData & { auditsUsedThisMonth: number }> {
  const seed = buildSeedState();
  const client = sb();
  // Order matters: projects → audits → utms → reports (foreign keys).
  const ins1 = await client.from("projects").insert(seed.projects.map((p) => projectToRow(p, userId)));
  if (ins1.error) throw ins1.error;
  const ins2 = await client.from("audits").insert(seed.audits.map((a) => auditToRow(a, userId)));
  if (ins2.error) throw ins2.error;
  const ins3 = await client.from("utms").insert(seed.utms.map((u) => utmToRow(u, userId)));
  if (ins3.error) throw ins3.error;
  const ins4 = await client.from("reports").insert(seed.reports.map((r) => reportToRow(r, userId)));
  if (ins4.error) throw ins4.error;
  // Sample data is illustrative — it does not consume the account's monthly quota.
  await setUsage(userId, 0);
  return {
    projects: seed.projects,
    audits: seed.audits,
    utms: seed.utms,
    reports: seed.reports,
    auditsUsedThisMonth: 0,
  };
}

export async function resetCloud(userId: string): Promise<CloudData & { auditsUsedThisMonth: number }> {
  const client = sb();
  // Delete children first, then parents.
  await client.from("reports").delete().eq("user_id", userId);
  await client.from("audits").delete().eq("user_id", userId);
  await client.from("utms").delete().eq("user_id", userId);
  await client.from("projects").delete().eq("user_id", userId);
  return seedCloud(userId);
}
