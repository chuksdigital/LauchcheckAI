import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Eye,
  Gauge,
  PlusCircle,
  Sparkles,
  Wrench,
} from "lucide-react";
import { EmptyState, PageHeader, ProgressBar, StatCard, StatusBadge, UpgradePrompt, UsageBar } from "../components/ui";
import { useStore } from "../lib/store";
import { formatDate, PLATFORMS } from "../lib/types";

export default function Dashboard() {
  const { state, plan, auditsRemaining } = useStore();
  const navigate = useNavigate();
  const { audits, user } = state;

  const avgScore = audits.length ? Math.round(audits.reduce((s, a) => s + a.score, 0) / audits.length) : 0;
  const criticalIssueCount = audits.reduce((s, a) => s + a.criticalIssues.length, 0);
  const readyCount = audits.filter((a) => a.status === "ready").length;
  const fixesCount = audits.filter((a) => a.status === "fixes").length;
  const recent = [...audits].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
  const firstName = (user?.name || "there").split(" ")[0];

  const usedRatio = plan.auditLimit > 0 ? state.auditsUsedThisMonth / plan.auditLimit : 1;
  const nearLimit = usedRatio >= 0.8 && auditsRemaining > 0;
  const atLimit = auditsRemaining <= 0;

  // Most common failed checks across all audits.
  const issueCounts = new Map<string, number>();
  for (const a of audits) {
    for (const issue of [...a.criticalIssues, ...a.failed]) {
      issueCounts.set(issue, (issueCounts.get(issue) ?? 0) + 1);
    }
  }
  const commonIssues = [...issueCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  const platformLabels = (ids: string[]) =>
    ids
      .map((id) => PLATFORMS.find((p) => p.id === id)?.label.replace(" Ads", "").replace(" Marketing", ""))
      .filter(Boolean)
      .slice(0, 3)
      .join(", ") + (ids.length > 3 ? ` +${ids.length - 3}` : "");

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle="Here's the launch readiness picture across your campaigns — and what to fix before the next launch."
        actions={
          <Link to="/app/new-audit" className="btn-brand">
            <PlusCircle className="h-4 w-4" /> Create New Audit
          </Link>
        }
      />

      {(nearLimit || atLimit) && (
        <div className="mb-5">
          <UpgradePrompt
            tone={atLimit ? "blocking" : "warning"}
            message={
              atLimit
                ? `You've used all ${plan.auditLimit} campaign audit${plan.auditLimit === 1 ? "" : "s"} on the ${plan.name} plan this month. Upgrade to keep auditing campaigns before launch.`
                : "You're close to your monthly audit limit. Upgrade to keep checking campaigns before launch."
            }
          />
        </div>
      )}

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={ClipboardList} label="Total campaign audits" value={audits.length} tone="blue" />
        <StatCard
          icon={Gauge}
          label="Average readiness score"
          value={audits.length ? `${avgScore}/100` : "—"}
          tone={avgScore >= 85 ? "green" : avgScore >= 65 ? "amber" : "red"}
        />
        <StatCard icon={AlertTriangle} label="Critical issues found" value={criticalIssueCount} tone={criticalIssueCount > 0 ? "red" : "green"} />
        <StatCard icon={CheckCircle2} label="Audits ready to launch" value={readyCount} tone="green" />
        <StatCard icon={Wrench} label="Audits needing fixes" value={fixesCount} tone="amber" />
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="text-[13px] font-medium text-slate-500">Monthly audit usage</div>
            <span className="rounded-full bg-brand-50 border border-brand-200 px-2 py-0.5 text-[11px] font-bold text-brand-700">
              {plan.name} plan
            </span>
          </div>
          <UsageBar used={state.auditsUsedThisMonth} limit={plan.auditLimit} />
          <Link to="/app/pricing" className="mt-3 inline-block text-xs font-bold text-brand-600 hover:text-brand-700">
            {atLimit || nearLimit ? "Upgrade plan →" : "View plans →"}
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Recent audits */}
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="font-bold text-navy-900">Recent audits</h2>
            <Link to="/app/reports" className="text-sm font-semibold text-brand-600 hover:text-brand-700">View all reports</Link>
          </div>
          {recent.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={ClipboardList}
                title="No campaign audits yet"
                body="You have not created any campaign audits yet. Start by checking if your landing page, tracking, UTMs, and lead capture flow are ready before launch."
                ctaLabel="Create New Audit"
                ctaTo="/app/new-audit"
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[720px]">
                <thead>
                  <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400 border-b border-slate-100">
                    <th className="px-6 py-3">Campaign</th>
                    <th className="px-4 py-3">Platforms</th>
                    <th className="px-4 py-3 w-36">Score</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">Critical</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {recent.map((a) => (
                    <tr key={a.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70 transition">
                      <td className="px-6 py-3.5">
                        <div className="font-semibold text-navy-900">{a.basics.campaignName}</div>
                        <div className="text-xs text-slate-400">{a.basics.clientName || "—"}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">{platformLabels(a.channels)}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-navy-900 w-7 text-right">{a.score}</span>
                          <ProgressBar value={a.score} className="flex-1" />
                        </div>
                      </td>
                      <td className="px-4 py-3.5"><StatusBadge status={a.status} /></td>
                      <td className="px-4 py-3.5 text-center">
                        {a.criticalIssues.length > 0 ? (
                          <span className="inline-flex items-center justify-center h-6 min-w-6 px-1.5 rounded-full bg-red-50 border border-red-200 text-xs font-bold text-red-600">
                            {a.criticalIssues.length}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-400 whitespace-nowrap text-xs">{formatDate(a.createdAt)}</td>
                      <td className="px-4 py-3.5 text-right">
                        <button onClick={() => navigate(`/app/audits/${a.id}`)} className="btn-ghost !py-1.5 !px-2.5 text-xs">
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Side column */}
        <div className="space-y-4">
          {/* Common issues */}
          <div className="card p-6">
            <h3 className="font-bold text-navy-900 mb-1 flex items-center gap-2">
              <Activity className="h-4 w-4 text-red-500" /> Common issues detected
            </h3>
            <p className="text-xs text-slate-400 mb-4">Across your recent audits — fix these patterns once, save every launch.</p>
            {commonIssues.length === 0 ? (
              <p className="text-sm text-slate-400">No recurring issues yet.</p>
            ) : (
              <ul className="space-y-2.5">
                {commonIssues.map(([issue, count]) => (
                  <li key={issue} className="flex items-start justify-between gap-3 text-[13px]">
                    <span className="text-slate-600 leading-snug">{issue}</span>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">×{count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card p-6">
            <h3 className="font-bold text-navy-900 mb-3">Quick actions</h3>
            <div className="space-y-2">
              <Link to="/app/new-audit" className="btn-brand w-full">Create New Audit</Link>
              <Link to="/app/utm-builder" className="btn-secondary w-full">Build a UTM link</Link>
              <Link to="/app/projects" className="btn-secondary w-full">Manage projects</Link>
            </div>
          </div>

          {plan.id !== "agency" && (
            <div className="rounded-2xl bg-gradient-to-br from-navy-900 to-navy-700 p-6 text-white">
              <div className="flex items-center gap-2 font-bold">
                <Sparkles className="h-4 w-4 text-brand-300" /> {plan.id === "pro" ? "Scale up with Agency" : "Unlock more with Pro"}
              </div>
              <p className="mt-2 text-sm text-white/70 leading-relaxed">
                {plan.id === "pro"
                  ? "Client workspaces, white-label reports, team members, and 100 audits a month for multi-client work."
                  : "AI recommendations, branded PDF reports, client workspaces, and 25 audits a month — the default choice for active teams."}
              </p>
              <Link to="/app/pricing" className="btn bg-white text-navy-900 hover:bg-brand-50 mt-4 w-full">
                {plan.id === "pro" ? "Upgrade to Agency" : "Upgrade to Pro"}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
