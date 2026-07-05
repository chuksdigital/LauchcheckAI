import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { FolderKanban, Plus, X } from "lucide-react";
import { EmptyState, PageHeader, ProgressBar, UpgradePrompt } from "../components/ui";
import { useStore } from "../lib/store";
import { formatDate, INDUSTRIES, isValidUrl } from "../lib/types";

const PROJECT_STATUS_STYLES: Record<string, string> = {
  active: "bg-accent-50 text-accent-700 border-accent-200",
  paused: "bg-slate-100 text-slate-600 border-slate-200",
  completed: "bg-brand-50 text-brand-700 border-brand-200",
};

export default function Projects() {
  const { state, plan, addProject, toast } = useStore();
  const [showForm, setShowForm] = useState(false);
  const canCreate = plan.flags.clientWorkspaces;
  const [form, setForm] = useState({ projectName: "", clientName: "", industry: "", website: "", notes: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.projectName.trim()) errs.projectName = "Project name is required.";
    if (form.website.trim() && !isValidUrl(form.website)) errs.website = "This doesn't look like a valid URL.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    addProject({
      projectName: form.projectName.trim(),
      clientName: form.clientName.trim(),
      industry: form.industry,
      website: form.website.trim(),
      status: "active",
      notes: form.notes.trim(),
    });
    toast("Project created.");
    setForm({ projectName: "", clientName: "", industry: "", website: "", notes: "" });
    setShowForm(false);
  };

  const projectStats = (projectId: string) => {
    const audits = state.audits.filter((a) => a.projectId === projectId);
    const avg = audits.length ? Math.round(audits.reduce((s, a) => s + a.score, 0) / audits.length) : null;
    const last = audits.length ? audits.reduce((m, a) => (a.createdAt > m ? a.createdAt : m), audits[0].createdAt) : null;
    // Most common outstanding issue across this project's audits.
    const counts = new Map<string, number>();
    for (const a of audits) for (const f of [...a.criticalIssues, ...a.failed]) counts.set(f, (counts.get(f) ?? 0) + 1);
    const topIssue = [...counts.entries()].sort((x, y) => y[1] - x[1])[0]?.[0] ?? null;
    const objective = audits[0]?.basics.objective ?? null;
    return { count: audits.length, avg, last, topIssue, objective };
  };

  return (
    <div>
      <PageHeader
        title="Projects"
        subtitle="Client workspaces that group audits, UTMs, reports, and campaign notes by client or campaign."
        actions={
          canCreate ? (
            <button onClick={() => setShowForm((v) => !v)} className="btn-brand">
              {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />} {showForm ? "Cancel" : "New Project"}
            </button>
          ) : undefined
        }
      />

      {!canCreate && (
        <div className="mb-6">
          <UpgradePrompt
            message="Client workspaces are available on Pro and Agency plans. Agency is best for managing multiple clients."
            cta="Upgrade to Pro"
          />
        </div>
      )}

      {showForm && canCreate && (
        <form onSubmit={submit} className="card p-6 mb-6 grid gap-4 sm:grid-cols-2" noValidate>
          <div>
            <label className="label" htmlFor="pr-name">Project name *</label>
            <input id="pr-name" className="input" placeholder="e.g. Q4 Enrolment Push" value={form.projectName} onChange={(e) => setForm((f) => ({ ...f, projectName: e.target.value }))} />
            {errors.projectName && <p className="field-error">{errors.projectName}</p>}
          </div>
          <div>
            <label className="label" htmlFor="pr-client">Client / business name</label>
            <input id="pr-client" className="input" placeholder="e.g. BrightPath Academy" value={form.clientName} onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))} />
          </div>
          <div>
            <label className="label" htmlFor="pr-industry">Industry</label>
            <select id="pr-industry" className="input" value={form.industry} onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}>
              <option value="">Select industry…</option>
              {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="pr-web">Website</label>
            <input id="pr-web" className="input" placeholder="https://client.com" value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} />
            {errors.website && <p className="field-error">{errors.website}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="pr-notes">Notes</label>
            <textarea id="pr-notes" className="input min-h-[70px]" placeholder="Context for the team…" value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" className="btn-primary">Create project</button>
          </div>
        </form>
      )}

      {state.projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          body="Create a project to group audits, UTMs, reports, and campaign notes by client or campaign — one workspace per client relationship."
          ctaLabel="Create Project"
          onCta={() => (canCreate ? setShowForm(true) : toast("Client workspaces are available on Pro and Agency plans.", "info"))}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {state.projects.map((p) => {
            const { count, avg, last, topIssue, objective } = projectStats(p.id);
            return (
              <div key={p.id} className="card p-6 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-navy-900 leading-snug">{p.projectName}</h3>
                    <p className="mt-0.5 text-sm text-slate-500 truncate">{p.clientName || "—"}</p>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${PROJECT_STATUS_STYLES[p.status]}`}>
                    {p.status}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Audits</div>
                    <div className="font-bold text-navy-900">{count}</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Avg score</div>
                    <div className="font-bold text-navy-900">{avg ?? "—"}</div>
                  </div>
                </div>
                {avg !== null && <ProgressBar value={avg} className="mt-3" />}
                <div className="mt-3 text-xs text-slate-400">
                  {objective ?? p.industry ?? "No campaigns yet"} · Last audit: {last ? formatDate(last) : "never"}
                </div>
                {topIssue && (
                  <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 border border-amber-100 px-2.5 py-1.5 text-[11px] font-medium text-amber-700 leading-snug">
                    <span className="font-bold shrink-0">Top issue:</span> <span className="truncate">{topIssue}</span>
                  </div>
                )}
                <Link to={`/app/projects/${p.id}`} className="btn-secondary w-full mt-5">
                  View details
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
