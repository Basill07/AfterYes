import { SECTORS } from "./sectors";
import type { Client, ClientRequest, Data, Handover, Invoice, Message, Project, SectorId } from "./types";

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

/* ---------- Wrap-up ---------- */

export const SUPPORT_OPTIONS = [14, 30, 60, 90];

/** The project's handover. Projects made before the wrap-up stage get one from their sector's deliverables. */
export function handoverOf(p: Project): Handover {
  return p.handover ?? { items: SECTORS[p.sector].deliverables.map((label) => ({ id: label, label })), supportDays: 30 };
}

/** Support period after completion: end date, days left and how much has been used (0 to 1). Null until the project is complete. */
export function supportInfo(p: Project, today = isoDate()) {
  if (!p.completedAt) return null;
  const h = handoverOf(p);
  const ends = addDays(p.completedAt, h.supportDays);
  const left = Math.max(0, daysBetween(today, ends));
  return { ends, left, used: Math.min(1, Math.max(0, 1 - left / h.supportDays)), active: left > 0 };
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

/**
 * Everything Claude needs for a weekly summary: the step plan with dates and status,
 * and the last week of chat for this project. Plain text so it reads well in a prompt.
 */
export function weeklyContext(d: Data, p: Project, today = isoDate()): string {
  const weekAgo = addDays(today, -7);
  const steps = p.tasks.map((t) => `- [${t.status === "done" ? "done" : t.status === "doing" ? "in progress" : "not started"}] ${t.title} (due ${formatDate(t.due)})`);
  const chat = chatOf(d, p.clientId)
    .filter((m) => (!m.projectId || m.projectId === p.id) && m.at.slice(0, 10) >= weekAgo)
    .slice(-25)
    .map((m) => {
      const when = formatDate(m.at.slice(0, 10));
      if (m.event) return `${when} · event: ${m.event}`;
      if (m.confirm) return `${when} · ${m.author} asked the client to confirm "${m.confirm.title}" (${m.confirm.state}${m.confirm.note ? `: "${m.confirm.note}"` : ""})`;
      return `${when} · ${m.author} (${m.from === "agency" ? "studio" : "client"}): ${(m.text ?? "[images]").slice(0, 300)}`;
    });
  return [
    `Project: ${p.title}. Launch date: ${formatDate(p.launchDate)}. Today: ${formatDate(today)}.`,
    `Steps:\n${steps.join("\n") || "- none yet"}`,
    `Chat from the last 7 days:\n${chat.join("\n") || "- no messages"}`,
    `Short summary from the tracker: ${progressFacts(d, p, today)}`,
  ].join("\n\n");
}

/** The last messages in a client's chat, oldest first, for reply suggestions. */
export function chatTranscript(d: Data, clientId: string, limit = 20): string {
  return chatOf(d, clientId)
    .filter((m) => !m.event)
    .slice(-limit)
    .map((m) => {
      const who = `${m.author} (${m.from === "agency" ? "studio" : "client"})`;
      if (m.confirm) return `${who}: [asked to confirm "${m.confirm.title}", now ${m.confirm.state}${m.confirm.note ? `, note: "${m.confirm.note}"` : ""}]`;
      if (m.kind) return `${who}: [${m.kind} card]`;
      return `${who}: ${(m.text ?? "[sent images]").slice(0, 500)}`;
    })
    .join("\n");
}

/* ---------- Builders ---------- */

export type Step = { id: string; title: string; owner: string; due: string };

export type NewProjectInput = {
  clientId: string;
  title: string;
  sector: SectorId;
  total: number;
  startDate: string;
  lead: string;
  steps: Step[];
};

/** Default steps for a sector: one per milestone, a week or two apart. */
export function defaultSteps(sector: SectorId, start: string, lead: string, owner: string): Step[] {
  const ms = SECTORS[sector].milestones;
  const gap = ms.length <= 4 ? 10 : 7;
  return ms.map((m, i) => ({ id: uid(), title: m, owner: i % 2 ? owner : lead, due: addDays(start, (i + 1) * gap) }));
}

export const invNo = (n: number) => `INV-${String(n).padStart(4, "0")}`;

export function invoicePlan(total: number, start: string, steps: { due: string }[], seq: number): Invoice[] {
  const dates = steps.map((s) => s.due).sort();
  const launch = dates.at(-1) ?? addDays(start, 30);
  const mid = dates[Math.floor((dates.length - 1) / 2)] ?? addDays(start, 15);
  const dep = Math.round(total * 0.4);
  const midAmt = Math.round(total * 0.3);
  return [
    { id: uid(), number: invNo(seq), label: "Deposit", amount: dep, due: start },
    { id: uid(), number: invNo(seq + 1), label: "Midway milestone", amount: midAmt, due: mid },
    { id: uid(), number: invNo(seq + 2), label: "On delivery", amount: total - dep - midAmt, due: launch, dueLabel: "On delivery" },
  ];
}

/** Turns one form into a whole project: the chosen steps, invoices and a draft contract from the sector pack. */
export function createProject(input: NewProjectInput, seq: number): Project {
  const steps = [...input.steps].filter((s) => s.title.trim()).sort((a, b) => a.due.localeCompare(b.due));
  return {
    id: uid(),
    clientId: input.clientId,
    title: input.title,
    sector: input.sector,
    total: input.total,
    startDate: input.startDate,
    launchDate: steps.at(-1)?.due ?? addDays(input.startDate, 30),
    lead: input.lead,
    contract: { source: "template", status: "draft", clauses: SECTORS[input.sector].clauses },
    tasks: steps.map((s) => ({ id: s.id, title: s.title.trim(), owner: s.owner.trim() || input.lead, due: s.due, status: "todo" })),
    invoices: invoicePlan(input.total, input.startDate, steps, seq),
    updates: [],
  };
}

/** Readable temporary password, e.g. "maple-4821-river". */
export function randomPassword(): string {
  const words = ["maple", "river", "cedar", "amber", "delta", "lotus", "ember", "coral", "orbit", "pixel", "sunny", "tiger"];
  const pick = () => words[crypto.getRandomValues(new Uint32Array(1))[0] % words.length];
  return `${pick()}-${1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000)}-${pick()}`;
}

export function newClient(company: string, contact: string, email: string, access: Client["access"] = "invite"): Client {
  const slug = company.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "client";
  const c: Client = { id: `${slug}-${uid().slice(0, 4)}`, company, contact, email, access, inviteCode: uid() + uid(), invitedAt: now() };
  return access === "password" ? { ...c, password: randomPassword(), tempPassword: true } : c;
}

/** A mailto: link that opens the studio's email app with the invite or login details filled in. */
export function inviteMailto(c: Client, origin: string, studio: string, owner: string): string {
  const first = firstName(c.contact);
  const body =
    c.access === "password"
      ? `Hi ${first},\n\nWe have set up your ${studio} client account. Everything for our work together lives there: your contract, invoices, progress and messages.\n\nSign in: ${origin}/login\nEmail: ${c.email}\nTemporary password: ${c.password}\n\nYou will choose your own password the first time you sign in.\n\n${owner}, ${studio}`
      : `Hi ${first},\n\nYour ${studio} client account is ready. Open this link to set your password, then you will find your contract, invoices, progress and messages in one place:\n\n${origin}/invite/${c.inviteCode}\n\n${owner}, ${studio}`;
  return `mailto:${encodeURIComponent(c.email)}?subject=${encodeURIComponent(`Your ${studio} client account`)}&body=${encodeURIComponent(body)}`;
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
