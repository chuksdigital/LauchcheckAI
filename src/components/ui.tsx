import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { AuditStatus, Priority } from "../lib/types";
import { STATUS_META } from "../lib/types";
import { useStore } from "../lib/store";
import { AlertTriangle, CheckCircle2, Info, Lock, XCircle } from "lucide-react";

/* ---------- Logo ---------- */

export function Logo({ dark = false, size = "md" }: { dark?: boolean; size?: "sm" | "md" | "lg" }) {
  const box = size === "lg" ? "h-10 w-10 rounded-xl" : size === "sm" ? "h-7 w-7 rounded-lg" : "h-8 w-8 rounded-lg";
  const text = size === "lg" ? "text-xl" : size === "sm" ? "text-sm" : "text-base";
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className={`${box} bg-navy-900 flex items-center justify-center shrink-0 ${dark ? "ring-1 ring-white/20" : ""}`}>
        <svg viewBox="0 0 24 24" className="w-[60%] h-[60%]" fill="none">
          <path d="M5 13l5 5 9-11" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className={`font-bold tracking-tight whitespace-nowrap ${text} ${dark ? "text-white" : "text-navy-900"}`}>
        LaunchCheck <span className="text-brand-500">AI</span>
      </span>
    </span>
  );
}

/* ---------- Status + priority badges ---------- */

const STATUS_STYLES: Record<AuditStatus, string> = {
  ready: "bg-accent-50 text-accent-700 border-accent-200",
  fixes: "bg-amber-50 text-amber-700 border-amber-200",
  critical: "bg-red-50 text-red-700 border-red-200",
};

export function StatusBadge({ status, size = "sm" }: { status: AuditStatus; size?: "sm" | "md" }) {
  const pad = size === "md" ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${pad} ${STATUS_STYLES[status]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${status === "ready" ? "bg-accent-500" : status === "fixes" ? "bg-amber-500" : "bg-red-500"}`} />
      {STATUS_META[status].label}
    </span>
  );
}

const PRIORITY_STYLES: Record<Priority, string> = {
  high: "bg-red-50 text-red-700 border-red-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-brand-50 text-brand-700 border-brand-200",
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${PRIORITY_STYLES[priority]}`}>
      {priority}
    </span>
  );
}

/* ---------- Score visuals ---------- */

export function scoreColor(score: number): string {
  if (score >= 85) return "#10b981";
  if (score >= 65) return "#f59e0b";
  return "#ef4444";
}

export function ScoreRing({ score, size = 120, label }: { score: number; size?: number; label?: string }) {
  const stroke = size >= 100 ? 10 : 7;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const filled = (Math.max(0, Math.min(100, score)) / 100) * c;
  const color = scoreColor(score);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#e2e8f0" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${c - filled}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-extrabold text-navy-900" style={{ fontSize: size * 0.26 }}>
          {score}
        </span>
        {label && <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</span>}
      </div>
    </div>
  );
}

export function ProgressBar({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={`h-2 w-full rounded-full bg-slate-100 overflow-hidden ${className}`}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${Math.max(0, Math.min(100, value))}%`, backgroundColor: scoreColor(value) }}
      />
    </div>
  );
}

/* ---------- Layout helpers ---------- */

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, hint, tone = "default" }: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "default" | "green" | "amber" | "red" | "blue";
}) {
  const tones: Record<string, string> = {
    default: "bg-navy-50 text-navy-700",
    green: "bg-accent-50 text-accent-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
    blue: "bg-brand-50 text-brand-600",
  };
  return (
    <div className="card p-5">
      <div className="flex items-center gap-3">
        <span className={`h-10 w-10 rounded-xl flex items-center justify-center ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <div className="text-[13px] font-medium text-slate-500">{label}</div>
          <div className="text-xl font-bold text-navy-900 leading-tight">{value}</div>
        </div>
      </div>
      {hint && <div className="mt-3 text-xs text-slate-400">{hint}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, body, ctaLabel, ctaTo, onCta }: {
  icon: LucideIcon;
  title: string;
  body: string;
  ctaLabel?: string;
  ctaTo?: string;
  onCta?: () => void;
}) {
  return (
    <div className="card flex flex-col items-center justify-center px-8 py-14 text-center">
      <span className="h-14 w-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
        <Icon className="h-7 w-7" />
      </span>
      <h3 className="text-lg font-bold text-navy-900">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-500">{body}</p>
      {ctaLabel &&
        (ctaTo ? (
          <Link to={ctaTo} className="btn-brand mt-5">
            {ctaLabel}
          </Link>
        ) : (
          <button onClick={onCta} className="btn-brand mt-5">
            {ctaLabel}
          </button>
        ))}
    </div>
  );
}

/* ---------- Toasts ---------- */

export function ToastStack() {
  const { toasts } = useStore();
  if (toasts.length === 0) return null;
  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-accent-500" />,
    error: <XCircle className="h-4 w-4 text-red-500" />,
    info: <Info className="h-4 w-4 text-brand-500" />,
  };
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 no-print">
      {toasts.map((t) => (
        <div key={t.id} className="flex items-center gap-2.5 rounded-xl bg-navy-900 px-4 py-3 text-sm font-medium text-white shadow-lift">
          {icons[t.tone]}
          {t.text}
        </div>
      ))}
    </div>
  );
}

/* ---------- Plan usage + upgrade prompts ---------- */

export function UsageBar({ used, limit, className = "" }: { used: number; limit: number; className?: string }) {
  const ratio = limit > 0 ? Math.min(1, used / limit) : 1;
  const color = ratio >= 1 ? "bg-red-500" : ratio >= 0.8 ? "bg-amber-500" : "bg-brand-500";
  return (
    <div className={className}>
      <div className="flex items-center justify-between text-xs mb-1.5">
        <span className="font-semibold text-slate-600">
          {used} of {limit} campaign audit{limit === 1 ? "" : "s"} used this month
        </span>
        <span className={`font-bold ${ratio >= 1 ? "text-red-600" : ratio >= 0.8 ? "text-amber-600" : "text-slate-400"}`}>
          {Math.round(ratio * 100)}%
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

export function UpgradePrompt({ message, cta = "Upgrade Plan", tone = "info" }: {
  message: string;
  cta?: string;
  tone?: "info" | "warning" | "blocking";
}) {
  const styles = {
    info: "border-brand-200 bg-brand-50 text-navy-800",
    warning: "border-amber-200 bg-amber-50 text-amber-800",
    blocking: "border-red-200 bg-red-50 text-red-800",
  };
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-sm ${styles[tone]}`}>
      <div className="flex items-start gap-2.5 min-w-0">
        <Lock className="h-4 w-4 mt-0.5 shrink-0 opacity-70" />
        <span className="font-medium">{message}</span>
      </div>
      <Link to="/app/pricing" className="btn-brand !py-2 shrink-0">
        {cta}
      </Link>
    </div>
  );
}

/* ---------- Misc ---------- */

export function WarningBanner({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
      <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-500" />
      <div>{children}</div>
    </div>
  );
}
