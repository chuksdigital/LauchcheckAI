import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, Chrome, Github, Loader2 } from "lucide-react";
import { Logo } from "../../components/ui";
import { useStore } from "../../lib/store";
import { isValidEmail } from "../../lib/types";

function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* Brand panel */}
      <div className="hidden lg:flex flex-col justify-between bg-navy-900 p-10 relative overflow-hidden">
        <div className="absolute inset-0 opacity-25" style={{ background: "radial-gradient(600px 400px at 20% 20%, rgba(51,130,255,0.5), transparent), radial-gradient(500px 350px at 85% 85%, rgba(16,185,129,0.4), transparent)" }} />
        <div className="relative"><Link to="/"><Logo dark /></Link></div>
        <div className="relative max-w-md">
          <h2 className="text-3xl font-extrabold text-white leading-tight">Every broken campaign looked fine until launch day.</h2>
          <p className="mt-4 text-navy-100/70 leading-relaxed">
            LaunchCheck AI verifies the landing page, tracking, UTMs, and lead flow before your budget is on the line.
          </p>
          <ul className="mt-6 space-y-3">
            {["Weighted readiness score out of 100", "Platform-specific tracking checklists", "Client-ready audit reports in one click"].map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-sm text-navy-100/85">
                <CheckCircle2 className="h-4 w-4 text-accent-400" /> {f}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-navy-100/40">Launch smarter. Track better. Waste less ad budget.</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-4 sm:px-8 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8"><Link to="/"><Logo /></Link></div>
          <h1 className="text-2xl font-bold text-navy-900">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-sm text-slate-500">{footer}</div>
        </div>
      </div>
    </div>
  );
}

function SocialButtons() {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" className="btn-secondary" title="Social login is a visual placeholder in this demo">
          <Chrome className="h-4 w-4" /> Google
        </button>
        <button type="button" className="btn-secondary" title="Social login is a visual placeholder in this demo">
          <Github className="h-4 w-4" /> GitHub
        </button>
      </div>
      <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" /> or continue with email <span className="h-px flex-1 bg-slate-200" />
      </div>
    </>
  );
}

