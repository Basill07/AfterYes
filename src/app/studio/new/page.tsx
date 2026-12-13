"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useToast } from "@/components/toast";
import { Button, Label, PageHead, Section, Skeleton, cx } from "@/components/ui";
import { addDays, createProject, formatDate, invoicePlan, isoDate, money, newClient } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { SECTOR_LIST, SECTORS } from "@/lib/sectors";
import { useStore } from "@/lib/store";
import type { SectorId } from "@/lib/types";

const input = "min-h-10 w-full rounded-lg border border-line bg-panel px-3 text-base text-ink sm:text-[14px]";

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id}><Label as="span">{label}</Label></label>
      {children}
    </div>
  );
}

export default function NewProject() {
  // Dates depend on "today", so the form renders only in the browser.
  return useStore().ready ? <NewProjectForm /> : <Skeleton />;
}

function NewProjectForm() {
  const { addProject, addClient, clients, seq } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [clientId, setClientId] = useState(params.get("client") ?? "new");
  const [f, setF] = useState({
    company: "Juniper Yoga",
    contact: "Anika Rao",
    email: "anika@juniper.example",
    title: "Booking website",
    sector: "web" as SectorId,
    total: 90000,
    startDate: isoDate(),
    weeks: 6,
    lead: "Riya",
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const pack = SECTORS[f.sector];
  const existing = clients.find((c) => c.id === clientId);
  const valid = (existing || (f.company.trim() && f.contact.trim() && f.email.includes("@"))) && f.title.trim() && f.total > 0 && f.weeks > 0;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    const c = existing ?? newClient(f.company.trim(), f.contact.trim(), f.email.trim());
    if (!existing) addClient(c);
    const p = createProject({ ...f, clientId: c.id, owner: STUDIO.owner }, seq);
    addProject(p);
    toast(existing ? `${f.title} added to ${c.company}'s account. Next: the contract.` : `${c.company} is invited and the project is set up. Next: the contract.`);
    router.push(`/studio/projects/${p.id}/contract`);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <PageHead title="New project" sub="Fill this in once. AfterYes sets up the tracker, invoices and a draft contract, and adds the project to the client's account." />

      <Section label="01 · Sector">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5" role="radiogroup" aria-label="Sector">
          {SECTOR_LIST.map((s) => (
            <button
              type="button"
              role="radio"
              aria-checked={f.sector === s.id}
              key={s.id}
              onClick={() => set("sector", s.id)}
              className={cx(
                "flex flex-col gap-1 rounded-xl border p-4 text-left transition",
                f.sector === s.id ? "border-ink bg-raise" : "border-line bg-card hover:border-line2",
              )}
            >
              <b className="text-[13px]">{s.name}</b>
              <span className="text-[12px] text-mute">{s.blurb}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section label="02 · Client">
        <div className="flex flex-col gap-4 rounded-xl border border-line bg-card p-5">
          <Field id="client" label="Client account">
            <select id="client" className={input} value={clientId} onChange={(e) => setClientId(e.target.value)}>
              <option value="new">New client (sends an invite)</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.company} · {c.contact}</option>)}
            </select>
          </Field>
          {!existing && (
            <div className="grid gap-4 sm:grid-cols-3">
              <Field id="company" label="Client company"><input id="company" className={input} value={f.company} onChange={(e) => set("company", e.target.value)} required /></Field>
              <Field id="contact" label="Contact person"><input id="contact" className={input} value={f.contact} onChange={(e) => set("contact", e.target.value)} required /></Field>
              <Field id="email" label="Contact email"><input id="email" type="email" className={input} value={f.email} onChange={(e) => set("email", e.target.value)} required /></Field>
            </div>
          )}
        </div>
      </Section>

      <Section label="03 · Project">
        <div className="grid gap-4 rounded-xl border border-line bg-card p-5 sm:grid-cols-2 lg:grid-cols-5">
          <Field id="title" label="Project name"><input id="title" className={input} value={f.title} onChange={(e) => set("title", e.target.value)} required /></Field>
          <Field id="total" label="Total fee (₹)"><input id="total" type="number" min={1000} step={1000} className={input} value={f.total} onChange={(e) => set("total", Number(e.target.value))} required /></Field>
          <Field id="lead" label="Project lead"><input id="lead" className={input} value={f.lead} onChange={(e) => set("lead", e.target.value)} /></Field>
          <Field id="start" label="Start date"><input id="start" type="date" className={input} value={f.startDate} onChange={(e) => set("startDate", e.target.value)} required /></Field>
          <Field id="weeks" label="Length in weeks"><input id="weeks" type="number" min={1} max={52} className={input} value={f.weeks} onChange={(e) => set("weeks", Number(e.target.value))} required /></Field>
        </div>
      </Section>

      <Section label="04 · What AfterYes will create">
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-line bg-card p-5">
          <h2 className="text-[13px] font-semibold">Milestones</h2>
          <ol className="mt-3 flex flex-col gap-2 text-[13px] text-mute">
            {pack.milestones.map((m, i) => (
              <li key={m} className="flex justify-between gap-3">
                <span>{i + 1}. {m}</span>
                <span className="whitespace-nowrap text-mute">{formatDate(addDays(f.startDate, Math.round(((i + 1) * f.weeks * 7) / pack.milestones.length)))}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-xl border border-line bg-card p-5">
          <h2 className="text-[13px] font-semibold">Confirmations to ask for</h2>
          <ul className="mt-3 flex flex-col gap-2 text-[13px] text-mute">{pack.approvals.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
        <div className="rounded-xl border border-line bg-card p-5">
          <h2 className="text-[13px] font-semibold">Invoices</h2>
          <ul className="mt-3 flex flex-col gap-2 text-[13px] text-mute">
            {invoicePlan(f.total, f.startDate, f.weeks, seq).map((i) => (
              <li key={i.number} className="flex justify-between gap-3"><span>{i.label}</span><span className="whitespace-nowrap tabular-nums">{money(i.amount)}</span></li>
            ))}
          </ul>
        </div>
      </div>
      </Section>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-card p-5">
        <div className="flex-1">
          <h2 className="text-[14px] font-semibold">Ready to send</h2>
          <p className="text-[13px] text-mute">{pack.milestones.length} tasks, 3 invoices and a draft contract. Next you choose: upload your own PDF, draft it with AI, or use the {pack.name.toLowerCase()} template.{existing ? "" : ` ${f.contact || "The client"} gets an invite link to their account.`}</p>
        </div>
        <Button type="submit" variant="primary" disabled={!valid}>Create project and contract</Button>
      </div>
    </form>
  );
}
