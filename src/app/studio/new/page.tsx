"use client";

import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AccessChoice, AccessDetails } from "@/components/client-access";
import { StepsEditor } from "@/components/steps-editor";
import { Button, ButtonLink, Label, PageHead, Section, Skeleton, cx } from "@/components/ui";
import { createProject, defaultSteps, invoicePlan, isoDate, money, newClient, type Step } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { SECTOR_LIST } from "@/lib/sectors";
import { useStore } from "@/lib/store";
import type { Client, Project, SectorId } from "@/lib/types";

const input = "min-h-10 w-full rounded-lg border border-line bg-panel px-3 text-base text-ink sm:text-[14px]";

function Field({ id, label, children, className }: { id: string; label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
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
  const params = useSearchParams();
  const [clientId, setClientId] = useState(params.get("client") ?? "new");
  const [who, setWho] = useState({ company: "Juniper Yoga", contact: "Anika Rao", email: "anika@juniper.example" });
  const [access, setAccess] = useState<Client["access"]>("invite");
  const [f, setF] = useState({ title: "Booking website", sector: "web" as SectorId, total: 90000, startDate: isoDate(), lead: "Riya" });
  const [steps, setSteps] = useState<Step[]>(() => defaultSteps("web", isoDate(), "Riya", STUDIO.owner));
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState<{ p: Project; c: Client; isNew: boolean } | null>(null);

  const existing = clients.find((c) => c.id === clientId);
  const named = steps.filter((s) => s.title.trim());
  const valid = (existing || (who.company.trim() && who.contact.trim() && who.email.includes("@"))) && f.title.trim() && f.total > 0 && named.length > 0;

  function pickSector(id: SectorId) {
    setF((x) => ({ ...x, sector: id }));
    // Swap in the new sector's steps unless the studio already edited them.
    if (!touched) setSteps(defaultSteps(id, f.startDate, f.lead, STUDIO.owner));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    const c = existing ?? newClient(who.company.trim(), who.contact.trim(), who.email.trim(), access);
    if (!existing) addClient(c);
    const p = createProject({ ...f, clientId: c.id, steps: named }, seq);
    addProject(p);
    setDone({ p, c, isNew: !existing });
    document.querySelector("main")?.scrollTo({ top: 0 });
  }

  if (done)
    return (
      <>
        <PageHead title="Project created" sub={`${done.p.title} for ${done.c.company}: ${done.p.tasks.length} steps, 3 invoices and a draft contract.`} />
        {done.isNew && (
          <Section label={done.c.access === "password" ? "1 · Send the login details" : "1 · Send the invite"}>
            <div className="rounded-xl border border-line bg-card p-5"><AccessDetails c={done.c} /></div>
          </Section>
        )}
        <Section label={done.isNew ? "2 · Prepare the contract" : "Next · Prepare the contract"}>
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-ink bg-card p-5">
            <p className="flex-1 text-[14px] text-mute">Upload your own PDF, draft it with AI, or use the template. Then send it for e-signature.</p>
            <div className="flex gap-2">
              <ButtonLink href={`/studio/projects/${done.p.id}`}>Open project</ButtonLink>
              <ButtonLink href={`/studio/projects/${done.p.id}/contract`} variant="primary">Prepare contract</ButtonLink>
            </div>
          </div>
        </Section>
      </>
    );

  return (
    <form onSubmit={submit} className="flex flex-col gap-8">
      <PageHead title="New project" sub="Who it's for, what it is, and the steps to get there." />

      <Section label="1 · Client">
        <div className="flex flex-col gap-4 rounded-xl border border-line bg-card p-5">
          <Field id="client" label="Client" className="max-w-md">
            <select id="client" className={input} value={clientId} onChange={(e) => setClientId(e.target.value)}>
              <option value="new">+ New client</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.company} · {c.contact}</option>)}
            </select>
          </Field>
          {!existing && (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field id="company" label="Company"><input id="company" className={input} value={who.company} onChange={(e) => setWho({ ...who, company: e.target.value })} required /></Field>
                <Field id="contact" label="Contact person"><input id="contact" className={input} value={who.contact} onChange={(e) => setWho({ ...who, contact: e.target.value })} required /></Field>
                <Field id="email" label="Email"><input id="email" type="email" className={input} value={who.email} onChange={(e) => setWho({ ...who, email: e.target.value })} required /></Field>
              </div>
              <AccessChoice value={access} onChange={setAccess} />
            </>
          )}
        </div>
      </Section>

      <Section label="2 · Project">
        <div className="flex flex-col gap-4 rounded-xl border border-line bg-card p-5">
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Type of work">
            {SECTOR_LIST.map((s) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={f.sector === s.id}
                onClick={() => pickSector(s.id)}
                className={cx("rounded-full border px-3.5 py-1.5 text-[13px] transition", f.sector === s.id ? "border-ink bg-ink font-semibold text-bg" : "border-line2 text-mute hover:text-ink")}
              >
                {s.name}
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field id="title" label="Project name"><input id="title" className={input} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} required /></Field>
            <Field id="total" label="Total fee (₹)"><input id="total" type="number" min={1000} step={1000} className={input} value={f.total} onChange={(e) => setF({ ...f, total: Number(e.target.value) })} required /></Field>
            <Field id="lead" label="Project lead"><input id="lead" className={input} value={f.lead} onChange={(e) => setF({ ...f, lead: e.target.value })} /></Field>
            <Field id="start" label="Start date"><input id="start" type="date" className={input} value={f.startDate} onChange={(e) => setF({ ...f, startDate: e.target.value })} required /></Field>
          </div>
        </div>
      </Section>

      <Section label="3 · Steps and estimated dates" action={touched && <Button type="button" variant="ghost" onClick={() => { setSteps(defaultSteps(f.sector, f.startDate, f.lead, STUDIO.owner)); setTouched(false); }}>Reset to suggested</Button>}>
        <div className="rounded-xl border border-line bg-card p-5">
          <StepsEditor steps={steps} onChange={(s) => { setSteps(s); setTouched(true); }} start={f.startDate} lead={f.lead} />
        </div>
      </Section>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-card p-5">
        <p className="flex-1 text-[13px] text-mute">
          {named.length} steps · invoices of {invoicePlan(f.total, f.startDate, named, seq).map((i) => money(i.amount)).join(", ")} · draft contract
        </p>
        <Button type="submit" variant="primary" disabled={!valid}>Create project</Button>
      </div>
    </form>
  );
}
