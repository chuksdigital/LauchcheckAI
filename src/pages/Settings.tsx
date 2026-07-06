import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { CreditCard, ImagePlus, RotateCcw, UserPlus } from "lucide-react";
import { PageHeader, UsageBar } from "../components/ui";
import { useStore } from "../lib/store";
import type { PlatformId } from "../lib/types";
import { isValidEmail, isValidUrl, PLATFORMS } from "../lib/types";

const ROLES = ["Owner", "Admin", "Marketer", "Viewer"];
const CURRENCIES = ["USD", "EUR", "GBP", "NGN", "GHS", "KES", "ZAR"];

export default function Settings() {
  const { state, plan, cloudEnabled, updateUser, updateSettings, resetDemoData, toast } = useStore();
  const user = state.user!;
  const s = state.settings;
  const nextBillingDate = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const [profile, setProfile] = useState({ name: user.name, email: user.email, company: user.company, role: user.role });
  const [company, setCompany] = useState({
    companyName: s.companyName,
    companyWebsite: s.companyWebsite,
    brandColor: s.brandColor,
    currency: s.currency,
  });
  const [prefs, setPrefs] = useState({
    defaultPlatforms: [...s.defaultPlatforms] as PlatformId[],
    utmNamingStyle: s.utmNamingStyle,
    reportBranding: s.reportBranding,
    defaultCountry: s.defaultCountry,
  });
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Marketer");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const saveProfile = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!profile.name.trim()) errs.name = "Name is required.";
    if (!isValidEmail(profile.email)) errs.email = "Enter a valid email address.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    updateUser({ name: profile.name.trim(), email: profile.email.trim(), company: profile.company.trim(), role: profile.role });
    toast("Profile saved.");
  };

  const saveCompany = (e: FormEvent) => {
    e.preventDefault();
    if (company.companyWebsite.trim() && !isValidUrl(company.companyWebsite)) {
      setErrors((x) => ({ ...x, companyWebsite: "This doesn't look like a valid URL." }));
      return;
    }
    setErrors((x) => ({ ...x, companyWebsite: "" }));
    updateSettings(company);
    toast("Company settings saved.");
  };

  const savePrefs = (e: FormEvent) => {
    e.preventDefault();
    updateSettings(prefs);
    toast("Audit preferences saved.");
  };

  const togglePlatform = (id: PlatformId) =>
    setPrefs((p) => ({
      ...p,
      defaultPlatforms: p.defaultPlatforms.includes(id)
        ? p.defaultPlatforms.filter((x) => x !== id)
        : [...p.defaultPlatforms, id],
    }));

  const sendInvite = (e: FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(inviteEmail)) {
      setErrors((x) => ({ ...x, invite: "Enter a valid email address." }));
      return;
    }
    setErrors((x) => ({ ...x, invite: "" }));
    toast(`Invitation queued for ${inviteEmail} as ${inviteRole}. Team seats ship with the Agency plan.`, "info");
    setInviteEmail("");
  };

  return (
    <div className="max-w-4xl">
      <PageHeader title="Settings" subtitle="Your profile, company defaults, audit preferences, billing, and team." />

      <div className="space-y-6">
        {/* Profile */}
        <form onSubmit={saveProfile} className="card p-6 sm:p-7" noValidate>
          <h2 className="font-bold text-navy-900 mb-5">User profile</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="st-name">Name</label>
              <input id="st-name" className="input" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} />
              {errors.name && <p className="field-error">{errors.name}</p>}
            </div>
            <div>
              <label className="label" htmlFor="st-email">Email</label>
              <input id="st-email" type="email" className="input" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>
            <div>
              <label className="label" htmlFor="st-company">Company</label>
              <input id="st-company" className="input" value={profile.company} onChange={(e) => setProfile((p) => ({ ...p, company: e.target.value }))} />
            </div>
            <div>
              <label className="label" htmlFor="st-role">Role</label>
              <select id="st-role" className="input" value={profile.role} onChange={(e) => setProfile((p) => ({ ...p, role: e.target.value }))}>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-5 flex justify-end"><button type="submit" className="btn-primary">Save profile</button></div>
        </form>

        {/* Company */}
        <form onSubmit={saveCompany} className="card p-6 sm:p-7" noValidate>
          <h2 className="font-bold text-navy-900 mb-5">Company settings</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="co-name">Company name</label>
              <input id="co-name" className="input" value={company.companyName} onChange={(e) => setCompany((c) => ({ ...c, companyName: e.target.value }))} />
            </div>
            <div>
              <label className="label" htmlFor="co-web">Website</label>
              <input id="co-web" className="input" placeholder="https://yourcompany.com" value={company.companyWebsite} onChange={(e) => setCompany((c) => ({ ...c, companyWebsite: e.target.value }))} />
              {errors.companyWebsite && <p className="field-error">{errors.companyWebsite}</p>}
            </div>
            <div>
              <span className="label">Logo</span>
              <button type="button" onClick={() => toast("Logo upload is a placeholder in this demo build.", "info")} className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 px-4 py-6 text-sm font-medium text-slate-500 hover:border-brand-400 hover:text-brand-600 transition">
                <ImagePlus className="h-5 w-5" /> Upload logo (PNG or SVG)
              </button>
            </div>
            <div className="grid gap-4">
              <div>
                <label className="label" htmlFor="co-color">Brand color</label>
                <div className="flex items-center gap-3">
                  <input id="co-color" type="color" className="h-10 w-14 rounded-lg border border-slate-200 cursor-pointer" value={company.brandColor} onChange={(e) => setCompany((c) => ({ ...c, brandColor: e.target.value }))} />
                  <span className="font-mono text-sm text-slate-500">{company.brandColor}</span>
                </div>
              </div>
              <div>
                <label className="label" htmlFor="co-currency">Default currency</label>
                <select id="co-currency" className="input" value={company.currency} onChange={(e) => setCompany((c) => ({ ...c, currency: e.target.value }))}>
                  {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="mt-5 flex justify-end"><button type="submit" className="btn-primary">Save company settings</button></div>
        </form>

        {/* Audit preferences */}
        <form onSubmit={savePrefs} className="card p-6 sm:p-7">
          <h2 className="font-bold text-navy-900 mb-5">Audit preferences</h2>
          <div className="space-y-5">
            <div>
              <span className="label">Default platforms for new audits</span>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((p) => {
                  const on = prefs.defaultPlatforms.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePlatform(p.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        on ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-500 hover:border-slate-300"
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor="pf-naming">Default UTM naming style</label>
                <select id="pf-naming" className="input" value={prefs.utmNamingStyle} onChange={(e) => setPrefs((p) => ({ ...p, utmNamingStyle: e.target.value as typeof p.utmNamingStyle }))}>
                  <option value="lowercase-hyphen">lowercase-with-hyphens</option>
                  <option value="lowercase-underscore">lowercase_with_underscores</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="pf-branding">Default report branding</label>
                <select id="pf-branding" className="input" value={prefs.reportBranding} onChange={(e) => setPrefs((p) => ({ ...p, reportBranding: e.target.value as typeof p.reportBranding }))}>
                  <option value="launchcheck">LaunchCheck AI branding</option>
                  <option value="company">Co-branded with your logo</option>
                  <option value="whitelabel">White-label (Agency plan)</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="pf-country">Default target country</label>
                <input id="pf-country" className="input" value={prefs.defaultCountry} onChange={(e) => setPrefs((p) => ({ ...p, defaultCountry: e.target.value }))} />
              </div>
            </div>
          </div>
          <div className="mt-5 flex justify-end"><button type="submit" className="btn-primary">Save preferences</button></div>
        </form>

        {/* Billing */}
        <div className="card p-6 sm:p-7">
          <h2 className="font-bold text-navy-900 mb-5">Billing</h2>
          <div className="rounded-xl border border-slate-100 bg-slate-50 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center"><CreditCard className="h-5 w-5" /></span>
                <div>
                  <div className="text-sm font-bold text-navy-900">
                    Current plan: {plan.name} — ${plan.price}/month
                  </div>
                  <div className="text-xs text-slate-500">Next billing date: {nextBillingDate} · cancel anytime</div>
                </div>
              </div>
              <Link to="/app/pricing" className="btn-brand">Upgrade plan</Link>
            </div>
            <UsageBar used={state.auditsUsedThisMonth} limit={plan.auditLimit} className="mt-4" />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">{plan.billingSummary}</p>
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-5 py-6 text-center text-sm text-slate-400">
            Billing history will appear here once invoicing is connected.
          </div>
        </div>

        {/* Team */}
        <div className="card p-6 sm:p-7">
          <h2 className="font-bold text-navy-900 mb-2">Team</h2>
          <p className="text-sm text-slate-500 mb-5">
            You haven't invited any team members yet. Bring in the people who own tracking, creative, and reporting so audits get answered by the right experts.
          </p>
          <form onSubmit={sendInvite} className="flex flex-col sm:flex-row gap-3" noValidate>
            <div className="flex-1">
              <input className="input" type="email" placeholder="teammate@company.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
              {errors.invite && <p className="field-error">{errors.invite}</p>}
            </div>
            <select className="input sm:w-40" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
            <button type="submit" className="btn-primary"><UserPlus className="h-4 w-4" /> Invite</button>
          </form>
        </div>

        {/* Sample data */}
        <div className="card p-6 sm:p-7 border-amber-200">
          <h2 className="font-bold text-navy-900 mb-2">Sample data</h2>
          <p className="text-sm text-slate-500 mb-4">
            {cloudEnabled
              ? "Load a set of example projects, audits, UTMs, and reports into your account to explore the app. This replaces any existing data and doesn't count against your monthly audit quota."
              : "Restore the original sample projects, audits, UTMs, and reports. Your account stays logged in."}
          </p>
          <button
            onClick={() => { resetDemoData(); toast(cloudEnabled ? "Loading sample data…" : "Sample data restored."); }}
            className="btn-secondary"
          >
            <RotateCcw className="h-4 w-4" /> {cloudEnabled ? "Load sample data" : "Reset sample data"}
          </button>
        </div>
      </div>
    </div>
  );
}
