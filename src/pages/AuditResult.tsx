import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  FileDown,
  RefreshCw,
  Share2,
  Sparkles,
  XCircle,
} from "lucide-react";
import { EmptyState, PriorityBadge, ProgressBar, ScoreRing, StatusBadge, UpgradePrompt } from "../components/ui";
import { launchRecommendation } from "../lib/scoring";
import { useStore } from "../lib/store";
import type { AuditInput, CategoryId } from "../lib/types";
import { CATEGORY_LABELS, formatDate, PLATFORMS } from "../lib/types";

const CATEGORY_ORDER: CategoryId[] = [
  "landingPage",
  "tracking",
  "utm",
  "leadCapture",
  "whatsappJourney",
  "creative",
  "reporting",
  "compliance",
];

export default function AuditResult() {
  const { id } = useParams();
  const { state, plan, rerunAudit, toast } = useStore();
  const navigate = useNavigate();

  const audit = state.audits.find((a) => a.id === id);
  if (!audit) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Audit not found"
        body="This audit may have been deleted, or the link is out of date."
        ctaLabel="Back to Dashboard"
        ctaTo="/app"
      />
    );
  }

  const report = state.reports.find((r) => r.auditId === audit.id);
  const verdict = launchRecommendation(audit);

  const duplicate = () => {
    const draft: AuditInput = {
      projectId: audit.projectId,
      basics: { ...audit.basics, campaignName: `${audit.basics.campaignName} (Copy)` },
      channels: [...audit.channels],
      links: { ...audit.links },
      tracking: { ...audit.tracking },
      creative: { ...audit.creative },
      reporting: { ...(audit.reporting ?? {}) },
    };
    navigate("/app/new-audit", { state: { draft } });
  };

  const rerun = () => {
    rerunAudit(audit.id);
    toast("Audit re-scored with the latest scoring model.");
  };

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/app/reports/${report?.id ?? ""}`;
    try {
      await navigator.clipboard.writeText(url);
      toast("Report link copied to clipboard.");
    } catch {
      toast(`Share this link: ${url}`, "info");
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => navigate(-1)} className="btn-ghost !px-2">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <div className="flex flex-wrap gap-2">
          {report && (
            <Link to={`/app/reports/${report.id}`} className="btn-primary">
              <FileDown className="h-4 w-4" /> Export PDF Report
            </Link>
          )}
          <button onClick={duplicate} className="btn-secondary"><Copy className="h-4 w-4" /> Duplicate</button>
          <button onClick={rerun} className="btn-secondary"><RefreshCw className="h-4 w-4" /> Rerun Audit</button>
          <button onClick={share} className="btn-secondary"><Share2 className="h-4 w-4" /> Share</button>
        </div>
      </div>

      {/* Header card */}
      <div className="card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row gap-8 sm:items-center">
          <ScoreRing score={audit.score} size={140} label="Readiness" />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-navy-900 tracking-tight">{audit.basics.campaignName}</h1>
              <StatusBadge status={audit.status} size="md" />
            </div>
            <div className="mt-1.5 text-sm text-slate-500">
              {audit.basics.clientName && <span className="font-medium">{audit.basics.clientName} · </span>}
              {audit.basics.objective} · {audit.channels.map((c) => PLATFORMS.find((p) => p.id === c)?.label).join(", ")} ·
              audited {formatDate(audit.updatedAt)}
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-700">{audit.summary}</p>
          </div>
        </div>
        {audit.status === "ready" && audit.criticalIssues.length > 0 && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-800">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-500" />
            <span>
              <strong>High score, but not risk-free:</strong> {audit.criticalIssues.length} critical item
              {audit.criticalIssues.length > 1 ? "s" : ""} still need verification before spend goes live. See below.
            </span>
          </div>
        )}

        {/* Launch recommendation */}
        <div
          className={`mt-6 rounded-xl border-2 px-5 py-4 ${
            verdict.verdict === "launch"
              ? "border-accent-300 bg-accent-50"
              : verdict.verdict === "launch-after-fixes"
                ? "border-amber-300 bg-amber-50"
                : "border-red-300 bg-red-50"
          }`}
        >
          <div className="text-[11px] font-extrabold uppercase tracking-widest text-slate-500">Launch recommendation</div>
          <div className="mt-1 text-lg font-extrabold text-navy-900">{verdict.label}</div>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">{verdict.explanation}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Critical issues */}
          {audit.criticalIssues.length > 0 && (
            <div className="card overflow-hidden border-red-200">
              <div className="flex items-center gap-2.5 bg-red-50 px-6 py-4 border-b border-red-100">
                <AlertOctagon className="h-5 w-5 text-red-500" />
                <h2 className="font-bold text-red-800">Critical issues ({audit.criticalIssues.length})</h2>
              </div>
              <ul className="divide-y divide-slate-50">
                {audit.criticalIssues.map((issue) => (
                  <li key={issue} className="flex items-start gap-3 px-6 py-3.5 text-sm text-slate-700">
                    <XCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-400" /> {issue}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* AI recommendations (Pro & Agency) */}
          <div className="card overflow-hidden">
            <div className="flex items-center gap-2.5 px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-brand-50 to-white">
              <Sparkles className="h-5 w-5 text-brand-600" />
              <h2 className="font-bold text-navy-900">AI recommendations & suggested next actions</h2>
            </div>
            {plan.flags.aiRecommendations ? (
              <ul className="divide-y divide-slate-50">
                {audit.recommendations.map((rec) => (
                  <li key={rec.text} className="flex items-start gap-3 px-6 py-4">
                    <PriorityBadge priority={rec.priority} />
                    <p className="text-sm leading-relaxed text-slate-700">{rec.text}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-5">
                <div className="mb-4 space-y-2.5 select-none blur-[3px] opacity-60" aria-hidden>
                  {audit.recommendations.slice(0, 3).map((rec) => (
                    <div key={rec.text} className="flex items-start gap-3">
                      <PriorityBadge priority={rec.priority} />
                      <p className="text-sm leading-relaxed text-slate-700">{rec.text}</p>
                    </div>
                  ))}
                </div>
                <UpgradePrompt
                  message="AI recommendations are available on Pro and Agency plans."
                  cta="Upgrade to Pro"
                />
              </div>
            )}
          </div>

          {/* Passed / failed checklists */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="card overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-3.5 border-b border-slate-100">
                <CheckCircle2 className="h-4 w-4 text-accent-500" />
                <h3 className="font-bold text-navy-900 text-sm">Passed ({audit.passed.length})</h3>
              </div>
              <ul className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                {audit.passed.length === 0 && <li className="px-5 py-4 text-sm text-slate-400">Nothing verified yet.</li>}
                {audit.passed.map((p) => (
                  <li key={p} className="flex items-start gap-2.5 px-5 py-2.5 text-[13px] text-slate-600">
                    <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0 text-accent-400" /> {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-3.5 border-b border-slate-100">
                <XCircle className="h-4 w-4 text-red-500" />
                <h3 className="font-bold text-navy-900 text-sm">Missing / failed ({audit.failed.length})</h3>
              </div>
              <ul className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                {audit.failed.length === 0 && <li className="px-5 py-4 text-sm text-slate-400">Every applicable check passed. 🎉</li>}
                {audit.failed.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 px-5 py-2.5 text-[13px] text-slate-600">
                    <XCircle className="h-3.5 w-3.5 mt-0.5 shrink-0 text-red-300" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="font-bold text-navy-900 mb-4">Category breakdown</h2>
            <div className="space-y-4">
              {CATEGORY_ORDER.map((cat) => {
                const score = audit.categoryScores[cat];
                if (score === undefined) {
                  if (cat !== "whatsappJourney") return null;
                  return (
                    <div key={cat} className="opacity-50">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-500">{CATEGORY_LABELS[cat]}</span>
                        <span className="text-xs font-semibold text-slate-400">N/A</span>
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={cat}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="font-medium text-slate-700">{CATEGORY_LABELS[cat]}</span>
                      <span className="font-bold text-navy-900">{score}</span>
                    </div>
                    <ProgressBar value={score} />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-bold text-navy-900 mb-3">Campaign details</h2>
            <dl className="space-y-2.5 text-sm">
              <Detail label="Landing page" value={audit.links.landingPageUrl} link />
              <Detail label="Thank-you page" value={audit.links.thankYouPageUrl} link />
              <Detail label="WhatsApp" value={audit.links.whatsappLink} link />
              <Detail label="Main CTA" value={audit.links.ctaText} />
              <Detail label="Owner" value={audit.basics.owner} />
              <Detail label="Start date" value={audit.basics.startDate} />
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value, link }: { label: string; value: string; link?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-slate-400 shrink-0">{label}</dt>
      <dd className="text-right font-medium text-navy-900 break-all">
        {value ? (
          link ? (
            <a href={value} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">
              {value.length > 34 ? value.slice(0, 34) + "…" : value}
            </a>
          ) : (
            value
          )
        ) : (
          <span className="text-slate-300">—</span>
        )}
      </dd>
    </div>
  );
}
