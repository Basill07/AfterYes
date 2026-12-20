"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { StepsEditor } from "@/components/steps-editor";
import { ContractStatus, DownloadContract, contractSourceLabel } from "@/components/contract-doc";
import { Journey } from "@/components/journey";
import { Kanban } from "@/components/project/kanban";
import { ProgressFeed, UpdateComposer } from "@/components/progress";
import { Table } from "@/components/table";
import { useToast } from "@/components/toast";
import { WrapUpStudio } from "@/components/wrap-up";
import { Button, ButtonLink, Label, PageHead, Pill, Section, Skeleton, Stat } from "@/components/ui";
import { type Step, clientOf, handoverOf, daysBetween, formatDate, formatStamp, isoDate, longestWait, money, progress, stageIndex, stageName, unpaidOf } from "@/lib/logic";
import { SECTORS } from "@/lib/sectors";
import { useStore } from "@/lib/store";

export function ProjectView() {
  const { id } = useParams<{ id: string }>();
  const { ready, data, project, moveTask, complete, setSteps } = useStore();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Step[]>([]);
  if (!ready) return <Skeleton />;
  const p = project(id);
  if (!p) return <PageHead title="Project not found" sub={<>It may have been removed. <Link href="/studio" className="text-ink underline">Back to the studio</Link></>} />;
  const c = clientOf(data, p);
  const wait = longestWait(data, p);
  const k = p.contract;
  const from = p.fromRequest ? data.requests.find((r) => r.id === p.fromRequest) : undefined;

  return (
    <>
      <PageHead
        title={p.title}
        sub={<><Link href={`/studio/clients/${c.id}`} className="text-ink underline-offset-4 hover:underline">{c.company}</Link> · {SECTORS[p.sector].name} · led by {p.lead}{from ? ` · started from a client request` : ""}</>}
        action={
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`/studio/clients/${c.id}`}>Chat with {c.contact.split(" ")[0]}</ButtonLink>
            <ButtonLink href={`/portal/${c.id}/projects/${p.id}`} variant="primary">View as client</ButtonLink>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-5 rounded-xl border border-line bg-card p-5">
        <div className="flex min-w-60 flex-1 flex-col gap-1">
          <Label as="p">Contract · {contractSourceLabel(p)}</Label>
          <div className="flex items-center gap-2.5">
            <h2 className="font-sans text-[16px] font-semibold tracking-normal">
              {k.status === "signed" ? `Signed by ${k.signature?.name}` : k.status === "sent" ? `Sent ${formatDate(k.sentAt ?? "")}, waiting for ${c.contact.split(" ")[0]}` : "Not sent yet"}
            </h2>
            <ContractStatus p={p} />
          </div>
          <p className="text-[12.5px] text-mute">
            {k.status === "signed" && k.signature ? `${formatStamp(k.signature.at)} · ${k.signature.method} signature · SHA-256 ${k.signature.hash.slice(0, 12)}…` : k.status === "draft" ? "Upload your own PDF, use the sector template, or have Claude draft it from your notes." : "The client signs in their account with a drawn or typed signature."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {k.status !== "draft" && <DownloadContract p={p} c={c} />}
          <ButtonLink href={`/studio/projects/${p.id}/contract`} variant={k.status === "draft" ? "primary" : "default"}>{k.status === "draft" ? "Prepare contract" : k.status === "sent" ? "Edit contract" : "View contract"}</ButtonLink>
        </div>
      </div>

      <Section label="Project at a glance">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Stage" value={stageName(data, p)} sub={`${progress(p)}% of tasks done`} />
          <Stat label="Waiting on client" value={wait ? `${wait} day${wait === 1 ? "" : "s"}` : "Nothing"} />
          <Stat label="Due" value={formatDate(p.launchDate)} sub={`${Math.max(daysBetween(isoDate(), p.launchDate), 0)} days left`} />
          <Stat label="Unpaid" value={money(unpaidOf(p))} sub={`of ${money(p.total)}`} />
        </div>
        <div className="pt-2"><Journey current={stageIndex(data, p)} /></div>
      </Section>

      <Section
        label="Steps and dates"
        action={!editing && <Button variant="ghost" onClick={() => { setDraft(p.tasks.map((t) => ({ id: t.id, title: t.title, owner: t.owner, due: t.due }))); setEditing(true); }}>Edit steps</Button>}
      >
        {editing ? (
          <div className="flex flex-col gap-4 rounded-xl border border-line bg-card p-5">
            <StepsEditor steps={draft} onChange={setDraft} start={p.startDate} lead={p.lead} />
            <div className="flex gap-2 border-t border-line pt-4">
              <Button variant="primary" onClick={() => { setSteps(p.id, draft); setEditing(false); toast(`Saved. ${c.contact.split(" ")[0]} sees the new dates.`); }}>Save steps</Button>
              <Button variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <Kanban tasks={p.tasks} onMove={(tid, s) => moveTask(p.id, tid, s)} />
        )}
      </Section>

      <Section label="Progress reports">
        <div className="flex flex-col gap-8">
          {!p.completedAt && <UpdateComposer p={p} />}
          <ProgressFeed p={p} />
        </div>
      </Section>

      <Section label="Invoices">
        <Table
          cols="minmax(0,1fr) minmax(0,1.8fr) minmax(0,1fr) minmax(0,1fr) 110px"
          head={["Invoice", "For", "Due", "Amount", "Status"]}
          rows={p.invoices.map((i) => ({
            key: i.id,
            cells: [
              <b key="n" className="font-semibold">{i.number}</b>,
              <span key="l" className="text-mute">{i.label}{i.fromRequest ? <span className="ml-2"><Pill tone="muted">From quote</Pill></span> : null}</span>,
              <span key="d" className="text-mute">{i.paidAt ? `Paid ${formatDate(i.paidAt)}` : i.dueLabel ?? formatDate(i.due)}</span>,
              <span key="a" className="tabular-nums">{money(i.amount)}</span>,
              i.paidAt ? <Pill key="s" tone="solid">Paid</Pill> : <Pill key="s">Open</Pill>,
            ],
          }))}
        />
      </Section>

      <Section label="Wrap-up">
        <WrapUpStudio p={p} c={c} />
      </Section>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-card p-5">
        <div className="flex-1">
          <h2 className="font-sans text-[14px] font-semibold tracking-normal">{p.completedAt ? `Completed on ${formatDate(p.completedAt)}` : "Finish the project"}</h2>
          <p className="text-[13px] text-mute">{p.completedAt ? "The thank-you document, handover checklist and support countdown are live in the client's account." : `Marks every task done, hands over the checklist, starts the ${handoverOf(p).supportDays}-day support period and asks for a testimonial in the chat.`}</p>
        </div>
        {p.completedAt ? (
          <ButtonLink href={`/portal/${c.id}/projects/${p.id}`}>View thank-you</ButtonLink>
        ) : (
          <Button variant="primary" onClick={() => { complete(p.id); toast("Project complete. Handover sent and testimonial requested."); }}>Mark complete</Button>
        )}
      </div>
    </>
  );
}
