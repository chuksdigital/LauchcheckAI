import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  PlusCircle,
  FolderKanban,
  Link2,
  FileText,
  CreditCard,
  Settings as SettingsIcon,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Sparkles,
} from "lucide-react";
import { Logo, ToastStack } from "./ui";
import { useStore } from "../lib/store";

const NAV = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/app/new-audit", label: "New Audit", icon: PlusCircle },
  { to: "/app/projects", label: "Projects", icon: FolderKanban },
  { to: "/app/utm-builder", label: "UTM Builder", icon: Link2 },
  { to: "/app/reports", label: "Reports", icon: FileText },
  { to: "/app/pricing", label: "Pricing", icon: CreditCard },
  { to: "/app/settings", label: "Settings", icon: SettingsIcon },
  { to: "/app/admin", label: "Admin", icon: ShieldCheck },
];

const PLAN_LABELS: Record<string, string> = { free: "Free", basic: "Basic", pro: "Pro", agency: "Agency" };

export default function AppLayout() {
  const { state, logout, isAdmin } = useStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = state.user;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navItems = NAV.filter((item) => item.to !== "/app/admin" || isAdmin);

  const nav = (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {navItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              isActive ? "bg-white/10 text-white" : "text-navy-100/70 hover:bg-white/5 hover:text-white"
            }`
          }
        >
          <Icon className="h-[18px] w-[18px] shrink-0" />
          {label}
        </NavLink>
      ))}
    </nav>
  );

  const upgradeCard = (
    <div className="mx-3 mb-4 rounded-xl bg-gradient-to-br from-brand-600 to-navy-700 p-4 text-white">
      <div className="flex items-center gap-2 text-sm font-bold">
        <Sparkles className="h-4 w-4" /> Upgrade to Agency
      </div>
      <p className="mt-1 text-xs text-white/75 leading-relaxed">
        Client workspaces, white-label reports, and 100 audits a month.
      </p>
      <button
        onClick={() => {
          setMobileOpen(false);
          navigate("/app/pricing");
        }}
        className="mt-3 w-full rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-navy-900 hover:bg-brand-50 transition"
      >
        View Plans
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="no-print hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-navy-900">
        <div className="px-5 py-5 border-b border-white/10">
          <Logo dark />
        </div>
        {nav}
        {upgradeCard}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 flex flex-col bg-navy-900">
            <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
              <Logo dark />
              <button onClick={() => setMobileOpen(false)} className="text-white/70 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav}
            {upgradeCard}
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="lg:pl-64 flex min-h-screen flex-col">
        <header className="no-print sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/90 backdrop-blur px-4 sm:px-6 py-3">
          <div className="flex items-center gap-3">
            <button className="lg:hidden text-slate-600" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden sm:inline text-sm text-slate-500">
              {state.settings.companyName}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <span className="hidden md:inline-flex rounded-full bg-brand-50 border border-brand-200 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                {PLAN_LABELS[user.plan]} plan
              </span>
            )}
            <div className="flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-full bg-navy-900 text-white flex items-center justify-center text-sm font-bold">
                {(user?.name || "U").slice(0, 1).toUpperCase()}
              </span>
              <div className="hidden sm:block leading-tight">
                <div className="text-sm font-semibold text-navy-900">{user?.name}</div>
                <div className="text-xs text-slate-400">{user?.email}</div>
              </div>
            </div>
            <button onClick={handleLogout} className="btn-ghost !px-2.5" title="Log out" aria-label="Log out">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
      <ToastStack />
    </div>
  );
}
