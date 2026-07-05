import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { buildSeedState } from "./seed";
import { computeAudit } from "./scoring";
import { getPlan, USAGE_BASELINE } from "./plans";
import type { Plan, PlanId } from "./plans";
import type { AppState, Audit, AuditInput, Project, Report, Settings, User, UTM } from "./types";
import { uid } from "./types";

const STORAGE_KEY = "launchcheck_state_v4";

interface Toast {
  id: string;
  text: string;
  tone: "success" | "error" | "info";
}

interface StoreValue {
  state: AppState;
  /** Resolved plan definition for the current user (Free when logged out). */
  plan: Plan;
  /** Audits remaining this month on the current plan. */
  auditsRemaining: number;
  toasts: Toast[];
  toast: (text: string, tone?: Toast["tone"]) => void;
  login: (email: string, name?: string, planId?: PlanId) => void;
  logout: () => void;
  setPlan: (planId: PlanId) => void;
  updateUser: (patch: Partial<User>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  addProject: (p: Omit<Project, "id" | "createdAt">) => Project;
  createAudit: (input: AuditInput) => Audit;
  rerunAudit: (id: string) => void;
  deleteAudit: (id: string) => void;
  addUtm: (u: Omit<UTM, "id" | "createdAt">) => UTM;
  deleteUtm: (id: string) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      // Minimal shape guard — fall back to seed if the stored blob is unusable.
      if (
        parsed &&
        Array.isArray(parsed.projects) &&
        Array.isArray(parsed.audits) &&
        parsed.settings &&
        typeof parsed.auditsUsedThisMonth === "number"
      ) {
        return parsed;
      }
    }
  } catch {
    // corrupted storage — reseed
  }
  return buildSeedState();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage full/unavailable — app keeps working in-memory
    }
  }, [state]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const toast = useCallback((text: string, tone: Toast["tone"] = "success") => {
    const id = uid("toast");
    setToasts((prev) => [...prev, { id, text, tone }]);
    timers.current.push(
      window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500)
    );
  }, []);

  const value = useMemo<StoreValue>(() => {
    const set = (fn: (s: AppState) => AppState) => setState(fn);
    const plan = getPlan(state.user?.plan ?? "free");
    const auditsRemaining = Math.max(0, plan.auditLimit - state.auditsUsedThisMonth);

    return {
      state,
      plan,
      auditsRemaining,
      toasts,
      toast,
      login: (email, name, planId = "pro") =>
        set((s) => ({
          ...s,
          user: {
            id: uid("usr"),
            name: name || email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
            email,
            company: s.settings.companyName,
            role: "Owner",
            plan: planId,
          },
          auditsUsedThisMonth: planId === "free" ? 0 : USAGE_BASELINE[planId],
        })),
      logout: () => set((s) => ({ ...s, user: null })),
      setPlan: (planId) =>
        set((s) =>
          s.user
            ? { ...s, user: { ...s.user, plan: planId }, auditsUsedThisMonth: USAGE_BASELINE[planId] }
            : s
        ),
      updateUser: (patch) => set((s) => (s.user ? { ...s, user: { ...s.user, ...patch } } : s)),
      updateSettings: (patch) => set((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
      addProject: (p) => {
        const project: Project = { ...p, id: uid("prj"), createdAt: new Date().toISOString() };
        set((s) => ({ ...s, projects: [project, ...s.projects] }));
        return project;
      },
      createAudit: (input) => {
        const now = new Date().toISOString();
        const audit: Audit = { id: uid("aud"), createdAt: now, updatedAt: now, ...input, ...computeAudit(input) };
        const report: Report = {
          id: uid("rep"),
          auditId: audit.id,
          title: `${audit.basics.campaignName} — Readiness Report`,
          createdAt: now,
        };
        set((s) => ({
          ...s,
          audits: [audit, ...s.audits],
          reports: [report, ...s.reports],
          auditsUsedThisMonth: s.auditsUsedThisMonth + 1,
        }));
        return audit;
      },
      rerunAudit: (id) =>
        set((s) => ({
          ...s,
          audits: s.audits.map((a) =>
            a.id === id ? { ...a, ...computeAudit(a), updatedAt: new Date().toISOString() } : a
          ),
        })),
      deleteAudit: (id) =>
        set((s) => ({
          ...s,
          audits: s.audits.filter((a) => a.id !== id),
          reports: s.reports.filter((r) => r.auditId !== id),
        })),
      addUtm: (u) => {
        const utm: UTM = { ...u, id: uid("utm"), createdAt: new Date().toISOString() };
        set((s) => ({ ...s, utms: [utm, ...s.utms] }));
        return utm;
      },
      deleteUtm: (id) => set((s) => ({ ...s, utms: s.utms.filter((u) => u.id !== id) })),
      resetDemoData: () => {
        const seed = buildSeedState();
        set((s) => ({ ...seed, user: s.user }));
      },
    };
  }, [state, toasts, toast]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
