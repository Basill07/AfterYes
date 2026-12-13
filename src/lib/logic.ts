import { SECTORS } from "./sectors";
import type { Client, ClientRequest, Data, Invoice, Message, Project, SectorId } from "./types";

export const STAGES = ["Contract", "Kick-off", "In progress", "Review", "Done"] as const;

/** Local calendar date as yyyy-mm-dd (never UTC). */
export function isoDate(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function parseDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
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

/** "Today, 4:12 PM", "Yesterday, 9:00 AM" or "12 Dec, 9:00 AM". */
export function formatWhen(at: string): string {
  const d = new Date(at);
  const time = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  const diff = daysBetween(isoDate(d), isoDate());
  const day = diff === 0 ? "Today" : diff === 1 ? "Yesterday" : formatDate(isoDate(d));
  return `${day}, ${time}`;
}

export function formatStamp(at: string): string {
  return new Date(at).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit", timeZoneName: "short" });
}

export function money(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export const uid = () => Math.random().toString(36).slice(2, 10);
export const now = () => new Date().toISOString();
export const firstName = (s: string) => s.split(" ")[0];

/* ---------- Selectors ---------- */

export const clientProjects = (d: Data, cid: string) => d.projects.filter((p) => p.clientId === cid);
export const clientOf = (d: Data, p: Project) => d.clients.find((c) => c.id === p.clientId) as Client;
export const chatOf = (d: Data, cid: string) => d.messages.filter((m) => m.clientId === cid).sort((a, b) => a.at.localeCompare(b.at));

export const pendingConfirms = (msgs: Message[], pid?: string) =>
  msgs.filter((m) => m.confirm?.state === "pending" && (!pid || m.projectId === pid));

/** Longest time any confirmation or the contract has been waiting on the client, in days. */
export function longestWait(d: Data, p: Project, today = isoDate()): number {
  const waits = pendingConfirms(d.messages, p.id).map((m) => daysBetween(m.at, today));
  if (p.contract.status === "sent" && p.contract.sentAt) waits.push(daysBetween(p.contract.sentAt, today));
  return waits.reduce((a, b) => Math.max(a, b), 0);
}

export function progress(p: Project): number {
  if (!p.tasks.length) return 0;
  return Math.round((p.tasks.filter((t) => t.status === "done").length / p.tasks.length) * 100);
}

/** Index into STAGES. 5 means every stage is done. */
export function stageIndex(d: Data, p: Project): number {
  if (p.completedAt) return 5;
  if (p.contract.status !== "signed") return 0;
  if (pendingConfirms(d.messages, p.id).length) return 3;
  if (p.tasks.some((t) => t.status !== "todo")) return 2;
  return 1;
}

export const stageName = (d: Data, p: Project) => STAGES[Math.min(stageIndex(d, p), 4)];

export const unpaidOf = (p: Project) => p.invoices.filter((i) => !i.paidAt).reduce((s, i) => s + i.amount, 0);

export type Health = "on-track" | "waiting" | "at-risk";
export function health(d: Data, p: Project): Health {
  const wait = longestWait(d, p);
  return wait >= 4 ? "at-risk" : wait >= 1 ? "waiting" : "on-track";
}

export const openRequests = (d: Data, cid?: string) => d.requests.filter((r) => r.status === "open" && (!cid || r.clientId === cid));
export const quotesWaiting = (d: Data, cid?: string) => d.requests.filter((r) => r.status === "quoted" && (!cid || r.clientId === cid));

export function requestLabel(r: ClientRequest) {
  return r.kind === "change" ? "Change request" : "New project";
}

export const quoteTotal = (r: ClientRequest) => (r.quote?.items ?? []).reduce((s, i) => s + i.amount, 0);

/** Things the client needs to do, across all their projects. */
export function clientTodos(d: Data, cid: string) {
  const ps = clientProjects(d, cid);
  return {
    contracts: ps.filter((p) => p.contract.status === "sent"),
    confirms: pendingConfirms(chatOf(d, cid)),
    quotes: quotesWaiting(d, cid),
    invoices: ps.filter((p) => p.contract.status === "signed").flatMap((p) => p.invoices.filter((i) => !i.paidAt && i.due <= addDays(isoDate(), 3)).map((i) => ({ p, i }))),
  };
}

/** Plain-language progress note built from the tracker and confirmations. The AI version rewrites this. */
export function progressFacts(d: Data, p: Project, today = isoDate()): string {
  const done = p.tasks.filter((t) => t.status === "done").map((t) => t.title.toLowerCase());
  const doing = p.tasks.filter((t) => t.status === "doing").map((t) => t.title.toLowerCase());
  const waiting = pendingConfirms(d.messages, p.id);
  const list = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
  const parts: string[] = [];
  if (done.length) parts.push(`So far we have finished ${list(done.slice(-3))}.`);
  if (doing.length) parts.push(`We are now working on ${list(doing)}.`);
  if (waiting.length) {
    const oldest = waiting.reduce((a, b) => (a.at < b.at ? a : b));
    const days = daysBetween(oldest.at, today);
    parts.push(
      `We need your confirmation on ${list(waiting.map((w) => (w.confirm?.title ?? "").toLowerCase()))}` +
        (days > 0 ? `, the oldest has waited ${days} day${days === 1 ? "" : "s"},` : "") +
        ` to keep the launch on ${formatDate(p.launchDate)}.`,
    );
  } else parts.push(`Everything is on track for ${formatDate(p.launchDate)}.`);
  return parts.join(" ");
}

/* ---------- Builders ---------- */

export type NewProjectInput = {
  clientId: string;
  title: string;
  sector: SectorId;
  total: number;
  startDate: string;
  weeks: number;
  lead: string;
  owner: string;
};

export const invNo = (n: number) => `INV-${String(n).padStart(4, "0")}`;

export function invoicePlan(total: number, start: string, weeks: number, seq: number): Invoice[] {
  const launch = addDays(start, weeks * 7);
  const mid = addDays(start, Math.round((weeks * 7) / 2));
  const dep = Math.round(total * 0.4);
  const midAmt = Math.round(total * 0.3);
  return [
    { id: uid(), number: invNo(seq), label: "Deposit", amount: dep, due: start },
    { id: uid(), number: invNo(seq + 1), label: "Midway milestone", amount: midAmt, due: mid },
    { id: uid(), number: invNo(seq + 2), label: "On delivery", amount: total - dep - midAmt, due: launch, dueLabel: "On delivery" },
  ];
}

/** Turns one form into a whole project: tasks, invoices and a draft contract from the sector pack. */
export function createProject(input: NewProjectInput, seq: number): Project {
  const pack = SECTORS[input.sector];
  const launchDate = addDays(input.startDate, input.weeks * 7);
  const n = pack.milestones.length;
  return {
    id: uid(),
    clientId: input.clientId,
    title: input.title,
    sector: input.sector,
    total: input.total,
    startDate: input.startDate,
    launchDate,
    lead: input.lead,
    contract: { source: "template", status: "draft", clauses: pack.clauses },
    tasks: pack.milestones.map((m, i) => ({
      id: uid(),
      title: m,
      owner: i % 2 ? input.owner : input.lead,
      due: addDays(input.startDate, Math.round(((i + 1) * input.weeks * 7) / n)),
      status: "todo",
    })),
    invoices: invoicePlan(input.total, input.startDate, input.weeks, seq),
    updates: [],
  };
}

export function newClient(company: string, contact: string, email: string): Client {
  const slug = company.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "client";
  return { id: `${slug}-${uid().slice(0, 4)}`, company, contact, email, inviteCode: uid() + uid(), invitedAt: now() };
}

/** Text that the client signs. Its SHA-256 goes on the signature record so any later edit is detectable. */
export function contractText(p: Project): string {
  if (p.contract.source === "upload") return `upload:${p.contract.file?.name}:${p.contract.file?.size}:${p.contract.file?.url.length}`;
  return [p.title, p.total, ...p.contract.clauses.map((c) => `${c.title}\n${c.body}`)].join("\n\n");
}

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Rough quote used when Claude is not configured: scope keywords map to line items. */
export function templateQuote(title: string, details: string, kind: "change" | "new") {
  const t = `${title} ${details}`.toLowerCase();
  const rules: [RegExp, string, number, string[]][] = [
    [/page|landing|screen/, "Design and build of the new page", 18000, ["Page design", "Page build"]],
    [/gift|card|voucher|checkout|payment|order|shop|store/, "Payments and checkout integration", 22000, ["Payment integration", "Checkout testing"]],
    [/photo|shoot|image/, "Photography (half-day shoot) and retouching", 35000, ["Shot list", "Shoot day", "Retouching"]],
    [/video|reel|film|edit/, "Video production and edit", 40000, ["Script", "Shoot", "Edit"]],
    [/logo|brand|identity/, "Brand design", 30000, ["Concepts", "Refinement"]],
    [/campaign|ads|social|instagram|seo|marketing/, "Campaign planning and assets", 28000, ["Campaign plan", "Creative assets", "Launch and report"]],
    [/copy|text|content|blog/, "Copywriting", 8000, ["Copy draft", "Copy revisions"]],
  ];
  const hits = rules.filter(([re]) => re.test(t));
  const chosen = hits.length ? hits : [[/./, kind === "new" ? "Project scope and delivery" : "Change design and build", kind === "new" ? 45000 : 12000, ["Scope", "Delivery"]] as const];
  const items = chosen.map(([, label, amount]) => ({ label, amount }));
  items.push({ label: "Project management and review rounds", amount: Math.round(items.reduce((s, i) => s + i.amount, 0) * 0.1 / 500) * 500 });
  const tasks = [...new Set(chosen.flatMap(([, , , ts]) => ts))];
  return {
    summary: `Scope for "${title}": ${items.slice(0, -1).map((i) => i.label.toLowerCase()).join(", ")}, with one round of changes included.`,
    items,
    tasks,
    days: Math.max(5, tasks.length * 4),
  };
}
