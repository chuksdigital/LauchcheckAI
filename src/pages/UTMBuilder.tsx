import { useMemo, useState } from "react";
import { AlertTriangle, Check, Copy, Link2, Save, Trash2, Wand2 } from "lucide-react";
import { EmptyState, PageHeader, UpgradePrompt, WarningBanner } from "../components/ui";
import { useStore } from "../lib/store";
import { buildUtmUrl, suggestCampaignName, UTM_PRESETS, validateUtm } from "../lib/utm";
import type { UtmFields } from "../lib/utm";
import { formatDate } from "../lib/types";

const EMPTY: UtmFields = { websiteUrl: "", source: "", medium: "", campaign: "", term: "", content: "" };

export default function UTMBuilder() {
  const { state, plan, addUtm, deleteUtm, toast } = useStore();
  const [fields, setFields] = useState<UtmFields>(EMPTY);
  const [projectId, setProjectId] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [autoFormat, setAutoFormat] = useState(true);

  const warnings = useMemo(() => validateUtm(fields), [fields]);
  const errors = warnings.filter((w) => w.level === "error");
  const softWarnings = warnings.filter((w) => w.level === "warning");
  const finalUrl = errors.length === 0 ? buildUtmUrl(fields) : "";
  const spaceChar = state.settings.utmNamingStyle === "lowercase-underscore" ? "_" : "-";

  const set = (k: keyof UtmFields, v: string) => {
    // Auto-formatting keeps UTM values lowercase and space-free as you type (URL itself is left alone).
    const clean = autoFormat && k !== "websiteUrl" ? v.toLowerCase().replace(/\s+/g, spaceChar) : v;
    setFields((f) => ({ ...f, [k]: clean }));
  };

  const applyPreset = (id: string) => {
    const preset = UTM_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setFields((f) => ({ ...f, source: preset.source, medium: preset.medium }));
  };

  const suggestName = () => {
    const project = state.projects.find((p) => p.id === projectId);
    set("campaign", suggestCampaignName(project?.clientName || project?.projectName || fields.campaign || "campaign"));
  };

  const copy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
      toast("Copied to clipboard.");
    } catch {
      toast("Could not access the clipboard — copy manually.", "error");
    }
  };

  const save = () => {
    setTouched(true);
    if (!plan.flags.savedUtms) {
      toast("Saved UTM links are available on Basic, Pro, and Agency plans.", "error");
      return;
    }
    if (errors.length > 0 || !finalUrl) {
      toast("Fix the errors before saving this UTM.", "error");
      return;
    }
    addUtm({
      projectId: projectId || null,
      websiteUrl: fields.websiteUrl.trim(),
      source: fields.source.trim(),
      medium: fields.medium.trim(),
      campaign: fields.campaign.trim(),
      term: fields.term.trim(),
      content: fields.content.trim(),
      finalUrl,
    });
    toast("UTM link saved.");
  };

  const utms = state.utms;

  return (
    <div>
      <PageHeader
        title="UTM Builder"
        subtitle="Generate clean, consistent campaign links. Consistent UTMs are what make attribution reports trustworthy."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Builder */}
        <div className="lg:col-span-3 card p-6 sm:p-7">
          <div className="mb-5">
            <span className="label">Platform presets</span>
            <div className="flex flex-wrap gap-2">
              {UTM_PRESETS.map((p) => {
                const active = fields.source === p.source && fields.medium === p.medium;
                return (
                  <button
                    key={p.id}
                    onClick={() => applyPreset(p.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="utm-url">Website URL *</label>
              <input id="utm-url" className="input" placeholder="https://yoursite.com/offer" value={fields.websiteUrl} onChange={(e) => set("websiteUrl", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="utm-source">Campaign source *</label>
              <input id="utm-source" className="input" placeholder="facebook" value={fields.source} onChange={(e) => set("source", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="utm-medium">Campaign medium *</label>
              <input id="utm-medium" className="input" placeholder="paid_social" value={fields.medium} onChange={(e) => set("medium", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className="label" htmlFor="utm-campaign">Campaign name *</label>
                <button onClick={suggestName} className="mb-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700">
                  <Wand2 className="h-3.5 w-3.5" /> Suggest name
                </button>
              </div>
              <input id="utm-campaign" className="input" placeholder="client-offer-202607" value={fields.campaign} onChange={(e) => set("campaign", e.target.value)} />
              <p className="mt-1.5 text-xs text-slate-400">
                Recommended pattern: <code className="font-mono">client-objective-yyyymm</code> — lowercase, hyphens, no spaces.
              </p>
            </div>
            <div>
              <label className="label" htmlFor="utm-term">Campaign term</label>
              <input id="utm-term" className="input" placeholder="keyword (optional)" value={fields.term} onChange={(e) => set("term", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="utm-content">Campaign content</label>
              <input id="utm-content" className="input" placeholder="ad-variant (optional)" value={fields.content} onChange={(e) => set("content", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="utm-project">Save to project</label>
              <select id="utm-project" className="input" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                <option value="">— No project —</option>
                {state.projects.map((p) => <option key={p.id} value={p.id}>{p.projectName}</option>)}
              </select>
            </div>
            <label className="sm:col-span-2 flex items-center gap-2.5 text-sm text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={autoFormat}
                onChange={(e) => setAutoFormat(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Auto-format values — lowercase everything and replace spaces with "{spaceChar}"
            </label>
          </div>

          {!plan.flags.savedUtms && (
            <div className="mt-5">
              <UpgradePrompt
                message="Saved UTM links are available on Basic, Pro, and Agency plans."
                cta="Upgrade to Basic"
              />
            </div>
          )}

          {/* Warnings */}
          {(softWarnings.length > 0 || (touched && errors.length > 0)) && (
            <div className="mt-5 space-y-2">
              {touched && errors.map((e) => (
                <div key={e.text} className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  <AlertTriangle className="h-3.5 w-3.5 mt-px shrink-0" /> {e.text}
                </div>
              ))}
              {softWarnings.map((w) => (
                <div key={w.text} className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-700">
                  <AlertTriangle className="h-3.5 w-3.5 mt-px shrink-0" /> {w.text}
                </div>
              ))}
            </div>
          )}

          {/* Output */}
          <div className="mt-6 rounded-xl bg-navy-900 p-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-white/40 mb-2">Final tagged URL</div>
            <p className="font-mono text-[13px] leading-relaxed text-brand-200 break-all min-h-[20px]">
              {finalUrl || <span className="text-white/30">Fill in the required fields to generate your link…</span>}
            </p>
            <div className="mt-4 flex gap-2">
              <button onClick={() => finalUrl && copy(finalUrl, "current")} disabled={!finalUrl} className="btn bg-white text-navy-900 hover:bg-brand-50 !py-2">
                {copiedId === "current" ? <Check className="h-4 w-4 text-accent-600" /> : <Copy className="h-4 w-4" />} Copy URL
              </button>
              <button onClick={save} className="btn bg-brand-500 text-white hover:bg-brand-600 !py-2">
                <Save className="h-4 w-4" /> Save UTM
              </button>
            </div>
          </div>
        </div>

        {/* Guidance */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-6">
            <h3 className="font-bold text-navy-900 mb-3">UTM naming rules that keep reports clean</h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              {[
                "Always lowercase — GA4 treats \"Facebook\" and \"facebook\" as different sources.",
                "No spaces — use hyphens or underscores, and pick one convention for the whole team.",
                "utm_campaign should match the campaign name in the ad platform, character for character.",
                "Use utm_content to separate ad variants so you can compare creative performance.",
                "Never tag internal links on your own site — it overwrites the original session source.",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 mt-0.5 shrink-0 text-accent-500" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <WarningBanner>
            UTMs are case-sensitive and permanent once clicked. A typo made today pollutes your reports forever — build links here, not by hand.
          </WarningBanner>
        </div>
      </div>

      {/* Saved UTMs */}
      <div className="mt-8">
        <h2 className="text-lg font-bold text-navy-900 mb-4">Saved UTM links ({utms.length})</h2>
        {utms.length === 0 ? (
          <EmptyState
            icon={Link2}
            title="No saved UTMs yet"
            body="Saved UTM links help you keep campaign URLs organized and consistent across platforms — one naming convention, every channel, no typos."
            ctaLabel="Create UTM Link"
            onCta={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400 border-b border-slate-100">
                    <th className="px-5 py-3">Campaign</th>
                    <th className="px-4 py-3">Source</th>
                    <th className="px-4 py-3">Medium</th>
                    <th className="px-4 py-3">URL</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {utms.map((u) => (
                    <tr key={u.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                      <td className="px-5 py-3 font-semibold text-navy-900">{u.campaign}</td>
                      <td className="px-4 py-3 text-slate-500">{u.source}</td>
                      <td className="px-4 py-3 text-slate-500">{u.medium}</td>
                      <td className="px-4 py-3 max-w-[280px]">
                        <span className="block truncate font-mono text-xs text-slate-500" title={u.finalUrl}>{u.finalUrl}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{formatDate(u.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => copy(u.finalUrl, u.id)} className="btn-ghost !p-2" title="Copy URL">
                            {copiedId === u.id ? <Check className="h-4 w-4 text-accent-600" /> : <Copy className="h-4 w-4" />}
                          </button>
                          <button onClick={() => { deleteUtm(u.id); toast("UTM deleted.", "info"); }} className="btn-ghost !p-2 hover:!bg-red-50 hover:!text-red-600" title="Delete">
                            <Trash2 className="h-4 w-4" />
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
    </div>
  );
}
