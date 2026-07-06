import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { buildSeedState, DEFAULT_SETTINGS } from "./seed";
import { computeAudit } from "./scoring";
import { getPlan, USAGE_BASELINE } from "./plans";
import type { Plan, PlanId } from "./plans";
import { isCloudEnabled, supabase } from "./supabase";
import * as cloud from "./cloud";
import type { AppState, Audit, AuditInput, Project, Report, Settings, User, UTM } from "./types";
import { uid } from "./types";

const STORAGE_KEY = "launchcheck_state_v4";

interface Toast {
  id: string;
  text: string;
  tone: "success" | "error" | "info";
}

export interface AuthResult {
  error?: string;
  needsConfirmation?: boolean;
}

interface StoreValue {
  state: AppState;
  plan: Plan;
  auditsRemaining: number;
  /** True once the initial auth/session check has completed (always true in demo mode). */
  authReady: boolean;
  /** Whether Supabase is configured (real accounts) vs. demo/localStorage mode. */
  cloudEnabled: boolean;
  /** Whether the current user may see the founder/admin view. */
  isAdmin: boolean;
  toasts: Toast[];
  toast: (text: string, tone?: Toast["tone"]) => void;
  /** Demo-mode instant login (only used when cloud is disabled). */
  login: (email: string, name?: string, planId?: PlanId) => void;
  /** Real auth (cloud mode). */
  signUp: (email: string, password: string, name: string, company: string) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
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

function emptyState(): AppState {
  return {
    user: null,
    settings: { ...DEFAULT_SETTINGS },
    projects: [],
    audits: [],
    utms: [],
    reports: [],
    auditsUsedThisMonth: 0,
  };
}

function loadDemoState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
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

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function StoreProvider({ children }: { children: ReactNode }) {
  const cloudEnabled = isCloudEnabled;
  const [state, setState] = useState<AppState>(() => (cloudEnabled ? emptyState() : loadDemoState()));
  const [authReady, setAuthReady] = useState<boolean>(!cloudEnabled);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<number[]>([]);
  const loadedUserRef = useRef<string | null>(null);

  // Persist to localStorage in demo mode only (cloud data lives in Supabase).
  useEffect(() => {
    if (cloudEnabled) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable — keep working in-memory */
    }
  }, [state, cloudEnabled]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const toast = useCallback((text: string, tone: Toast["tone"] = "success") => {
    const id = uid("toast");
    setToasts((prev) => [...prev, { id, text, tone }]);
    timers.current.push(window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500));
  }, []);

