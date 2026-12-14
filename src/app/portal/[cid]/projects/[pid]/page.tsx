"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ContractStatus } from "@/components/contract-doc";
import { Journey } from "@/components/journey";
import { Timeline } from "@/components/project/timeline";
import { ProgressFeed } from "@/components/progress";
import { Table } from "@/components/table";
import { ButtonLink, PageHead, Pill, Section, Stat } from "@/components/ui";
import { daysBetween, formatDate, isoDate, money, pendingConfirms, progress, stageIndex, stageName, unpaidOf } from "@/lib/logic";
import { SECTORS } from "@/lib/sectors";
import { useStore } from "@/lib/store";
import { ClientGate, useClient } from "../../portal-shell";
import { ThanksDoc } from "./thanks-section";

function ClientProject() {
  const c = useClient();
  const { pid } = useParams<{ pid: string }>();
  const { data, project } = useStore();
  const p = project(pid);
  const base = `/portal/${c.id}`;
  if (!p || p.clientId !== c.id) return <PageHead title="Project not found" sub={<Link href={base} className="underline">Back to your account</Link>} />;
  const waiting = pendingConfirms(data.messages, p.id);

  return (
    <>
      <PageHead
        title={p.title}
        sub={`${SECTORS[p.sector].name} · Led by ${p.lead} · ${formatDate(p.startDate)} to ${formatDate(p.launchDate)}`}
        action={
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`${base}/requests?kind=change&project=${p.id}`}>Request a change</ButtonLink>
            <ButtonLink href={`${base}/messages`} variant="primary">Message {p.lead}</ButtonLink>
          </div>
        }
      />

      {p.contract.status === "sent" && (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-ink bg-card p-5">
          <div className="flex-1">
            <h2 className="font-sans text-[15px] font-semibold tracking-normal">Your contract is ready to sign</h2>
            <p className="text-[13px] text-mute">Work starts once it is signed and the deposit is paid.</p>
          </div>
          <ButtonLink href={`${base}/contracts/${p.id}`} variant="primary">Review and sign</ButtonLink>
        </div>
      )}

      <Section label="Project at a glance">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Status" value={p.completedAt ? "Complete" : waiting.length ? "Waiting on you" : stageName(data, p)} sub={`${progress(p)}% of tasks done`} />
          <Stat label="Due" value={formatDate(p.launchDate)} sub={p.completedAt ? "Delivered" : `${Math.max(daysBetween(isoDate(), p.launchDate), 0)} days left`} />
          <Stat label="Contract" value={p.contract.status === "draft" ? "Being prepared" : <ContractStatus p={p} />} sub={p.contract.status === "draft" ? "The studio will send it soon" : <Link href={`${base}/contracts/${p.id}`} className="underline underline-offset-4">View contract</Link>} />
          <Stat label="To pay" value={money(unpaidOf(p))} sub={`of ${money(p.total)}`} />
        </div>
        <div className="pt-2"><Journey current={stageIndex(data, p)} /></div>
      </Section>

      {waiting.length > 0 && (
        <Section label="Waiting for your confirmation">
          <div className="flex flex-wrap gap-2">
            {waiting.map((m) => <ButtonLink key={m.id} href={`${base}/messages`}>{m.confirm!.title} <Pill tone="warn">{daysBetween(m.at, isoDate()) || "today"}{daysBetween(m.at, isoDate()) ? "d" : ""}</Pill></ButtonLink>)}
          </div>
        </Section>
      )}

      {p.completedAt && <ThanksDoc p={p} c={c} />}

      <Section label="Steps and dates">
        <Timeline tasks={p.tasks} />
      </Section>

      <Section label="Progress reports">
        <ProgressFeed p={p} empty="The first report arrives after kick-off." />
      </Section>



      <Section label="Invoices" action={<Link href={`${base}/invoices`} className="text-[12px] text-mute hover:text-ink">All invoices →</Link>}>
        <Table
          cols="minmax(0,1fr) minmax(0,1.6fr) minmax(0,1fr) minmax(0,1fr) 110px"
          head={["Invoice", "For", "Due", "Amount", "Status"]}
          rows={p.invoices.map((i) => ({
            key: i.id,
            cells: [
              <Link key="n" href={`${base}/invoices?i=${i.id}`} className="font-semibold hover:underline">{i.number}</Link>,
              <span key="l" className="text-mute">{i.label}</span>,
              <span key="d" className="text-mute">{i.paidAt ? `Paid ${formatDate(i.paidAt)}` : i.dueLabel ?? formatDate(i.due)}</span>,
              <span key="a" className="tabular-nums">{money(i.amount)}</span>,
              i.paidAt ? <Pill key="s" tone="solid">Paid</Pill> : <Pill key="s">Open</Pill>,
            ],
          }))}
        />
      </Section>
    </>
  );
}

export default function Page() {
  return (
    <ClientGate>
      <ClientProject />
    </ClientGate>
  );
}
