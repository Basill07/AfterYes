"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { ContractDoc, ContractStatus, DownloadContract } from "@/components/contract-doc";
import { useToast } from "@/components/toast";
import { Button, Label, PageHead, Section, Skeleton, cx } from "@/components/ui";
import { aiFallbackNote } from "@/lib/ai-client";
import { clientOf, formatDate, money } from "@/lib/logic";
import { readAsDataUrl } from "@/lib/media";
import { STUDIO } from "@/lib/seed";
import { SECTORS } from "@/lib/sectors";
import { useStore } from "@/lib/store";
import type { Contract } from "@/lib/types";

type Source = Contract["source"];
const OPTIONS: { id: Source; title: string; body: string }[] = [
  { id: "upload", title: "Upload your contract", body: "Use the PDF your lawyer already wrote. The client signs it here and the signed copy gets a certificate page." },
  { id: "ai", title: "Draft with AI", body: "Write a few lines about the deal. Claude turns them into clear clauses you can edit." },
  { id: "template", title: "Sector template", body: "Start from the clauses in the sector pack and edit them." },
];

export default function ContractBuilder() {
  const { id } = useParams<{ id: string }>();
  const { ready, data, project, updateContract, sendContract } = useStore();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [instructions, setInstructions] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<Source | null>(null);
  if (!ready) return <Skeleton />;
  const p = project(id);
  if (!p) return <PageHead title="Project not found" sub={<Link href="/studio" className="underline">Back to the studio</Link>} />;
  const c = clientOf(data, p);
  const k = p.contract;
  const locked = k.status === "signed";
  const source = tab ?? k.source;
  const notes =
    instructions ??
    k.instructions ??
    `${SECTORS[p.sector].milestones.length} milestones over ${Math.round((new Date(p.launchDate).getTime() - new Date(p.startDate).getTime()) / 604_800_000)} weeks. Two rounds of changes per deliverable. Payment split ${p.invoices.map((i) => money(i.amount)).join(" / ")}. Client owns final files once paid. 30 days of support after delivery.`;

  async function draft() {
    if (!p) return;
    setBusy(true);
    try {
      const res = await fetch("/api/ai/contract", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          instructions: notes,
          sector: p.sector,
          studio: STUDIO.name,
          client: c.company,
          project: p.title,
          total: p.total,
          start: formatDate(p.startDate),
          end: formatDate(p.launchDate),
          payments: p.invoices.map((i) => `${i.label} ${money(i.amount)}`).join(", "),
        }),
      });
      const d = await res.json();
      if (!d.clauses) throw new Error(d.error);
      updateContract(p.id, { source: d.source === "ai" ? "ai" : "template", clauses: d.clauses, instructions: notes, file: undefined });
      toast(d.source === "ai" ? `Claude drafted ${d.clauses.length} clauses. Edit anything below.` : aiFallbackNote(d.keySource, "your notes were added to the sector template"));
    } catch {
      toast("Could not draft the contract. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function upload(file: File) {
    if (!p) return;
    if (file.type !== "application/pdf") return toast("Please choose a PDF.");
    if (file.size > 1_500_000) return toast("That PDF is over 1.5 MB. This browser demo keeps files small.");
    updateContract(p.id, { source: "upload", file: { name: file.name, size: file.size, url: await readAsDataUrl(file) } });
    toast(`${file.name} attached.`);
  }

  const setClause = (i: number, key: "title" | "body", v: string) => updateContract(p.id, { clauses: k.clauses.map((x, j) => (j === i ? { ...x, [key]: v } : x)) });

  return (
    <>
      <PageHead
        title="Contract"
        sub={<><Link href={`/studio/projects/${p.id}`} className="text-ink underline-offset-4 hover:underline">{p.title}</Link> for {c.company} · {money(p.total)}</>}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <ContractStatus p={p} />
            {k.status !== "draft" && <DownloadContract p={p} c={c} />}
            {k.status === "draft" && (
              <Button
                variant="primary"
                disabled={k.source === "upload" ? !k.file : !k.clauses.length}
                onClick={() => { sendContract(p.id, STUDIO.owner); toast(`Sent. ${c.contact} can sign it in their account.`); }}
              >
                Send to {c.contact.split(" ")[0]} for signature
              </Button>
            )}
          </div>
        }
      />

      {!locked && (
        <Section label="01 · Choose how to create it">
          <div className="grid gap-2.5 md:grid-cols-3" role="radiogroup" aria-label="Contract source">
            {OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={source === o.id}
                onClick={() => {
                  setTab(o.id);
                  if (o.id === "template") updateContract(p.id, { source: "template", clauses: SECTORS[p.sector].clauses, file: undefined });
                }}
                className={cx("flex flex-col gap-1.5 rounded-xl border p-4 text-left transition", source === o.id ? "border-ink bg-raise" : "border-line bg-card hover:border-line2")}
              >
                <b className="text-[14px]">{o.title}</b>
                <span className="text-[12.5px] leading-relaxed text-mute">{o.body}</span>
              </button>
            ))}
          </div>
        </Section>
      )}

      {!locked && source === "upload" && (
        <Section label="02 · Your PDF">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) upload(f); }}
            className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line2 bg-card px-6 py-10 text-center"
          >
            <p className="text-[15px] font-semibold">{k.file ? k.file.name : "Drop your contract PDF here"}</p>
            <p className="text-[12.5px] text-mute">{k.file ? `${Math.round(k.file.size / 1024)} KB · the client sees it exactly as uploaded` : "Up to 1.5 MB. A signature certificate is added when the client signs."}</p>
            <Button onClick={() => fileRef.current?.click()}>{k.file ? "Replace PDF" : "Choose PDF"}</Button>
            <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(f); }} />
          </div>
        </Section>
      )}

      {!locked && source === "ai" && (
        <Section label="02 · Tell Claude about the deal">
          <div className="flex flex-col gap-3 rounded-xl border border-line bg-card p-5">
            <label htmlFor="notes" className="sr-only">Instructions for the contract</label>
            <textarea id="notes" rows={4} value={notes} onChange={(e) => setInstructions(e.target.value)} className="w-full resize-y rounded-lg border border-line bg-panel p-3 text-base leading-relaxed sm:text-[14px]" />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12px] text-faint">Claude uses only these notes plus the project&apos;s fee, dates and payment plan. Review every clause before sending.</p>
              <Button variant="primary" onClick={draft} disabled={busy || !notes.trim()}>{busy ? "Drafting…" : k.source === "ai" && k.clauses.length ? "✦ Redraft with AI" : "✦ Draft contract"}</Button>
            </div>
          </div>
        </Section>
      )}

      {!locked && source !== "upload" && k.source !== "upload" && k.clauses.length > 0 && (
        <Section label={source === "ai" ? "03 · Edit the clauses" : "02 · Edit the clauses"} action={<Button variant="ghost" onClick={() => updateContract(p.id, { clauses: [...k.clauses, { title: "New clause", body: "" }] })}>+ Add clause</Button>}>
          <div className="flex flex-col gap-2">
            {k.clauses.map((cl, i) => (
              <div key={i} className="grid gap-2 rounded-xl border border-line bg-card p-3 sm:grid-cols-[28px_minmax(0,0.8fr)_minmax(0,2fr)_auto] sm:items-start">
                <span className="pt-2 text-[12px] text-faint tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <label className="sr-only" htmlFor={`ct-${i}`}>Clause title</label>
                <input id={`ct-${i}`} value={cl.title} onChange={(e) => setClause(i, "title", e.target.value)} className="min-h-9 rounded-lg border border-line bg-panel px-3 text-base font-semibold sm:text-[13px]" />
                <label className="sr-only" htmlFor={`cb-${i}`}>Clause text</label>
                <textarea id={`cb-${i}`} rows={2} value={cl.body} onChange={(e) => setClause(i, "body", e.target.value)} className="w-full resize-y rounded-lg border border-line bg-panel px-3 py-2 text-base leading-relaxed sm:text-[13px]" />
                <Button variant="ghost" aria-label={`Remove ${cl.title}`} onClick={() => updateContract(p.id, { clauses: k.clauses.filter((_, j) => j !== i) })}>Remove</Button>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section label={locked ? "Signed contract" : "Preview · what the client sees"}>
        {k.source === "upload" && !k.file ? (
          <p className="text-[13px] text-mute">Upload a PDF to preview it.</p>
        ) : (
          <ContractDoc p={p} c={c} />
        )}
      </Section>
      {!locked && <Label as="p" className="text-faint">Edits save as you type.</Label>}
    </>
  );
}
