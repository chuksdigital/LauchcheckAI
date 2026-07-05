import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, ClipboardList, Copy, ExternalLink, FileText, Link2, PlusCircle, UserPlus, Users } from "lucide-react";
import { EmptyState, PageHeader, ProgressBar, StatusBadge } from "../components/ui";
import { useStore } from "../lib/store";
import { formatDate } from "../lib/types";

export default function ProjectDetail() {
  const { id } = useParams();
  const { state, toast } = useStore();
  const navigate = useNavigate();

  const project = state.projects.find((p) => p.id === id);
  if (!project) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Project not found"
        body="This project may have been removed, or the link is out of date."
        ctaLabel="Back to Projects"
        ctaTo="/app/projects"
      />
    );
  }

  const audits = state.audits
    .filter((a) => a.projectId === project.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const utms = state.utms.filter((u) => u.projectId === project.id);
  const reports = state.reports.filter((r) => audits.some((a) => a.id === r.auditId));
  const avg = audits.length ? Math.round(audits.reduce((s, a) => s + a.score, 0) / audits.length) : null;

  const copyUtm = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast("UTM link copied.");
    } catch {
      toast("Could not access the clipboard.", "error");
    }
  };

  return (
    <div>
      <button onClick={() => navigate("/app/projects")} className="btn-ghost !px-2 mb-4">
        <ArrowLeft className="h-4 w-4" /> All projects
      </button>

      <PageHeader
        title={project.projectName}
        subtitle={`${project.clientName || "No client"} · ${project.industry || "No industry"} · created ${formatDate(project.createdAt)}`}
        actions={
          <Link to="/app/new-audit" className="btn-brand">
            <PlusCircle className="h-4 w-4" /> New Audit
          </Link>
        }
      />

      {/* Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="card p-5">
          <div className="text-[13px] font-medium text-slate-500">Audits</div>
          <div className="text-2xl font-bold text-navy-900">{audits.length}</div>
        </div>
        <div className="card p-5">
          <div className="text-[13px] font-medium text-slate-500">Average readiness</div>
          <div className="text-2xl font-bold text-navy-900">{avg !== null ? `${avg}/100` : "—"}</div>
          {avg !== null && <ProgressBar value={avg} className="mt-2" />}
        </div>
        <div className="card p-5">
          <div className="text-[13px] font-medium text-slate-500">Saved UTMs</div>
          <div className="text-2xl font-bold text-navy-900">{utms.length}</div>
        </div>
        <div className="card p-5">
          <div className="text-[13px] font-medium text-slate-500">Website</div>
          {project.website ? (
            <a href={project.website} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline break-all">
              {project.website.replace(/^https?:\/\//, "")} <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          ) : (
            <div className="text-2xl font-bold text-slate-300">—</div>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Audit history */}
          <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 font-bold text-navy-900">Audit history</div>
            {audits.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <ClipboardList className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">No audits in this project yet. Run one to establish the launch readiness baseline.</p>
                <Link to="/app/new-audit" className="btn-brand mt-4">Create New Audit</Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400 border-b border-slate-100">
                      <th className="px-6 py-3">Campaign</th>
                      <th className="px-4 py-3 w-36">Score</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {audits.map((a) => (
                      <tr key={a.id} onClick={() => navigate(`/app/audits/${a.id}`)} className="cursor-pointer border-b border-slate-50 last:border-0 hover:bg-slate-50/70">
                        <td className="px-6 py-3.5 font-semibold text-navy-900">{a.basics.campaignName}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold w-7 text-right">{a.score}</span>
                            <ProgressBar value={a.score} className="flex-1" />
                          </div>
                        </td>
                        <td className="px-4 py-3.5"><StatusBadge status={a.status} /></td>
                        <td className="px-4 py-3.5 text-slate-400 whitespace-nowrap">{formatDate(a.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Saved UTMs */}
          <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 font-bold text-navy-900">Saved UTMs</div>
            {utms.length === 0 ? (
              <div className="px-6 py-8 text-center">
                <Link2 className="h-7 w-7 text-slate-300 mx-auto mb-2.5" />
                <p className="text-sm text-slate-500">No UTMs saved to this project yet.</p>
                <Link to="/app/utm-builder" className="btn-secondary mt-3">Open UTM Builder</Link>
              </div>
            ) : (
              <ul className="divide-y divide-slate-50">
                {utms.map((u) => (
                  <li key={u.id} className="flex items-center gap-3 px-6 py-3">
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-navy-900">{u.campaign} <span className="font-normal text-slate-400">· {u.source} / {u.medium}</span></div>
                      <div className="truncate font-mono text-xs text-slate-400" title={u.finalUrl}>{u.finalUrl}</div>
                    </div>
                    <button onClick={() => copyUtm(u.finalUrl)} className="btn-ghost !p-2 shrink-0" title="Copy URL"><Copy className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {/* Readiness trend */}
          <div className="card p-6">
            <h3 className="font-bold text-navy-900 mb-1">Client readiness trend</h3>
            <p className="text-xs text-slate-400 mb-4">Readiness score per audit, oldest to newest.</p>
            {audits.length === 0 ? (
              <p className="text-sm text-slate-400">Run audits to build the trend.</p>
            ) : (
              <div className="flex items-end gap-2 h-28">
                {[...audits].reverse().map((a) => (
                  <div key={a.id} className="flex-1 flex flex-col items-center gap-1.5 min-w-0" title={`${a.basics.campaignName}: ${a.score}/100`}>
                    <span className="text-[11px] font-bold text-navy-900">{a.score}</span>
                    <div
                      className={`w-full max-w-[36px] rounded-t-md ${
                        a.score >= 85 ? "bg-accent-400" : a.score >= 65 ? "bg-amber-400" : "bg-red-400"
                      }`}
                      style={{ height: `${Math.max(8, a.score * 0.8)}px` }}
                    />
                    <span className="text-[10px] text-slate-400 truncate w-full text-center">{formatDate(a.createdAt).split(",")[0]}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="card p-6">
            <h3 className="font-bold text-navy-900 mb-2">Notes</h3>
            <p className="text-sm leading-relaxed text-slate-600">{project.notes || "No notes on this project yet."}</p>
          </div>

          {/* Reports */}
          <div className="card p-6">
            <h3 className="font-bold text-navy-900 mb-3">Reports</h3>
            {reports.length === 0 ? (
              <p className="text-sm text-slate-500">Reports appear here after each audit is generated.</p>
            ) : (
              <ul className="space-y-2.5">
                {reports.map((r) => (
                  <li key={r.id}>
                    <Link to={`/app/reports/${r.id}`} className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 -mx-2 hover:bg-slate-50 transition">
                      <FileText className="h-4 w-4 mt-0.5 text-brand-500 shrink-0" />
                      <span className="text-sm font-medium text-navy-900 leading-snug">{r.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Team placeholder */}
          <div className="card p-6">
            <h3 className="font-bold text-navy-900 mb-3 flex items-center gap-2"><Users className="h-4 w-4 text-slate-400" /> Team members</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Invite teammates to collaborate on this workspace. Team collaboration ships with the Agency plan.
            </p>
            <button onClick={() => toast("Team invitations are coming soon on the Agency plan.", "info")} className="btn-secondary w-full mt-4">
              <UserPlus className="h-4 w-4" /> Invite team member
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
