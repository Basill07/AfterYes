"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { QuoteCard, RequestCard, RequestStatus } from "@/components/requests";
import { useToast } from "@/components/toast";
import { Button, Label, PageHead, Section, Skeleton, cx } from "@/components/ui";
import { formatWhen, money, requestLabel } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { SECTORS } from "@/lib/sectors";
import { useStore } from "@/lib/store";
import type { ClientRequest, Quote, QuoteItem } from "@/lib/types";

const field = "rounded-lg border border-line bg-panel px-3 text-base text-ink sm:text-[13px]";

export default function Requests() {
  const { ready, data } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  if (!ready) return <Skeleton />;
  const order = { open: 0, quoted: 1, accepted: 2, declined: 3 } as const;
  const list = [...data.requests].sort((a, b) => order[a.status] - order[b.status] || b.at.localeCompare(a.at));
  const sel = list.find((r) => r.id === params.get("r")) ?? list.find((r) => r.status === "open") ?? list[0];
  const company = (cid: string) => data.clients.find((c) => c.id === cid)?.company ?? "";

  return (
    <>
      <PageHead title="Requests" sub="Change requests and new-work requests from every client. Scope one with AI, adjust the numbers, and send a quote the client can accept in one click. Accepted quotes become tasks and invoices automatically." />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <Section label={`All requests · ${list.length}`}>
          <div className="flex flex-col border-t border-line">
            {list.map((r) => (
              <button
                key={r.id}
                onClick={() => router.replace(`/studio/requests?r=${r.id}`, { scroll: false })}
                className={cx("flex items-center justify-between gap-3 border-b border-line px-2 py-3.5 text-left transition", r.id === sel?.id ? "bg-raise" : "hover:bg-card")}
              >
                <span className="min-w-0">
                  <Label as="span" className="block">{requestLabel(r)} · {company(r.clientId)}</Label>
                  <span className="mt-1 block truncate text-[14px] font-semibold">{r.title}</span>
                  <span className="block text-[12px] text-faint">{formatWhen(r.at)}</span>
                </span>
                <RequestStatus r={r} side="agency" />
              </button>
            ))}
          </div>
        </Section>
        {sel && (
          <Section label={company(sel.clientId)} action={<Link href={`/studio/clients/${sel.clientId}`} className="text-[12px] text-mute hover:text-ink">Open chat →</Link>}>
            <div className="flex flex-col gap-4">
              <RequestCard r={sel} side="agency" action={false} />
              {sel.status === "open" ? <QuoteBuilder key={sel.id} r={sel} /> : <QuoteCard r={sel} side="agency" />}
            </div>
          </Section>
        )}
      </div>
    </>
  );
}

