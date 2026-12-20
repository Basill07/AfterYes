"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { addDays, firstName, handoverOf, invNo, isoDate, now, quoteTotal, uid } from "./logic";
import { seedData } from "./seed";
import type { Step } from "./logic";
import type { Client, ClientRequest, Confirm, Contract, Data, Handover, Message, Project, Quote, Signature, TaskStatus, Testimonial, Update } from "./types";

const KEY = "afteryes:v4";

type NewMessage = { clientId: string; projectId?: string; from: Message["from"]; author: string; text?: string; images?: string[]; confirm?: string };

type Actions = {
  addClient: (c: Client) => void;
  addProject: (p: Project) => void;
  updateContract: (pid: string, c: Partial<Contract>) => void;
  sendContract: (pid: string, author: string) => void;
  signContract: (pid: string, s: Signature) => void;
  signIn: (cid: string, profile: { contact: string; phone?: string; password: string }) => void;
  moveTask: (pid: string, tid: string, status: TaskStatus) => void;
  setSteps: (pid: string, steps: Step[]) => void;
  pay: (pid: string, iid: string) => void;
  complete: (pid: string) => void;
  setHandover: (pid: string, fn: (h: Handover) => Handover) => void;
  receiveItem: (pid: string, itemId: string, author: string) => void;
  submitTestimonial: (pid: string, t: Omit<Testimonial, "at">) => void;
  postUpdate: (pid: string, u: Omit<Update, "id" | "at">) => void;
  send: (m: NewMessage) => void;
  resolveConfirm: (mid: string, state: Exclude<Confirm["state"], "pending">, note?: string) => void;
  submitRequest: (r: Omit<ClientRequest, "id" | "at" | "status">, author: string) => string;
  sendQuote: (rid: string, q: Omit<Quote, "sentAt">, author: string) => void;
  respondQuote: (rid: string, accept: boolean, author: string) => string;
  reset: () => void;
};

type Store = Data & {
  ready: boolean;
  data: Data;
  project: (id: string) => Project | undefined;
  client: (id: string) => Client | undefined;
} & Actions;

