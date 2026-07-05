import { Link, useNavigate } from "react-router-dom";
import { Eye, FileDown, FileText, Share2 } from "lucide-react";
import { EmptyState, PageHeader, StatusBadge } from "../components/ui";
import { useStore } from "../lib/store";
import { formatDate } from "../lib/types";

export default function Reports() {
  const { state, toast } = useStore();
  const navigate = useNavigate();

  const rows = state.reports
    .map((r) => ({ report: r, audit: state.audits.find((a) => a.id === r.auditId) }))
    .filter((x): x is { report: (typeof state.reports)[number]; audit: (typeof state.audits)[number] } => !!x.audit)
    .sort((a, b) => b.report.createdAt.localeCompare(a.report.createdAt));

  const share = async (reportId: string) => {
    const url = `${window.location.origin}${window.location.pathname}#/app/reports/${reportId}`;
    try {
      await navigator.clipboard.writeText(url);
      toast("Report link copied to clipboard.");
    } catch {
      toast(`Share this link: ${url}`, "info");
    }
  };

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Client-ready audit reports, generated automatically after every readiness check."
      />

      {rows.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No reports yet"
          body="Your generated audit reports will appear here. Reports are useful for client reviews, internal approvals, and launch readiness documentation."
          ctaLabel="Generate Audit Report"
          ctaTo="/app/new-audit"
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400 border-b border-slate-100">
                  <th className="px-6 py-3">Report</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Generated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ report, audit }) => (
                  <tr key={report.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                    <td className="px-6 py-3.5">
                      <Link to={`/app/reports/${report.id}`} className="font-semibold text-navy-900 hover:text-brand-600">
                        {report.title}
                      </Link>
                      <div className="text-xs text-slate-400 mt-0.5">{audit.basics.campaignName}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">{audit.basics.clientName || "—"}</td>
                    <td className="px-4 py-3.5 font-bold text-navy-900">{audit.score}/100</td>
                    <td className="px-4 py-3.5"><StatusBadge status={audit.status} /></td>
                    <td className="px-4 py-3.5 text-slate-400 whitespace-nowrap">{formatDate(report.createdAt)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => navigate(`/app/reports/${report.id}`)} className="btn-ghost !p-2" title="View report">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button onClick={() => navigate(`/app/reports/${report.id}?print=1`)} className="btn-ghost !p-2" title="Download PDF">
                          <FileDown className="h-4 w-4" />
                        </button>
                        <button onClick={() => share(report.id)} className="btn-ghost !p-2" title="Share">
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
