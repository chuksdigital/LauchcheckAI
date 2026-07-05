import { useMemo } from "react";
import { Activity, BarChart3, ClipboardList, DollarSign, TrendingUp, Users } from "lucide-react";
import { PageHeader, ProgressBar, StatCard, StatusBadge } from "../components/ui";
import { useStore } from "../lib/store";
import { formatDate } from "../lib/types";

// Mock platform-level metrics — in production these come from the billing and auth backend.
const MOCK_USERS = [
  { name: "Chris Chukwuma", email: "alphatrackdigital@gmail.com", plan: "Pro", joined: daysAgoIso(2) },
  { name: "Amara Eze", email: "amara@brightpathacademy.co", plan: "Pro", joined: daysAgoIso(4) },
  { name: "Kwame Mensah", email: "kwame@aitadmissions.edu.gh", plan: "Agency", joined: daysAgoIso(6) },
  { name: "Sam Ferris", email: "sam@novadigital.agency", plan: "Agency", joined: daysAgoIso(9) },
  { name: "Ada Obi", email: "ada@kiddosnacks.shop", plan: "Basic", joined: daysAgoIso(12) },
];

function daysAgoIso(n: number): string {
  return new Date(Date.now() - n * 86400000).toISOString();
}

export default function Admin() {
  const { state } = useStore();
  const { audits } = state;

  const topIndustries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of state.projects) {
      if (!p.industry) continue;
      counts.set(p.industry, (counts.get(p.industry) ?? 0) + 1);
    }
    const total = state.projects.length || 1;
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([industry, count]) => ({ industry, count, pct: Math.round((count / total) * 100) }));
  }, [state.projects]);

  const topMissing = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of audits) {
      for (const f of a.failed) counts.set(f, (counts.get(f) ?? 0) + 1);
    }
    const max = Math.max(1, ...counts.values());
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([item, count]) => ({ item, count, pct: Math.round((count / max) * 100) }));
  }, [audits]);

  const recentAudits = [...audits].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const mrr = 99 * 2 + 249 * 2 + 39; // mock: 2 Pro + 2 Agency + 1 Basic

  return (
    <div>
      <PageHeader
        title="Admin — Founder View"
        subtitle="Product-level metrics across all workspaces. Revenue and subscription figures are simulated placeholders."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Total users" value={MOCK_USERS.length} hint="+2 this week" tone="blue" />
        <StatCard icon={ClipboardList} label="Total audits created" value={audits.length} hint={`${audits.filter((a) => Date.now() - new Date(a.createdAt).getTime() < 7 * 86400000).length} in the last 7 days`} tone="default" />
        <StatCard icon={DollarSign} label="MRR (placeholder)" value={`$${mrr.toLocaleString()}`} hint="Simulated — billing not connected" tone="green" />
        <StatCard icon={TrendingUp} label="Active subscriptions" value={MOCK_USERS.length} hint="1 Basic · 2 Pro · 2 Agency" tone="amber" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Top industries */}
        <div className="card p-6">
          <h2 className="font-bold text-navy-900 mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-brand-500" /> Top industries
          </h2>
          {topIndustries.length === 0 ? (
            <p className="text-sm text-slate-400">No project data yet.</p>
          ) : (
            <div className="space-y-3.5">
              {topIndustries.map((row) => (
                <div key={row.industry}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium text-slate-700">{row.industry}</span>
                    <span className="text-xs font-bold text-slate-400">{row.count} project{row.count > 1 ? "s" : ""}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-brand-500" style={{ width: `${row.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Most common missing items */}
        <div className="card p-6">
          <h2 className="font-bold text-navy-900 mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-red-500" /> Most common missing setup items
          </h2>
          {topMissing.length === 0 ? (
            <p className="text-sm text-slate-400">No audit data yet.</p>
          ) : (
            <div className="space-y-3.5">
              {topMissing.map((row) => (
                <div key={row.item}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium text-slate-700">{row.item}</span>
                    <span className="text-xs font-bold text-slate-400">{row.count} audit{row.count > 1 ? "s" : ""}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-red-400" style={{ width: `${row.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent signups */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 font-bold text-navy-900">Recent signups</div>
          <ul className="divide-y divide-slate-50">
            {MOCK_USERS.map((u) => (
              <li key={u.email} className="flex items-center justify-between gap-3 px-6 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 shrink-0 rounded-full bg-navy-100 text-navy-800 flex items-center justify-center text-xs font-bold">
                    {u.name.split(" ").map((x) => x[0]).join("").slice(0, 2)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-navy-900 truncate">{u.name}</div>
                    <div className="text-xs text-slate-400 truncate">{u.email}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="rounded-full bg-brand-50 border border-brand-200 px-2 py-0.5 text-[11px] font-bold text-brand-700">{u.plan}</span>
                  <div className="mt-0.5 text-xs text-slate-400">{formatDate(u.joined)}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Recent audit activity */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 font-bold text-navy-900">Recent audit activity</div>
          {recentAudits.length === 0 ? (
            <p className="px-6 py-6 text-sm text-slate-400">No audits recorded yet.</p>
          ) : (
            <ul className="divide-y divide-slate-50">
              {recentAudits.map((a) => (
                <li key={a.id} className="px-6 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-navy-900 truncate">{a.basics.campaignName}</div>
                      <div className="text-xs text-slate-400">{a.basics.clientName || "—"} · {formatDate(a.createdAt)}</div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-navy-900">{a.score}</span>
                      <StatusBadge status={a.status} />
                    </div>
                  </div>
                  <ProgressBar value={a.score} className="mt-2" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
