import { useEffect } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, CheckCircle2, FileDown, XCircle } from "lucide-react";
import { EmptyState, Logo, PriorityBadge, ScoreRing, StatusBadge } from "../components/ui";
import { launchRecommendation } from "../lib/scoring";
import { useStore } from "../lib/store";
import type { CategoryId } from "../lib/types";
import { CATEGORY_LABELS, formatDate, PLATFORMS, STATUS_META } from "../lib/types";
import { scoreColor } from "../components/ui";

const CATEGORY_ORDER: CategoryId[] = [
  "landingPage", "tracking", "utm", "leadCapture", "whatsappJourney", "creative", "reporting", "compliance",
];

export default function ReportView({ demo = false }: { demo?: boolean }) {
  const { id } = useParams();
  const { state, plan } = useStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const report = demo
    ? state.reports.find((r) => r.auditId === "aud_agency") ?? state.reports[0]
    : state.reports.find((r) => r.id === id);
  const audit = report ? state.audits.find((a) => a.id === report.auditId) : undefined;

  // Plan-based report treatment: Free = watermarked sample, Pro = branded, Agency = white-label option.
  const watermarked = !demo && plan.id === "free";
  const whiteLabel = !demo && plan.flags.whiteLabelReports && state.settings.reportBranding === "whitelabel";
  const branded = !demo && plan.flags.brandedReports;

  useEffect(() => {
    if (searchParams.get("print") === "1" && audit) {
      const t = setTimeout(() => window.print(), 400);
      return () => clearTimeout(t);
    }
  }, [searchParams, audit]);

  if (!report || !audit) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <EmptyState
          icon={AlertTriangle}
          title="Report not found"
          body="This report may have been deleted, or the link is out of date."
          ctaLabel={demo ? "Back to Home" : "Back to Reports"}
          ctaTo={demo ? "/" : "/app/reports"}
        />
      </div>
    );
  }

  const project = state.projects.find((p) => p.id === audit.projectId);
  const utms = state.utms.filter((u) => u.projectId === audit.projectId).slice(0, 4);
  const highPriority = audit.recommendations.filter((r) => r.priority === "high");
  const verdict = launchRecommendation(audit);

  return (
    <div className={demo ? "min-h-screen bg-slate-100 py-8 px-4" : ""}>
      {/* Toolbar */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 max-w-4xl mx-auto">
        {demo ? (
          <Link to="/" className="btn-ghost !px-2"><ArrowLeft className="h-4 w-4" /> Back to LaunchCheck AI</Link>
        ) : (
          <button onClick={() => navigate(-1)} className="btn-ghost !px-2"><ArrowLeft className="h-4 w-4" /> Back</button>
        )}
        <div className="flex gap-2">
          {demo && <Link to="/signup" className="btn-secondary">Create your own report</Link>}
          <button onClick={() => window.print()} className="btn-brand">
            <FileDown className="h-4 w-4" /> Download PDF
          </button>
        </div>
      </div>

      {/* Printable document */}
      <article className="print-page card max-w-4xl mx-auto overflow-hidden relative">
        {watermarked && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden">
            <div className="rotate-[-28deg] text-5xl sm:text-6xl font-extrabold uppercase tracking-widest text-navy-900/[0.07] whitespace-nowrap select-none">
              Sample — Free Plan
            </div>
          </div>
        )}
        {/* Branded header */}
        <header className="bg-navy-900 px-8 sm:px-10 py-8 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {whiteLabel ? (
              <span className="text-lg font-bold tracking-tight">{state.settings.companyName}</span>
            ) : (
              <Logo dark />
            )}
            <div className="text-right text-xs text-white/60">
              <div>Campaign Readiness Report</div>
              {branded && !whiteLabel && <div>Prepared by {state.settings.companyName}</div>}
              <div>{formatDate(report.createdAt)}</div>
            </div>
          </div>
          <h1 className="mt-6 text-2xl sm:text-3xl font-extrabold tracking-tight">{audit.basics.campaignName}</h1>
          <p className="mt-1 text-sm text-white/70">
            Prepared for {audit.basics.clientName || project?.clientName || "the campaign team"}
            {project ? ` · ${project.projectName}` : ""}
          </p>
        </header>

        <div className="px-8 sm:px-10 py-8 space-y-9">
          {/* Score + details */}
          <section className="flex flex-col sm:flex-row gap-8 sm:items-center">
            <ScoreRing score={audit.score} size={130} label="Readiness" />
            <div className="flex-1">
              <StatusBadge status={audit.status} size="md" />
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                <div><dt className="text-slate-400">Objective</dt><dd className="font-semibold text-navy-900">{audit.basics.objective}</dd></div>
                <div><dt className="text-slate-400">Target market</dt><dd className="font-semibold text-navy-900">{audit.basics.targetCountry || "—"}</dd></div>
                <div><dt className="text-slate-400">Platforms</dt><dd className="font-semibold text-navy-900">{audit.channels.map((c) => PLATFORMS.find((p) => p.id === c)?.label).join(", ")}</dd></div>
                <div><dt className="text-slate-400">Campaign owner</dt><dd className="font-semibold text-navy-900">{audit.basics.owner || "—"}</dd></div>
                <div className="col-span-2"><dt className="text-slate-400">Landing page</dt><dd className="font-semibold text-brand-600 break-all">{audit.links.landingPageUrl}</dd></div>
              </dl>
            </div>
          </section>

          {/* Executive summary */}
          <ReportSection title="Executive summary">
            <p className="text-[15px] leading-relaxed text-slate-700">{audit.summary}</p>
          </ReportSection>

          {/* Category scores */}
          <ReportSection title="Category scores">
            <div className="grid gap-3 sm:grid-cols-2">
              {CATEGORY_ORDER.map((cat) => {
                const score = audit.categoryScores[cat];
                if (score === undefined) return null;
                return (
                  <div key={cat} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3">
                    <span className="text-sm font-medium text-slate-700">{CATEGORY_LABELS[cat]}</span>
                    <span className="text-sm font-extrabold" style={{ color: scoreColor(score) }}>{score}/100</span>
                  </div>
                );
              })}
            </div>
          </ReportSection>

          {/* Critical issues */}
          <ReportSection title={`Critical issues (${audit.criticalIssues.length})`}>
            {audit.criticalIssues.length === 0 ? (
              <p className="text-sm text-slate-500">No critical launch blockers were identified at the time of this audit.</p>
            ) : (
              <ul className="space-y-2">
                {audit.criticalIssues.map((issue) => (
                  <li key={issue} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <XCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-500" /> {issue}
                  </li>
                ))}
              </ul>
            )}
          </ReportSection>

          {/* Recommended fixes */}
          <ReportSection title="Recommended fixes">
            <ul className="space-y-3">
              {audit.recommendations.map((rec) => (
                <li key={rec.text} className="flex items-start gap-3">
                  <PriorityBadge priority={rec.priority} />
                  <p className="text-sm leading-relaxed text-slate-700">{rec.text}</p>
                </li>
              ))}
            </ul>
          </ReportSection>

          {/* UTM recommendations */}
          <ReportSection title="UTM recommendations">
            <p className="text-sm text-slate-600 leading-relaxed">
              Every paid link should carry <code className="font-mono text-xs">utm_source</code>,{" "}
              <code className="font-mono text-xs">utm_medium</code>, and <code className="font-mono text-xs">utm_campaign</code>,
              all lowercase, with hyphens instead of spaces. Recommended campaign name pattern:{" "}
              <code className="font-mono text-xs">client-objective-yyyymm</code>.
            </p>
            {utms.length > 0 && (
              <div className="mt-3 rounded-xl border border-slate-100 overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-left text-slate-400 uppercase tracking-wide">
                      <th className="px-4 py-2.5 font-semibold">Campaign</th>
                      <th className="px-4 py-2.5 font-semibold">Source / medium</th>
                    </tr>
                  </thead>
                  <tbody>
                    {utms.map((u) => (
                      <tr key={u.id} className="border-t border-slate-100">
                        <td className="px-4 py-2.5 font-mono">{u.campaign}</td>
                        <td className="px-4 py-2.5 font-mono">{u.source} / {u.medium}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </ReportSection>

          {/* Checklists */}
          <div className="grid gap-8 sm:grid-cols-2">
            <ReportSection title={`Verified items (${audit.passed.length})`}>
              <ul className="space-y-1.5">
                {audit.passed.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-[13px] text-slate-600">
                    <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0 text-accent-500" /> {p}
                  </li>
                ))}
                {audit.passed.length === 0 && <li className="text-sm text-slate-400">None verified yet.</li>}
              </ul>
            </ReportSection>
            <ReportSection title={`Outstanding items (${audit.failed.length})`}>
              <ul className="space-y-1.5">
                {audit.failed.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[13px] text-slate-600">
                    <XCircle className="h-3.5 w-3.5 mt-0.5 shrink-0 text-red-400" /> {f}
                  </li>
                ))}
                {audit.failed.length === 0 && <li className="text-sm text-slate-400">Every applicable check passed.</li>}
              </ul>
            </ReportSection>
          </div>

          {/* Final recommendation */}
          <section className={`rounded-2xl border-2 p-6 ${
            audit.status === "ready" ? "border-accent-300 bg-accent-50" : audit.status === "fixes" ? "border-amber-300 bg-amber-50" : "border-red-300 bg-red-50"
          }`}>
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 mb-2">Final launch recommendation</h2>
            <p className="text-lg font-extrabold text-navy-900">{verdict.label}</p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-slate-700">{verdict.explanation}</p>
            {highPriority.length > 0 && (
              <p className="mt-2 text-sm text-slate-600">
                {highPriority.length} high-priority action{highPriority.length > 1 ? "s" : ""} must be completed first — see "Recommended fixes" above.
              </p>
            )}
          </section>
        </div>

        <footer className="border-t border-slate-100 px-8 sm:px-10 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <span>
            {whiteLabel ? `Prepared by ${state.settings.companyName}` : "Generated by LaunchCheck AI"} ·{" "}
            {formatDate(report.createdAt)} · Status: {STATUS_META[audit.status].label}
          </span>
          {!whiteLabel && <span>launchcheck.ai — Launch smarter. Track better. Waste less ad budget.</span>}
        </footer>
      </article>
    </div>
  );
}

function ReportSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-3 pb-2 border-b border-slate-100">{title}</h2>
      {children}
    </section>
  );
}
