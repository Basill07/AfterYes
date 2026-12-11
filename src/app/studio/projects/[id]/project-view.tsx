"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Journey } from "@/components/journey";
import { Kanban } from "@/components/project/kanban";
import { Table } from "@/components/table";
import { useToast } from "@/components/toast";
import { Button, ButtonLink, PageHead, Pill, Section, Skeleton, Stat } from "@/components/ui";
import { WeeklyUpdate } from "@/components/weekly-update";
import { daysBetween, formatDate, invoiceAmount, isoDate, longestWait, money, progress, stageIndex, stageName, unpaid } from "@/lib/logic";
import { SECTORS } from "@/lib/sectors";
import { useStore } from "@/lib/store";

export function ProjectView() {
  const { id } = useParams<{ id: string }>();
  const { ready, get, moveTask, requestApproval, complete } = useStore();
  const toast = useToast();
  const [title, setTitle] = useState("");
  if (!ready) return <Skeleton />;
  const p = get(id);
  if (!p)
    return <PageHead title="Project not found" sub={<>It may have been removed. <Link href="/studio" className="text-ink underline">Back to the studio</Link></>} />;
  const today = isoDate();
  const portal = `/portal/${p.id}`;
  const wait = longestWait(p);

  return (
    <>
      <PageHead
        title={p.client.company}
        sub={`${p.title} · ${SECTORS[p.sector].name} · ${p.client.contact}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(location.origin + portal);
                  toast("Client portal link copied.");
                } catch {
                  toast("Could not copy. The link is " + portal);
                }
              }}
            >
              Copy client link
            </Button>
            <ButtonLink href={portal} variant="primary">Open client portal</ButtonLink>
          </div>
        }
      />

      <Section label="Project at a glance">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Stage" value={stageName(p)} sub={`${progress(p)}% of tasks done`} />
          <Stat label="Waiting on client" value={wait ? `${wait} day${wait === 1 ? "" : "s"}` : "Nothing"} />
          <Stat label="Launch" value={formatDate(p.launchDate)} sub={`${Math.max(daysBetween(today, p.launchDate), 0)} days left`} />
          <Stat label="Unpaid" value={money(unpaid(p))} sub={`of ${money(p.total)}`} />
        </div>
        <div className="pt-2"><Journey current={stageIndex(p)} /></div>
      </Section>

      <Section label="Project tracker">
        <Kanban tasks={p.tasks} onMove={(tid, s) => moveTask(p.id, tid, s)} />
      </Section>

      <Section
        label="Approvals"
        action={
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim()) return;
              requestApproval(p.id, title.trim());
              toast(`Sent "${title.trim()}" to ${p.client.contact} for approval.`);
              setTitle("");
            }}
          >
            <label htmlFor="appr" className="sr-only">Item to approve</label>
            <input id="appr" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`e.g. ${SECTORS[p.sector].approvals[1]}`} className="min-h-9 w-44 rounded-full border border-line bg-card px-3.5 text-base sm:w-56 sm:text-[13px]" />
            <Button type="submit">Send for approval</Button>
          </form>
        }
      >
        <Table
          cols="minmax(0,1.6fr) minmax(0,1fr) minmax(0,1.6fr) 150px"
          head={["Item", "Sent on", "Client comment", "Status"]}
          empty="Nothing sent yet."
          rows={p.approvals.map((a) => {
            const w = daysBetween(a.sentAt, today);
            return {
              key: a.id,
              cells: [
                <b key="t" className="font-semibold">{a.title}</b>,
                <span key="d" className="text-mute">{formatDate(a.sentAt)}</span>,
                <span key="n" className="text-mute">{a.note ?? "—"}</span>,
                a.state === "approved" ? <Pill key="s" tone="solid">Approved</Pill> : a.state === "changes" ? <Pill key="s">Changes requested</Pill> : <Pill key="s" tone={w >= 4 ? "bad" : "warn"}>Waiting {w === 0 ? "· today" : `· ${w}d`}</Pill>,
              ],
            };
          })}
        />
      </Section>

      <Section label="Invoices">
        <Table
          cols="minmax(0,1fr) minmax(0,1.6fr) minmax(0,1fr) minmax(0,1fr) 110px"
          head={["Invoice", "For", "Due", "Amount", "Status"]}
          rows={p.invoices.map((i) => ({
            key: i.id,
            cells: [
              <b key="n" className="font-semibold">{i.number}</b>,
              <span key="l" className="text-mute">{i.label}, {i.percent}%</span>,
              <span key="d" className="text-mute">{i.paidAt ? `Paid ${formatDate(i.paidAt)}` : i.dueLabel ?? formatDate(i.due)}</span>,
              <span key="a" className="tabular-nums">{money(invoiceAmount(p, i))}</span>,
              i.paidAt ? <Pill key="s" tone="solid">Paid</Pill> : <Pill key="s">Open</Pill>,
            ],
          }))}
        />
      </Section>

      {!p.completedAt && (
        <Section label="Weekly update">
          <WeeklyUpdate project={p} />
        </Section>
      )}

      {p.updates.length > 0 && (
        <Section label="Updates sent">
          <ul className="flex flex-col">{p.updates.map((u) => <li key={u.id} className="border-b border-line py-3 text-[13px]"><span className="mr-3 text-faint">{formatDate(u.date)}</span>{u.text}</li>)}</ul>
        </Section>
      )}

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-card p-5">
        <div className="flex-1">
          <h2 className="font-sans text-[14px] font-semibold tracking-normal">{p.completedAt ? `Completed on ${formatDate(p.completedAt)}` : "Finish the project"}</h2>
          <p className="text-[13px] text-mute">{p.completedAt ? "The thank-you document is live in the client portal." : "Marks every task done and sends the thank-you document with review and referral asks."}</p>
        </div>
        {p.completedAt ? (
          <ButtonLink href={`${portal}/thanks`}>View thank-you</ButtonLink>
        ) : (
          <Button variant="primary" onClick={() => { complete(p.id); toast("Project complete. Thank-you sent."); }}>Mark complete</Button>
        )}
      </div>
    </>
  );
}