const Ctx = createContext<Store | null>(null);
const EMPTY: Data = { clients: [], projects: [], messages: [], requests: [], seq: 150 };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(EMPTY);
  const [ready, setReady] = useState(false);

  // Load once on the client. Dates depend on "today", so nothing is rendered from the server.
  useEffect(() => {
    let saved: Data | null = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) saved = JSON.parse(raw);
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load of browser storage
    setData(saved?.clients?.length ? saved : seedData());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      console.warn("AfterYes: browser storage is full, recent changes will not survive a reload.", e);
    }
  }, [data, ready]);

  const editProject = useCallback((pid: string, fn: (p: Project) => Project) => {
    setData((d) => ({ ...d, projects: d.projects.map((p) => (p.id === pid ? fn(p) : p)) }));
  }, []);

  const actions = useMemo<Actions>(() => {
    const msg = (m: Omit<Message, "id" | "at">): Message => ({ id: uid(), at: now(), ...m });
    const event = (d: Data, pid: string, from: Message["from"], author: string, text: string): Message => {
      const p = d.projects.find((x) => x.id === pid)!;
      return msg({ clientId: p.clientId, projectId: pid, from, author, event: text });
    };
    return {
      addClient: (c) => setData((d) => ({ ...d, clients: [c, ...d.clients] })),
      addProject: (p) => setData((d) => ({ ...d, projects: [p, ...d.projects], seq: d.seq + p.invoices.length })),
      updateContract: (pid, c) => editProject(pid, (p) => ({ ...p, contract: { ...p.contract, ...c } })),
      sendContract: (pid, author) =>
        setData((d) => {
          const p = d.projects.find((x) => x.id === pid)!;
          return {
            ...d,
            projects: d.projects.map((x) => (x.id === pid ? { ...x, contract: { ...x.contract, status: "sent", sentAt: isoDate() } } : x)),
            messages: [...d.messages, event(d, pid, "agency", author, `Contract sent for ${p.title}`)],
          };
        }),
      signContract: (pid, s) =>
        setData((d) => {
          const p = d.projects.find((x) => x.id === pid)!;
          return {
            ...d,
            projects: d.projects.map((x) => (x.id === pid ? { ...x, contract: { ...x.contract, status: "signed", signature: s } } : x)),
            messages: [...d.messages, event(d, pid, "client", s.name, `Contract signed for ${p.title}`)],
          };
        }),
      signIn: (cid, { contact, phone, password }) =>
        setData((d) => ({
          ...d,
          clients: d.clients.map((c) => (c.id === cid ? { ...c, contact, phone, password, tempPassword: false, joinedAt: c.joinedAt ?? now() } : c)),
        })),
      setSteps: (pid, steps) =>
        editProject(pid, (p) => {
          const old = new Map(p.tasks.map((t) => [t.id, t]));
          const tasks = steps
            .filter((s) => s.title.trim())
            .sort((a, b) => a.due.localeCompare(b.due))
            .map((s) => ({ ...(old.get(s.id) ?? { status: "todo" as const }), id: s.id, title: s.title.trim(), owner: s.owner.trim() || p.lead, due: s.due }));
          return { ...p, tasks, launchDate: tasks.at(-1)?.due ?? p.launchDate };
        }),
      moveTask: (pid, tid, status) => editProject(pid, (p) => ({ ...p, tasks: p.tasks.map((t) => (t.id === tid ? { ...t, status } : t)) })),
      pay: (pid, iid) =>
        setData((d) => {
          const p = d.projects.find((x) => x.id === pid)!;
          const inv = p.invoices.find((i) => i.id === iid)!;
          const c = d.clients.find((x) => x.id === p.clientId)!;
          return {
            ...d,
            projects: d.projects.map((x) => (x.id === pid ? { ...x, invoices: x.invoices.map((i) => (i.id === iid ? { ...i, paidAt: isoDate() } : i)) } : x)),
            messages: [...d.messages, event(d, pid, "client", c.contact, `${inv.number} paid`)],
          };
        }),
      complete: (pid) =>
        setData((d) => {
          const p = d.projects.find((x) => x.id === pid)!;
          const c = d.clients.find((x) => x.id === p.clientId)!;
          const today = isoDate();
          const h = handoverOf(p);
          const handover: Handover = {
            ...h,
            items: h.items.map((i) => ({ ...i, handedAt: i.handedAt ?? today })),
            testimonialAskedAt: h.testimonialAskedAt ?? now(),
          };
          const ask = h.testimonialAskedAt
            ? []
            : [
                msg({
                  clientId: p.clientId,
                  projectId: pid,
                  from: "agency",
                  author: p.lead,
                  kind: "testimonial",
                  text: `Thank you for trusting us with ${p.title.toLowerCase()}, ${firstName(c.contact)}. If you have a minute, a few words about working with us would mean a lot.`,
                }),
              ];
          return {
            ...d,
            projects: d.projects.map((x) => (x.id === pid ? { ...x, completedAt: today, handover, tasks: x.tasks.map((t) => ({ ...t, status: "done" as const })) } : x)),
            messages: [...d.messages, event(d, pid, "agency", "Studio", `${p.title} is complete. Support runs ${h.supportDays} days`), ...ask],
          };
        }),
      setHandover: (pid, fn) => editProject(pid, (p) => ({ ...p, handover: fn(handoverOf(p)) })),
      receiveItem: (pid, itemId, author) =>
        setData((d) => {
          const p = d.projects.find((x) => x.id === pid)!;
          const h = handoverOf(p);
          const item = h.items.find((i) => i.id === itemId);
          if (!item || item.receivedAt) return d;
          const handover = { ...h, items: h.items.map((i) => (i.id === itemId ? { ...i, receivedAt: isoDate() } : i)) };
          return {
            ...d,
            projects: d.projects.map((x) => (x.id === pid ? { ...x, handover } : x)),
            messages: [...d.messages, event(d, pid, "client", author, `${item.label} received`)],
          };
        }),
      submitTestimonial: (pid, t) =>
        setData((d) => {
          const p = d.projects.find((x) => x.id === pid)!;
          const handover = { ...handoverOf(p), testimonial: { ...t, at: now() } };
          return {
            ...d,
            projects: d.projects.map((x) => (x.id === pid ? { ...x, handover } : x)),
            messages: [...d.messages, event(d, pid, "client", t.name, `${firstName(t.name)} left a ${t.rating}-star testimonial`)],
          };
        }),
      postUpdate: (pid, u) =>
        setData((d) => ({
          ...d,
          projects: d.projects.map((p) => (p.id === pid ? { ...p, updates: [{ id: uid(), at: now(), ...u }, ...p.updates] } : p)),
          messages: [...d.messages, event(d, pid, "agency", u.author, `Progress report posted: ${u.title}`)],
        })),
      send: ({ confirm, ...m }) =>
        setData((d) => ({ ...d, messages: [...d.messages, msg({ ...m, confirm: confirm ? { title: confirm, state: "pending" } : undefined })] })),
      resolveConfirm: (mid, state, note) =>
        setData((d) => ({
          ...d,
          messages: d.messages.map((m) => (m.id === mid && m.confirm ? { ...m, confirm: { ...m.confirm, state, note, resolvedAt: now() } } : m)),
        })),
      submitRequest: (r, author) => {
        const id = uid();
        setData((d) => ({
          ...d,
          requests: [{ ...r, id, at: now(), status: "open" }, ...d.requests],
          messages: [...d.messages, msg({ clientId: r.clientId, projectId: r.projectId, from: "client", author, requestId: id, kind: "request" })],
        }));
        return id;
      },
      sendQuote: (rid, q, author) =>
        setData((d) => {
          const r = d.requests.find((x) => x.id === rid)!;
          return {
            ...d,
            requests: d.requests.map((x) => (x.id === rid ? { ...x, status: "quoted", quote: { ...q, sentAt: now() } } : x)),
            messages: [...d.messages, msg({ clientId: r.clientId, projectId: r.projectId, from: "agency", author, requestId: rid, kind: "quote" })],
          };
        }),
      respondQuote: (rid, accept, author) => {
        const created = uid();
        setData((d) => {
          const r = d.requests.find((x) => x.id === rid);
          if (!r?.quote || r.status !== "quoted") return d;
          const q = { ...r.quote, respondedAt: now() };
          const total = quoteTotal(r);
          const today = isoDate();
          if (!accept) {
            return {
              ...d,
              requests: d.requests.map((x) => (x.id === rid ? { ...x, status: "declined", quote: q } : x)),
              messages: [...d.messages, msg({ clientId: r.clientId, projectId: r.projectId, from: "client", author, event: `Quote declined: ${r.title}` })],
            };
          }
          let projects = d.projects;
          let seq = d.seq;
          let pid = r.projectId;
          if (r.kind === "change" && r.projectId) {
            // An accepted change becomes tasks on the same project and one new invoice.
            projects = projects.map((p) =>
              p.id === r.projectId
                ? {
                    ...p,
                    total: p.total + total,
                    tasks: [...p.tasks, ...q.tasks.map((title, i) => ({ id: uid(), title, owner: p.lead, due: addDays(today, Math.round(((i + 1) * q.days) / q.tasks.length)), status: "todo" as const, fromRequest: rid }))],
                    invoices: [...p.invoices, { id: uid(), number: invNo(seq), label: `Change: ${r.title}`, amount: total, due: addDays(today, 7), fromRequest: rid }],
                  }
                : p,
            );
            seq += 1;
          } else {
            // An accepted new-project quote becomes a project with a draft contract, tasks and a 50/50 invoice split.
            pid = created;
            const dep = Math.round(total / 2);
            const lead = d.projects.find((p) => p.clientId === r.clientId)?.lead ?? "Basil";
            projects = [
              {
                id: pid,
                clientId: r.clientId,
                title: r.title,
                sector: "custom",
                total,
                startDate: today,
                launchDate: addDays(today, q.days),
                lead,
                fromRequest: rid,
                contract: { source: "template", status: "draft", clauses: [{ title: "Scope", body: q.summary }, { title: "Payment", body: "50% on signing and 50% on delivery, each payable within 7 days of the invoice." }] },
                tasks: q.tasks.map((title, i) => ({ id: uid(), title, owner: lead, due: addDays(today, Math.round(((i + 1) * q.days) / q.tasks.length)), status: "todo" as const, fromRequest: rid })),
                invoices: [
                  { id: uid(), number: invNo(seq), label: "Deposit, 50%", amount: dep, due: today, fromRequest: rid },
                  { id: uid(), number: invNo(seq + 1), label: "On delivery, 50%", amount: total - dep, due: addDays(today, q.days), dueLabel: "On delivery", fromRequest: rid },
                ],
                updates: [],
              },
              ...projects,
            ];
            seq += 2;
          }
          return {
            ...d,
            seq,
            projects,
            requests: d.requests.map((x) => (x.id === rid ? { ...x, status: "accepted", quote: q, resultProjectId: pid } : x)),
            messages: [
              ...d.messages,
              msg({
                clientId: r.clientId,
                projectId: pid,
                from: "client",
                author,
                event: r.kind === "change" ? `Quote accepted: ${r.title}. ${q.tasks.length} tasks and an invoice added` : `Quote accepted. ${r.title} is now a project`,
              }),
            ],
          };
        });
        return created;
      },
      reset: () => setData(seedData()),
    };
  }, [editProject]);

  const value = useMemo<Store>(
    () => ({
      ...data,
      data,
      ready,
      project: (id) => data.projects.find((p) => p.id === id),
      client: (id) => data.clients.find((c) => c.id === id),
      ...actions,
    }),
    [data, ready, actions],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
