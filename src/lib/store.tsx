"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { isoDate, uid } from "./logic";
import { seedProjects } from "./seed";
import type { ApprovalState, Project, TaskStatus } from "./types";

const KEY = "afteryes:v1";

type Actions = {
  addProject: (p: Project) => void;
  sign: (pid: string, name: string) => void;
  resolveApproval: (pid: string, aid: string, state: Exclude<ApprovalState, "pending">, note?: string) => void;
  requestApproval: (pid: string, title: string) => void;
  moveTask: (pid: string, tid: string, status: TaskStatus) => void;
  addTask: (pid: string, title: string, owner: string, due: string) => void;
  pay: (pid: string, iid: string) => void;
  complete: (pid: string) => void;
  postUpdate: (pid: string, text: string) => void;
  reset: () => void;
};

type Store = { ready: boolean; projects: Project[]; get: (id: string) => Project | undefined } & Actions;

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [ready, setReady] = useState(false);

  // Load once on the client. Dates depend on "today", so nothing is rendered from the server.
  useEffect(() => {
    let data: Project[] | null = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) data = JSON.parse(raw);
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load of browser storage
    setProjects(Array.isArray(data) && data.length ? data : seedProjects());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(projects));
    } catch {}
  }, [projects, ready]);

  const edit = useCallback((pid: string, fn: (p: Project) => Project) => {
    setProjects((ps) => ps.map((p) => (p.id === pid ? fn(p) : p)));
  }, []);

  const actions = useMemo<Actions>(
    () => ({
      addProject: (p) => setProjects((ps) => [p, ...ps]),
      sign: (pid, name) => edit(pid, (p) => ({ ...p, signedAt: isoDate(), signedBy: name })),
      resolveApproval: (pid, aid, state, note) =>
        edit(pid, (p) => ({
          ...p,
          approvals: p.approvals.map((a) => (a.id === aid ? { ...a, state, note, resolvedAt: isoDate() } : a)),
        })),
      requestApproval: (pid, title) =>
        edit(pid, (p) => ({
          ...p,
          approvals: [{ id: uid(), title, sentAt: isoDate(), state: "pending" }, ...p.approvals],
        })),
      moveTask: (pid, tid, status) =>
        edit(pid, (p) => ({ ...p, tasks: p.tasks.map((t) => (t.id === tid ? { ...t, status } : t)) })),
      addTask: (pid, title, owner, due) =>
        edit(pid, (p) => ({ ...p, tasks: [...p.tasks, { id: uid(), title, owner, due, status: "todo" }] })),
      pay: (pid, iid) =>
        edit(pid, (p) => ({ ...p, invoices: p.invoices.map((i) => (i.id === iid ? { ...i, paidAt: isoDate() } : i)) })),
      complete: (pid) =>
        edit(pid, (p) => ({
          ...p,
          completedAt: isoDate(),
          tasks: p.tasks.map((t) => ({ ...t, status: "done" as const })),
          approvals: p.approvals.map((a) => (a.state === "pending" ? { ...a, state: "approved" as const, resolvedAt: isoDate() } : a)),
        })),
      postUpdate: (pid, text) =>
        edit(pid, (p) => ({ ...p, updates: [{ id: uid(), date: isoDate(), text }, ...p.updates] })),
      reset: () => setProjects(seedProjects()),
    }),
    [edit],
  );

  const value = useMemo<Store>(
    () => ({ ready, projects, get: (id) => projects.find((p) => p.id === id), ...actions }),
    [ready, projects, actions],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
