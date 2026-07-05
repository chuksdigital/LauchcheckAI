import { useState } from "react";
import { AlertTriangle, CheckCircle2, ExternalLink, Loader2, Radar, Sparkles, XCircle } from "lucide-react";
import { checksFromScan, scanPage, SIGNAL_META } from "../lib/scan";
import type { ScanResult } from "../lib/scan";
import { isValidUrl } from "../lib/types";

/**
 * Live page scanner used in the audit flow. Calls the /api/scan serverless
 * endpoint, shows what was detected on the landing page, and can pre-fill the
 * tracking checklist with the tags it found.
 */
export default function ScanPanel({ url, onApply }: { url: string; onApply: (checkIds: string[]) => void }) {
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [applied, setApplied] = useState(false);

  const canScan = isValidUrl(url);

  const run = async () => {
    setStatus("loading");
    setApplied(false);
    setResult(null);
    const res = await scanPage(url);
    setResult(res);
    setStatus("done");
  };

  const applicable = result?.ok ? checksFromScan(result) : [];

  return (
    <div className="sm:col-span-2 rounded-2xl border border-brand-200 bg-brand-50/50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Radar className="h-4.5 w-4.5" style={{ height: 18, width: 18 }} />
          </span>
          <div>
            <div className="text-sm font-bold text-navy-900">Automated page scan</div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-md">
              We'll fetch your landing page and detect the tracking tags actually installed — then pre-fill the
              checklist with what we find.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={run}
          disabled={!canScan || status === "loading"}
          className="btn-brand !py-2 shrink-0"
          title={canScan ? "Scan the landing page" : "Enter a valid landing page URL first"}
        >
          {status === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Radar className="h-4 w-4" />}
          {status === "loading" ? "Scanning…" : result ? "Re-scan" : "Scan this page"}
        </button>
      </div>

      {!canScan && status === "idle" && (
        <p className="mt-3 text-xs text-slate-400">Enter a valid landing page URL above to enable scanning.</p>
      )}

      {status === "done" && result && !result.ok && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <XCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{result.error || "The scan could not complete."}</span>
        </div>
      )}

      {status === "done" && result?.ok && (
        <div className="mt-4">
          {/* Meta line */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mb-3">
            <a href={result.finalUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-brand-600 hover:underline max-w-full truncate">
              {(result.finalUrl || result.url).replace(/^https?:\/\//, "")} <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
            <span>HTTP {result.statusCode}</span>
            {typeof result.responseTimeMs === "number" && <span>{result.responseTimeMs} ms</span>}
            {result.redirected && <span className="text-amber-600 font-medium">redirected</span>}
          </div>

          {/* Signal grid */}
          <div className="grid gap-1.5 sm:grid-cols-2">
            {SIGNAL_META.map(({ key, label, positive }) => {
              const s = result.signals[key];
              const isWarning = !positive && s.detected; // legacy UA
              const good = positive && s.detected;
              return (
                <div key={key} className="flex items-center gap-2.5 rounded-lg bg-white border border-slate-100 px-3 py-2 text-[13px]">
                  {isWarning ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                  ) : good ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-500" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-slate-300" />
                  )}
                  <span className={good || isWarning ? "text-navy-900 font-medium" : "text-slate-400"}>{label}</span>
                  {s.detail && (good || isWarning) && (
                    <span className="ml-auto truncate font-mono text-[11px] text-slate-400">{s.detail}</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Apply */}
          {applicable.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                {applicable.length} tag{applicable.length > 1 ? "s" : ""} detected can be applied to your tracking checklist.
              </p>
              {applied ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-accent-600">
                  <CheckCircle2 className="h-4 w-4" /> Applied to checklist
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onApply(applicable);
                    setApplied(true);
                  }}
                  className="btn-secondary !py-2"
                >
                  <Sparkles className="h-4 w-4" /> Apply to checklist
                </button>
              )}
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-400">
              No auto-fillable tracking tags were detected. You can still complete the checklist manually in the next step.
            </p>
          )}
          <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">
            Detection is based on the page's public HTML. It confirms a tag is present, not that every event is
            configured correctly — verify conversion events and lead delivery in the tracking step.
          </p>
        </div>
      )}
    </div>
  );
}