function QuoteBuilder({ r }: { r: ClientRequest }) {
  const { data, project, client, sendQuote } = useStore();
  const toast = useToast();
  const [q, setQ] = useState<Omit<Quote, "sentAt"> | null>(null);
  const [busy, setBusy] = useState(false);
  const p = r.projectId ? project(r.projectId) : undefined;
  const c = client(r.clientId)!;
  const total = (q?.items ?? []).reduce((s, i) => s + (Number(i.amount) || 0), 0);

  async function scope() {
    setBusy(true);
    try {
      const res = await fetch("/api/ai/quote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: r.title, details: r.details, kind: r.kind, budget: r.budget, project: p?.title, sector: p ? SECTORS[p.sector].name : undefined, client: c.company }),
      });
      const d = await res.json();
      if (!d.items) throw new Error();
      setQ({ summary: d.summary, items: d.items, tasks: d.tasks, days: d.days, source: d.source === "ai" ? "ai" : "template" });
      if (d.source !== "ai") toast("AI is off in this demo, so this is a rough template quote. Adjust the numbers.");
    } catch {
      toast("Could not scope the request. Start from a blank quote instead.");
    } finally {
      setBusy(false);
    }
  }

  const setItem = (i: number, patch: Partial<QuoteItem>) => setQ((x) => x && { ...x, items: x.items.map((it, j) => (j === i ? { ...it, ...patch } : it)) });

  if (!q)
    return (
      <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-line2 bg-card p-5">
        <h3 className="font-sans text-[15px] font-semibold tracking-normal">Write the quote</h3>
        <p className="text-[13px] text-mute">Claude reads the request{p ? `, the ${p.title.toLowerCase()} project` : ""} and the budget, and suggests a scope, line items, tasks and a timeline. You edit everything before it goes out.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={scope} disabled={busy}>{busy ? "Scoping…" : "✦ Scope with AI"}</Button>
          <Button onClick={() => setQ({ summary: "", items: [{ label: "", amount: 0 }], tasks: [], days: 7, source: "manual" })}>Start blank</Button>
        </div>
        {data.requests.length > 0 && <p className="text-[11.5px] text-faint">Accepted quotes {r.kind === "change" ? "add tasks and one invoice to the project" : "create a new project with a draft contract and a 50/50 invoice plan"}.</p>}
      </div>
    );

  return (
    <form
      className="flex flex-col gap-4 rounded-xl border border-line2 bg-card p-5"
      onSubmit={(e) => {
        e.preventDefault();
        const items = q.items.filter((i) => i.label.trim() && Number(i.amount) > 0).map((i) => ({ label: i.label.trim(), amount: Math.round(Number(i.amount)) }));
        if (!items.length || !q.summary.trim()) return toast("Add a summary and at least one priced line.");
        sendQuote(r.id, { ...q, items, tasks: q.tasks.map((t) => t.trim()).filter(Boolean) }, STUDIO.owner);
        toast(`Quote sent to ${c.contact}. It is in their chat and requests page.`);
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <Label as="p">Quote {q.source === "ai" ? "· drafted by Claude" : ""}</Label>
        <Button type="button" variant="ghost" onClick={scope} disabled={busy}>{busy ? "Scoping…" : "✦ Redo with AI"}</Button>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="q-sum"><Label as="span">What is included</Label></label>
        <textarea id="q-sum" rows={3} value={q.summary} onChange={(e) => setQ({ ...q, summary: e.target.value })} className={cx(field, "w-full resize-y py-2 leading-relaxed")} />
      </div>
      <div className="flex flex-col gap-2">
        <Label as="p">Line items</Label>
        {q.items.map((it, i) => (
          <div key={i} className="grid grid-cols-[minmax(0,1fr)_120px_auto] gap-2">
            <label className="sr-only" htmlFor={`qi-${i}`}>Item</label>
            <input id={`qi-${i}`} value={it.label} onChange={(e) => setItem(i, { label: e.target.value })} placeholder="Item" className={cx(field, "min-h-9")} />
            <label className="sr-only" htmlFor={`qa-${i}`}>Amount in rupees</label>
            <input id={`qa-${i}`} type="number" min={0} step={500} value={it.amount} onChange={(e) => setItem(i, { amount: Number(e.target.value) })} className={cx(field, "min-h-9 text-right tabular-nums")} />
            <Button type="button" variant="ghost" aria-label="Remove line" onClick={() => setQ({ ...q, items: q.items.filter((_, j) => j !== i) })}>×</Button>
          </div>
        ))}
        <div className="flex items-center justify-between">
          <Button type="button" variant="ghost" onClick={() => setQ({ ...q, items: [...q.items, { label: "", amount: 0 }] })}>+ Add line</Button>
          <span className="font-display text-[22px] font-semibold tabular-nums">{money(total)}</span>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px]">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="q-tasks"><Label as="span">Tasks for the tracker, one per line</Label></label>
          <textarea id="q-tasks" rows={3} value={q.tasks.join("\n")} onChange={(e) => setQ({ ...q, tasks: e.target.value.split("\n") })} className={cx(field, "w-full resize-y py-2")} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="q-days"><Label as="span">Days</Label></label>
          <input id="q-days" type="number" min={1} value={q.days} onChange={(e) => setQ({ ...q, days: Math.max(1, Number(e.target.value)) })} className={cx(field, "min-h-9 tabular-nums")} />
        </div>
      </div>
      <Button type="submit" variant="primary">Send quote to {c.contact.split(" ")[0]}</Button>
    </form>
  );
}