  // ---- Cloud auth session syncing ----
  useEffect(() => {
    if (!cloudEnabled || !supabase) return;
    let active = true;

    const loadForSession = async (session: { user: { id: string; email?: string } } | null) => {
      if (!session?.user) {
        loadedUserRef.current = null;
        if (active) {
          setState(emptyState());
          setAuthReady(true);
        }
        return;
      }
      const userId = session.user.id;
      if (loadedUserRef.current === userId) return; // already loaded this user
      loadedUserRef.current = userId;
      const email = session.user.email ?? "";
      try {
        // The signup trigger creates the profile row; retry briefly in case of lag.
        let profile = await cloud.fetchProfile(userId, email);
        for (let i = 0; i < 6 && !profile; i++) {
          await sleep(400);
          profile = await cloud.fetchProfile(userId, email);
        }
        // New accounts start clean — the empty states guide the first audit.
        const data = await cloud.fetchAll(userId);
        if (!active) return;
        setState({
          user: profile?.user ?? { id: userId, name: email.split("@")[0], email, company: "", role: "Owner", plan: "free" },
          settings: profile?.settings ?? { ...DEFAULT_SETTINGS },
          auditsUsedThisMonth: profile?.auditsUsedThisMonth ?? 0,
          projects: data.projects,
          audits: data.audits,
          utms: data.utms,
          reports: data.reports,
        });
      } catch (e) {
        console.error("Cloud load failed:", e);
        if (active) setState(emptyState());
      } finally {
        if (active) setAuthReady(true);
      }
    };

    supabase.auth.getSession().then(({ data }) => loadForSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => loadForSession(session));
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [cloudEnabled]);

  const value = useMemo<StoreValue>(() => {
    const set = (fn: (s: AppState) => AppState) => setState(fn);
    const plan = getPlan(state.user?.plan ?? "free");
    const auditsRemaining = Math.max(0, plan.auditLimit - state.auditsUsedThisMonth);
    const userId = state.user?.id;

    // Admin/founder view is restricted to an allowlist of emails in cloud mode.
    // In demo mode there is only ever the single local user, so it stays visible.
    const adminEmails = ((import.meta.env.VITE_ADMIN_EMAILS as string | undefined) || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const isAdmin = !cloudEnabled || (!!state.user && adminEmails.includes(state.user.email.toLowerCase()));

    // Fire-and-forget cloud write with a friendly error toast.
    const persist = (thunk: () => Promise<void>) => {
      if (!cloudEnabled) return;
      thunk().catch((e) => {
        console.error("Cloud save failed:", e);
        toast("Couldn't sync that change to the cloud — check your connection.", "error");
      });
    };

    return {
      state,
      plan,
      auditsRemaining,
      authReady,
      cloudEnabled,
      isAdmin,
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

      signUp: async (email, password, name, company) => {
        if (!supabase) return { error: "Cloud is not configured." };
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { name: name.trim(), company: company.trim() } },
        });
        if (error) return { error: error.message };
        if (!data.session) return { needsConfirmation: true }; // email confirmation is on
        return {}; // onAuthStateChange will load the (empty) workspace
      },

      signIn: async (email, password) => {
        if (!supabase) return { error: "Cloud is not configured." };
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) return { error: error.message };
        return {};
      },

      requestPasswordReset: async (email) => {
        if (!supabase) return { error: "Cloud is not configured." };
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}${window.location.pathname}#/reset-password`,
        });
        if (error) return { error: error.message };
        return {};
      },

      updatePassword: async (password) => {
        if (!supabase) return { error: "Cloud is not configured." };
        const { error } = await supabase.auth.updateUser({ password });
        if (error) return { error: error.message };
        return {};
      },

      logout: () => {
        if (cloudEnabled && supabase) {
          loadedUserRef.current = null;
          supabase.auth.signOut().catch(() => {});
          setState(emptyState());
        } else {
          set((s) => ({ ...s, user: null }));
        }
      },

      setPlan: (planId) => {
        if (cloudEnabled) {
          set((s) => (s.user ? { ...s, user: { ...s.user, plan: planId } } : s));
          if (userId) persist(() => cloud.updateProfile(userId, { plan: planId }));
        } else {
          set((s) =>
            s.user ? { ...s, user: { ...s.user, plan: planId }, auditsUsedThisMonth: USAGE_BASELINE[planId] } : s
          );
        }
      },

      updateUser: (patch) => {
        set((s) => (s.user ? { ...s, user: { ...s.user, ...patch } } : s));
        if (userId) {
          const p: Partial<Pick<User, "name" | "company" | "role" | "plan">> = {};
          if (patch.name !== undefined) p.name = patch.name;
          if (patch.company !== undefined) p.company = patch.company;
          if (patch.role !== undefined) p.role = patch.role;
          if (patch.plan !== undefined) p.plan = patch.plan;
          if (Object.keys(p).length) persist(() => cloud.updateProfile(userId, p));
        }
      },

      updateSettings: (patch) => {
        const next = { ...state.settings, ...patch };
        set((s) => ({ ...s, settings: next }));
        if (userId) persist(() => cloud.updateSettingsCloud(userId, next));
      },

      addProject: (p) => {
        const project: Project = { ...p, id: uid("prj"), createdAt: new Date().toISOString() };
        set((s) => ({ ...s, projects: [project, ...s.projects] }));
        if (userId) persist(() => cloud.insertProject(project, userId));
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
        const nextUsage = state.auditsUsedThisMonth + 1;
        set((s) => ({
          ...s,
          audits: [audit, ...s.audits],
          reports: [report, ...s.reports],
          auditsUsedThisMonth: s.auditsUsedThisMonth + 1,
        }));
        if (userId) {
          const uid_ = userId;
          persist(async () => {
            await cloud.insertAudit(audit, uid_);
            await cloud.insertReport(report, uid_);
            await cloud.setUsage(uid_, nextUsage);
          });
        }
        return audit;
      },

      rerunAudit: (id) => {
        const target = state.audits.find((a) => a.id === id);
        if (!target) return;
        const updated: Audit = { ...target, ...computeAudit(target), updatedAt: new Date().toISOString() };
        set((s) => ({ ...s, audits: s.audits.map((a) => (a.id === id ? updated : a)) }));
        if (userId) persist(() => cloud.updateAudit(updated, userId));
      },

      deleteAudit: (id) => {
        set((s) => ({
          ...s,
          audits: s.audits.filter((a) => a.id !== id),
          reports: s.reports.filter((r) => r.auditId !== id),
        }));
        if (userId) persist(() => cloud.deleteAuditCloud(id));
      },

      addUtm: (u) => {
        const utm: UTM = { ...u, id: uid("utm"), createdAt: new Date().toISOString() };
        set((s) => ({ ...s, utms: [utm, ...s.utms] }));
        if (userId) persist(() => cloud.insertUtm(utm, userId));
        return utm;
      },

      deleteUtm: (id) => {
        set((s) => ({ ...s, utms: s.utms.filter((u) => u.id !== id) }));
        if (userId) persist(() => cloud.deleteUtmCloud(id));
      },

      resetDemoData: () => {
        if (cloudEnabled && userId) {
          const uid_ = userId;
          cloud
            .resetCloud(uid_)
            .then((data) =>
              setState((s) => ({
                ...s,
                projects: data.projects,
                audits: data.audits,
                utms: data.utms,
                reports: data.reports,
                auditsUsedThisMonth: data.auditsUsedThisMonth,
              }))
            )
            .catch((e) => {
              console.error(e);
              toast("Couldn't reset sample data in the cloud.", "error");
            });
        } else {
          const seed = buildSeedState();
          set((s) => ({ ...seed, user: s.user }));
        }
      },
    };
  }, [state, toasts, toast, authReady, cloudEnabled]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
