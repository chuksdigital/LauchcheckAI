import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "./ui";
import { ToastStack } from "./ui";

/**
 * Shared chrome (nav + footer) for all public marketing pages.
 * Section links scroll on the homepage and navigate-then-scroll from other pages,
 * because HashRouter makes native #anchor links unusable.
 */

export function useSectionNav() {
  const navigate = useNavigate();
  const location = useLocation();
  return (id: string) => {
    if (location.pathname === "/") {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      navigate("/", { state: { scrollTo: id } });
    }
  };
}

export default function PublicLayout() {
  const [mobileNav, setMobileNav] = useState(false);
  const goSection = useSectionNav();
  const { pathname } = useLocation();

  useEffect(() => setMobileNav(false), [pathname]);

  const sectionLink = (id: string, label: string, mobile = false) => (
    <button
      onClick={() => {
        setMobileNav(false);
        goSection(id);
      }}
      className={
        mobile
          ? "block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          : "hover:text-navy-900 transition"
      }
    >
      {label}
    </button>
  );

  return (
    <div className="bg-white text-slate-800 min-h-screen flex flex-col">
      {/* ---------- Nav ---------- */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-4">
          <Link to="/"><Logo /></Link>
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-600">
            {sectionLink("features", "Features")}
            {sectionLink("how", "How It Works")}
            <Link to="/pricing" className="hover:text-navy-900 transition">Pricing</Link>
            <Link to="/resources" className="hover:text-navy-900 transition">Resources</Link>
          </nav>
          <div className="hidden lg:flex items-center gap-2.5">
            <Link to="/login" className="btn-ghost">Login</Link>
            <Link to="/signup" className="btn-brand !px-5">Run a Free Audit</Link>
          </div>
          <button className="lg:hidden text-slate-600" onClick={() => setMobileNav((v) => !v)} aria-label="Toggle menu">
            {mobileNav ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {mobileNav && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-1">
            {sectionLink("features", "Features", true)}
            {sectionLink("how", "How It Works", true)}
            <Link to="/pricing" className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">Pricing</Link>
            <Link to="/resources" className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">Resources</Link>
            <Link to="/login" className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">Login</Link>
            <Link to="/signup" className="btn-brand w-full mt-2">Run a Free Audit</Link>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="bg-navy-950 border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
          <div className="grid gap-10 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Logo dark />
              <p className="mt-4 max-w-sm text-sm text-navy-100/55 leading-relaxed">
                LaunchCheck AI helps campaign teams audit readiness, tracking, UTMs, lead flows, creative assets, and
                reporting structure before launch.
              </p>
              <div className="mt-6">
                <div className="text-xs font-bold text-white/70 mb-2">Get launch QA tips in your inbox</div>
                <div className="flex max-w-sm gap-2">
                  <input
                    className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-brand-500/60"
                    placeholder="you@agency.com"
                    aria-label="Email for newsletter"
                  />
                  <button className="btn bg-brand-500 text-white hover:bg-brand-600 !py-2.5" onClick={(e) => e.preventDefault()}>
                    Subscribe
                  </button>
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-white/40 mb-4">Product</div>
              <ul className="space-y-2.5 text-sm">
                <li><button onClick={() => goSection("features")} className="text-navy-100/60 hover:text-white transition">Features</button></li>
                <li><button onClick={() => goSection("how")} className="text-navy-100/60 hover:text-white transition">How It Works</button></li>
                <li><Link to="/pricing" className="text-navy-100/60 hover:text-white transition">Pricing</Link></li>
                <li><Link to="/demo-report" className="text-navy-100/60 hover:text-white transition">Sample Report</Link></li>
              </ul>
            </div>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-white/40 mb-4">Company</div>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/about" className="text-navy-100/60 hover:text-white transition">About</Link></li>
                <li><Link to="/contact" className="text-navy-100/60 hover:text-white transition">Contact</Link></li>
                <li><Link to="/careers" className="text-navy-100/60 hover:text-white transition">Careers</Link></li>
              </ul>
            </div>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-white/40 mb-4">Resources</div>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/resources" className="text-navy-100/60 hover:text-white transition">Resource Library</Link></li>
                <li><Link to="/resources/launch-qa-checklist" className="text-navy-100/60 hover:text-white transition">Launch QA Checklist</Link></li>
                <li><Link to="/resources/utm-guide" className="text-navy-100/60 hover:text-white transition">UTM Guide</Link></li>
                <li><Link to="/blog" className="text-navy-100/60 hover:text-white transition">Blog</Link></li>
                <li><Link to="/faq" className="text-navy-100/60 hover:text-white transition">FAQ</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6">
            <p className="text-xs text-white/35">© {new Date().getFullYear()} LaunchCheck AI. Launch smarter. Track better. Waste less ad budget.</p>
            <div className="flex gap-6 text-xs font-medium text-white/45">
              <Link to="/privacy" className="hover:text-white transition">Privacy</Link>
              <Link to="/terms" className="hover:text-white transition">Terms</Link>
              <Link to="/security" className="hover:text-white transition">Security</Link>
            </div>
          </div>
        </div>
      </footer>
      <ToastStack />
    </div>
  );
}

/** Simple hero band shared by the public content pages. */
export function PublicHero({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <section className="relative overflow-hidden bg-navy-950">
      <div className="absolute inset-0 opacity-40" style={{ background: "radial-gradient(700px 380px at 70% -20%, rgba(51,130,255,0.35), transparent)" }} />
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 py-16 lg:py-20 text-center">
        <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-400 mb-4">{eyebrow}</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">{title}</h1>
        {sub && <p className="mx-auto mt-5 max-w-2xl text-navy-100/70 leading-relaxed">{sub}</p>}
      </div>
    </section>
  );
}
