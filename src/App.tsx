import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import AppLayout from "./components/AppLayout";
import PublicLayout from "./components/PublicLayout";
import { useStore } from "./lib/store";
import Landing from "./pages/Landing";
import { About, Careers, Contact } from "./pages/public/CompanyPages";
import { Blog, BlogPostPage, LaunchChecklist, UtmGuide } from "./pages/public/ResourcePages";
import { ReportingGuide, ResourcesIndex, ScoreGuide, TrackingGuide } from "./pages/public/GuidePages";
import FaqPage from "./pages/public/FaqPage";
import { Privacy, Security, Terms } from "./pages/public/LegalPages";
import { ForgotPassword, Login, ResetPassword, Signup } from "./pages/auth/AuthPages";
import Dashboard from "./pages/Dashboard";
import NewAudit from "./pages/NewAudit";
import AuditResult from "./pages/AuditResult";
import UTMBuilder from "./pages/UTMBuilder";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import Reports from "./pages/Reports";
import ReportView from "./pages/ReportView";
import PricingPage from "./pages/PricingPage";
import Settings from "./pages/Settings";
import Admin from "./pages/Admin";

function RequireAdmin({ children }: { children: ReactNode }) {
  const { isAdmin } = useStore();
  if (!isAdmin) return <Navigate to="/app" replace />;
  return <>{children}</>;
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { state, authReady } = useStore();
  // In cloud mode, wait for the session check before deciding — avoids a
  // flash-redirect to /login on refresh while the session is still loading.
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
          <span className="text-sm font-medium">Loading your workspace…</span>
        </div>
      </div>
    );
  }
  if (!state.user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/pricing" element={<PricingPage publicView />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/resources" element={<ResourcesIndex />} />
          <Route path="/resources/launch-qa-checklist" element={<LaunchChecklist />} />
          <Route path="/resources/utm-guide" element={<UtmGuide />} />
          <Route path="/resources/tracking-setup-guide" element={<TrackingGuide />} />
          <Route path="/resources/readiness-score-guide" element={<ScoreGuide />} />
          <Route path="/resources/reporting-readiness-guide" element={<ReportingGuide />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/security" element={<Security />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/demo-report" element={<ReportView demo />} />

        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="new-audit" element={<NewAudit />} />
          <Route path="audits/:id" element={<AuditResult />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:id" element={<ProjectDetail />} />
          <Route path="utm-builder" element={<UTMBuilder />} />
          <Route path="reports" element={<Reports />} />
          <Route path="reports/:id" element={<ReportView />} />
          <Route path="pricing" element={<PricingPage />} />
          <Route path="settings" element={<Settings />} />
          <Route path="admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