export function Signup() {
  const { login, signUp, cloudEnabled, toast } = useStore();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Please enter your full name.";
    if (!isValidEmail(email)) errs.email = "Please enter a valid email address.";
    if (password.length < 8) errs.password = "Password must be at least 8 characters.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    if (!cloudEnabled) {
      login(email.trim(), name.trim(), "free");
      toast(`Welcome to LaunchCheck AI, ${name.split(" ")[0]}! You're on the Free plan — your first audit is on us.`);
      navigate("/app");
      return;
    }

    setBusy(true);
    const res = await signUp(email, password, name, company);
    setBusy(false);
    if (res.error) {
      setErrors({ email: res.error });
      return;
    }
    if (res.needsConfirmation) {
      setConfirmSent(true);
      return;
    }
    toast(`Welcome to LaunchCheck AI, ${name.split(" ")[0]}! Setting up your workspace…`);
    navigate("/app");
  };

  if (confirmSent) {
    return (
      <AuthShell
        title="Confirm your email"
        subtitle="One quick step before you're in."
        footer={<>Already confirmed? <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">Log in</Link></>}
      >
        <div className="rounded-xl border border-accent-200 bg-accent-50 p-5 text-sm text-accent-800">
          <p className="font-semibold">Check your inbox</p>
          <p className="mt-1">We sent a confirmation link to <span className="font-medium">{email}</span>. Click it, then log in to reach your workspace.</p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start auditing campaigns in under two minutes. No credit card required."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">Log in</Link></>}
    >
      <SocialButtons />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="su-name">Full name</label>
          <input id="su-name" className="input" placeholder="Ada Obi" value={name} onChange={(e) => setName(e.target.value)} />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label className="label" htmlFor="su-company">Company <span className="font-normal text-slate-400">(optional)</span></label>
          <input id="su-company" className="input" placeholder="Your agency or business" value={company} onChange={(e) => setCompany(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="su-email">Work email</label>
          <input id="su-email" type="email" className="input" placeholder="you@agency.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
        <div>
          <label className="label" htmlFor="su-pass">Password</label>
          <input id="su-pass" type="password" className="input" placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>
        <button type="submit" disabled={busy} className="btn-brand w-full !py-3">
          {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating account…</> : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}

export function Login() {
  const { login, signIn, cloudEnabled, toast } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!isValidEmail(email)) errs.email = "Please enter a valid email address.";
    if (!password) errs.password = "Please enter your password.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    if (!cloudEnabled) {
      login(email.trim());
      toast("Welcome back!");
      navigate("/app");
      return;
    }

    setBusy(true);
    const res = await signIn(email, password);
    setBusy(false);
    if (res.error) {
      setErrors({ password: res.error });
      return;
    }
    toast("Welcome back!");
    navigate("/app");
  };

  const demoLogin = () => {
    login("demo@launchcheck.ai", "Demo User");
    toast("Logged in with the demo workspace.");
    navigate("/app");
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to your LaunchCheck AI workspace."
      footer={<>New to LaunchCheck? <Link to="/signup" className="font-semibold text-brand-600 hover:text-brand-700">Create an account</Link></>}
    >
      <SocialButtons />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="li-email">Email</label>
          <input id="li-email" type="email" className="input" placeholder="you@agency.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label" htmlFor="li-pass">Password</label>
            <Link to="/forgot-password" className="text-xs font-semibold text-brand-600 hover:text-brand-700 mb-1.5">Forgot password?</Link>
          </div>
          <input id="li-pass" type="password" className="input" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>
        <button type="submit" disabled={busy} className="btn-brand w-full !py-3">
          {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Logging in…</> : "Log in"}
        </button>
        {!cloudEnabled && (
          <button type="button" onClick={demoLogin} className="btn-secondary w-full !py-3">
            Explore the demo workspace
          </button>
        )}
      </form>
    </AuthShell>
  );
}

export function ForgotPassword() {
  const { requestPasswordReset, cloudEnabled } = useStore();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    if (cloudEnabled) {
      setBusy(true);
      const res = await requestPasswordReset(email);
      setBusy(false);
      if (res.error) {
        setError(res.error);
        return;
      }
    }
    setSent(true);
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email and we'll send you a secure reset link."
      footer={<>Remembered it after all? <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">Back to login</Link></>}
    >
      {sent ? (
        <div className="rounded-xl border border-accent-200 bg-accent-50 p-5 text-sm text-accent-800">
          <p className="font-semibold">Check your inbox</p>
          <p className="mt-1">If an account exists for <span className="font-medium">{email}</span>, a reset link is on its way. Open it to choose a new password.</p>
          {!cloudEnabled && <Link to="/reset-password" className="btn-brand mt-4">Simulate reset link</Link>}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <label className="label" htmlFor="fp-email">Email</label>
            <input id="fp-email" type="email" className="input" placeholder="you@agency.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            {error && <p className="field-error">{error}</p>}
          </div>
          <button type="submit" disabled={busy} className="btn-brand w-full !py-3">
            {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : "Send reset link"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}

export function ResetPassword() {
  const navigate = useNavigate();
  const { toast, updatePassword, cloudEnabled } = useStore();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (password.length < 8) errs.password = "Password must be at least 8 characters.";
    if (confirm !== password) errs.confirm = "Passwords do not match.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (cloudEnabled) {
      setBusy(true);
      const res = await updatePassword(password);
      setBusy(false);
      if (res.error) {
        setErrors({ password: res.error });
        return;
      }
    }
    toast("Password updated. You can now log in.");
    navigate("/login");
  };

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Make it strong — this account guards your clients' campaign data."
      footer={<Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">Back to login</Link>}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="rp-pass">New password</label>
          <input id="rp-pass" type="password" className="input" placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>
        <div>
          <label className="label" htmlFor="rp-confirm">Confirm password</label>
          <input id="rp-confirm" type="password" className="input" placeholder="Repeat the password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          {errors.confirm && <p className="field-error">{errors.confirm}</p>}
        </div>
        <button type="submit" disabled={busy} className="btn-brand w-full !py-3">
          {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Updating…</> : "Update password"}
        </button>
      </form>
    </AuthShell>
  );
}
