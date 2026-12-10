import { SECTORS } from "./sectors";
import type { Project, SectorId, Invoice } from "./types";

export const STAGES = ["Signed", "Welcome", "In progress", "Review", "Thank you"] as const;
export type Stage = (typeof STAGES)[number];

/** Local calendar date as yyyy-mm-dd (never UTC). */
export function isoDate(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso: string, days: number): string {
  const d = parseDate(iso);
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / 86_400_000);
}

export function formatDate(iso: string): string {
  if (!iso) return "";
  return parseDate(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function money(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export const invoiceAmount = (p: Project, inv: Invoice) => Math.round((p.total * inv.percent) / 100);

export const pendingApprovals = (p: Project) => p.approvals.filter((a) => a.state === "pending");

/** Longest time any approval has been waiting on the client, in days. */
export function longestWait(p: Project, today = isoDate()): number {
  return pendingApprovals(p).reduce((max, a) => Math.max(max, daysBetween(a.sentAt, today)), 0);
}

export function progress(p: Project): number {
  if (!p.tasks.length) return 0;
  return Math.round((p.tasks.filter((t) => t.status === "done").length / p.tasks.length) * 100);
}

/** Index into STAGES. 5 means every stage is done. */
export function stageIndex(p: Project): number {
  if (p.completedAt) return 5;
  if (!p.signedAt) return 0;
  if (pendingApprovals(p).length) return 3;
  if (p.tasks.some((t) => t.status !== "todo")) return 2;
  return 1;
}

export const stageName = (p: Project) => STAGES[Math.min(stageIndex(p), 4)];

export function unpaid(p: Project): number {
  return p.invoices.filter((i) => !i.paidAt).reduce((s, i) => s + invoiceAmount(p, i), 0);
}

export type Health = "on-track" | "waiting" | "at-risk";
export function health(p: Project, today = isoDate()): Health {
  const wait = longestWait(p, today);
  if (wait >= 4) return "at-risk";
  if (wait >= 1) return "waiting";
  return "on-track";
}

/**
 * Plain-language weekly update built from the tracker and approvals.
 * The AI version rewrites this in the studio's voice; this is the fallback and the facts it gets.
 */
export function weeklyFacts(p: Project, today = isoDate()): string {
  const done = p.tasks.filter((t) => t.status === "done").map((t) => t.title.toLowerCase());
  const doing = p.tasks.filter((t) => t.status === "doing").map((t) => t.title.toLowerCase());
  const waiting = pendingApprovals(p);
  const list = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
  const parts: string[] = [];
  if (done.length) parts.push(`So far we have finished ${list(done.slice(-3))}.`);
  if (doing.length) parts.push(`We are now working on ${list(doing)}.`);
  if (waiting.length) {
    const oldest = waiting.reduce((a, b) => (a.sentAt < b.sentAt ? a : b));
    const days = daysBetween(oldest.sentAt, today);
    parts.push(
      `We need your approval on ${list(waiting.map((w) => w.title.toLowerCase()))}` +
        (days > 0 ? `, the oldest has waited ${days} day${days === 1 ? "" : "s"},` : "") +
        ` to keep the launch on ${formatDate(p.launchDate)}.`,
    );
  } else parts.push(`Everything is on track for launch on ${formatDate(p.launchDate)}.`);
  return parts.join(" ");
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export type NewProjectInput = {
  company: string;
  contact: string;
  email: string;
  title: string;
  sector: SectorId;
  total: number;
  startDate: string;
  weeks: number;
  lead: string;
  owner: string;
};

/** Turns one form into a whole project: tasks, approvals, invoices and files from the sector pack. */
export function createProject(input: NewProjectInput, invoiceStart = 141): Project {
  const pack = SECTORS[input.sector];
  const launchDate = addDays(input.startDate, input.weeks * 7);
  const n = pack.milestones.length;
  const mid = addDays(input.startDate, Math.round((input.weeks * 7) / 2));
  return {
    id: uid(),
    client: { company: input.company, contact: input.contact, email: input.email },
    title: input.title,
    sector: input.sector,
    total: input.total,
    startDate: input.startDate,
    launchDate,
    lead: input.lead,
    tasks: pack.milestones.map((m, i) => ({
      id: uid(),
      title: m,
      owner: i % 2 ? input.owner : input.lead,
      due: addDays(input.startDate, Math.round(((i + 1) * input.weeks * 7) / n)),
      status: "todo",
    })),
    approvals: [],
    invoices: [
      { id: uid(), number: `INV-${invoiceStart}`, label: "Deposit", percent: 40, due: input.startDate },
      { id: uid(), number: `INV-${invoiceStart + 1}`, label: "Midway milestone", percent: 30, due: mid },
      { id: uid(), number: `INV-${invoiceStart + 2}`, label: "On launch", percent: 30, due: launchDate, dueLabel: "On launch" },
    ],
    files: [],
    updates: [],
  };
}
