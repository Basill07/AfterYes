"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Table } from "@/components/table";
import { Bar, ButtonLink, Label, PageHead, Pill, Section, Skeleton, Stat } from "@/components/ui";
import { clientOf, formatDate, formatWhen, health, longestWait, money, openRequests, pendingConfirms, progress, quotesWaiting, stageName, unpaidOf } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function Row({ href, kind, title, sub, right }: { href: string; kind: string; title: string; sub: string; right: ReactNode }) {
  return (
    <Link href={href} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-line py-3.5 transition hover:bg-card/60">
      <div className="min-w-0">
        <Label as="p">{kind}</Label>
        <p className="mt-1 truncate text-[14px] font-semibold">{title}</p>
        <p className="truncate text-[12.5px] text-mute">{sub}</p>
      </div>
      {right}
    </Link>
  );
}

export default function Dashboard() {
  const { ready, data } = useStore();
  if (!ready) return <Skeleton />;
  const active = data.projects.filter((p) => !p.completedAt);
  const owed = data.projects.reduce((s, p) => s + unpaidOf(p), 0);
  const requests = openRequests(data);
  const changes = data.messages.filter((m) => m.confirm?.state === "changes");
  const unsigned = data.projects.filter((p) => p.contract.status !== "signed");
  const confirms = pendingConfirms(data.messages);
  const name = (cid: string) => data.clients.find((c) => c.id === cid)?.company ?? "";

  const inbox = [
    ...requests.map((r) => ({ at: r.at, el: <Row key={r.id} href={`/studio/requests?r=${r.id}`} kind={`${r.kind === "change" ? "Change request" : "New project request"} · ${name(r.clientId)}`} title={r.title} sub={r.details} right={<Pill tone="warn">Quote it</Pill>} /> })),
    ...changes.map((m) => ({ at: m.confirm!.resolvedAt ?? m.at, el: <Row key={m.id} href={`/studio/clients/${m.clientId}`} kind={`Changes requested · ${name(m.clientId)}`} title={m.confirm!.title} sub={`“${m.confirm!.note}”`} right={<Pill>Reply</Pill>} /> })),
    ...unsigned.filter((p) => p.contract.status === "draft").map((p) => ({ at: p.startDate, el: <Row key={p.id} href={`/studio/projects/${p.id}/contract`} kind={`Contract to send · ${name(p.clientId)}`} title={p.title} sub="Upload your own PDF or draft one with AI." right={<Pill tone="warn">Draft</Pill>} /> })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  return (
    <>
      <PageHead
        title="Studio"
        sub={`${greeting()}, ${STUDIO.owner}. ${requests.length} new request${requests.length === 1 ? "" : "s"} to quote, ${confirms.length} confirmation${confirms.length === 1 ? "" : "s"} waiting on clients.`}
      />

      <Section label="Studio at a glance">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Clients" value={data.clients.length} sub={`${data.clients.filter((c) => !c.joinedAt).length} invite pending`} />
          <Stat label="Active projects" value={active.length} sub={`${unsigned.length} contract${unsigned.length === 1 ? "" : "s"} unsigned`} />
          <Stat label="Quotes out" value={quotesWaiting(data).length} sub={`${requests.length} request${requests.length === 1 ? "" : "s"} to quote`} />
          <Stat label="Unpaid" value={money(owed)} />
        </div>
      </Section>

      <Section label="Quick actions">
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/studio/new" variant="primary">New project</ButtonLink>
          <ButtonLink href="/studio/clients?invite=1">Invite a client</ButtonLink>
          <ButtonLink href="/studio/requests">Requests and quotes</ButtonLink>
          <ButtonLink href="/portal/lumen">Preview a client account</ButtonLink>
        </div>
      </Section>

      <div className="grid gap-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Section label={`Inbox · ${inbox.length}`}>
          <div className="flex flex-col border-t border-line">{inbox.map((x) => x.el)}</div>
          {!inbox.length && <p className="text-[13px] text-mute">Nothing new.</p>}
        </Section>
        <Section label="Waiting on clients">
          <div className="flex flex-col border-t border-line">
            {[...confirms.map((m) => ({ at: m.at, el: <Row key={m.id} href={`/studio/clients/${m.clientId}`} kind={`Confirmation · ${name(m.clientId)}`} title={m.confirm!.title} sub={`Sent ${formatWhen(m.at)}`} right={<Pill tone="warn">Waiting</Pill>} /> })),
              ...unsigned.filter((p) => p.contract.status === "sent").map((p) => ({ at: p.contract.sentAt ?? "", el: <Row key={p.id} href={`/studio/projects/${p.id}/contract`} kind={`Contract · ${name(p.clientId)}`} title={p.title} sub={`Sent ${formatDate(p.contract.sentAt ?? "")}`} right={<Pill tone="warn">To sign</Pill>} /> })),
              ...quotesWaiting(data).map((r) => ({ at: r.quote!.sentAt, el: <Row key={r.id} href={`/studio/requests?r=${r.id}`} kind={`Quote · ${name(r.clientId)}`} title={r.title} sub={`Sent ${formatWhen(r.quote!.sentAt)}`} right={<Pill>Sent</Pill>} /> }))]
              .sort((a, b) => a.at.localeCompare(b.at))
              .map((x) => x.el)}
          </div>
        </Section>
      </div>

      <Section label="Projects">
        <Table
          cols="minmax(0,2fr) minmax(0,1fr) minmax(0,1.2fr) minmax(0,1fr) 150px"
          head={["Project", "Stage", "Progress", "Unpaid", "Waiting on client"]}
          rows={data.projects.map((p) => {
            const w = longestWait(data, p);
            return {
              key: p.id,
              cells: [
                <Link key="c" href={`/studio/projects/${p.id}`} className="block hover:underline">
                  <b className="font-semibold">{clientOf(data, p).company}</b>
                  <span className="block text-[12px] text-mute">{p.title}</span>
                </Link>,
                stageName(data, p),
                <span key="p" className="flex items-center gap-2.5"><Bar value={progress(p)} className="w-20" /><span className="text-[12px] text-mute tabular-nums">{progress(p)}%</span></span>,
                <span key="u" className="tabular-nums text-mute">{money(unpaidOf(p))}</span>,
                p.completedAt ? <Pill key="w" tone="solid">Complete</Pill> : w > 0 ? <Pill key="w" tone={health(data, p) === "at-risk" ? "bad" : "warn"}>{w} day{w === 1 ? "" : "s"}</Pill> : <Pill key="w" tone="ok">On track</Pill>,
              ],
            };
          })}
        />
      </Section>
      <p className="text-[12px] text-faint">All names and numbers here are sample data.</p>
    </>
  );
}
