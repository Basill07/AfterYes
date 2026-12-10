"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Journey } from "@/components/journey";
import { Kanban } from "@/components/project/kanban";
import { useToast } from "@/components/toast";
import { Button, ButtonLink, Card, PageHead, Skeleton, Tag } from "@/components/ui";
import { WeeklyUpdate } from "@/components/weekly-update";
import { daysBetween, formatDate, invoiceAmount, isoDate, money, stageIndex } from "@/lib/logic";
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
    return (
      <Card>
        <h1 className="text-2xl font-bold">Project not found</h1>
        <p className="mt-2 text-mute">It may have been removed. <Link href="/studio" className="text-acc underline">Back to the dashboard</Link></p>
      </Card>
    );
  const today = isoDate();
  const portal = `/portal/${p.id}`;

  return (
    <>
      <PageHead
        title={p.client.company}
        sub={<>{p.title} · <Tag>{SECTORS[p.sector].name}</Tag> · Launch {formatDate(p.launchDate)}</>}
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
      <Card><Journey current={stageIndex(p)} /></Card>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Tracker</h2>
        <Kanban tasks={p.tasks} onMove={(tid, s) => moveTask(p.id, tid, s)} />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold">Approvals</h2>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim()) return;
              requestApproval(p.id, title.trim());
              toast(`Sent "${title.trim()}" to ${p.client.contact} for approval.`);
              setTitle("");
            }}
          >
            <label htmlFor="appr" className="sr-only">Item to approve</label>
            <input id="appr" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`For example, ${SECTORS[p.sector].approvals[1]}`} className="min-h-10 flex-1 rounded-xl border border-line bg-card px-3 text-base sm:text-sm" />
            <Button type="submit">Send</Button>
          </form>
          <ul className="mt-3 divide-y divide-line">
            {p.approvals.map((a) => {
              const wait = daysBetween(a.sentAt, today);
              return (
                <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span><b>{a.title}</b>{a.note && <span className="block text-[13px] text-mute">“{a.note}”</span>}</span>
                  {a.state === "approved" ? <Tag tone="ok">Approved</Tag> : a.state === "changes" ? <Tag tone="accent">Changes asked</Tag> : <Tag tone={wait >= 4 ? "bad" : "warn"}>Waiting {wait === 0 ? "since today" : `${wait} day${wait === 1 ? "" : "s"}`}</Tag>}
                </li>
              );
            })}
            {!p.approvals.length && <li className="py-3 text-sm text-mute">Nothing sent yet.</li>}
          </ul>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold">Invoices</h2>
          <ul className="mt-3 divide-y divide-line">
            {p.invoices.map((i) => (
              <li key={i.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span><b>{i.number}</b> <span className="text-mute">{i.label}</span></span>
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <span className="tabular-nums">{money(invoiceAmount(p, i))}</span>
                  {i.paidAt ? <Tag tone="ok">Paid</Tag> : <Tag>{i.dueLabel ?? `Due ${formatDate(i.due)}`}</Tag>}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {!p.completedAt && <WeeklyUpdate project={p} />}

      {p.updates.length > 0 && (
        <Card>
          <h2 className="text-lg font-semibold">Updates sent</h2>
          <ul className="mt-2 divide-y divide-line">{p.updates.map((u) => <li key={u.id} className="py-3 text-sm"><span className="text-mute">{formatDate(u.date)}</span> · {u.text}</li>)}</ul>
        </Card>
      )}

      <Card className="flex flex-wrap items-center gap-4">
        <div className="flex-1">
          <h2 className="text-[15px] font-semibold">{p.completedAt ? `Completed on ${formatDate(p.completedAt)}` : "Finish the project"}</h2>
          <p className="text-[13px] text-mute">{p.completedAt ? "The thank-you page is live in the client portal." : "Marks every task done and sends the thank-you page with review and referral asks."}</p>
        </div>
        {p.completedAt ? (
          <ButtonLink href={`${portal}/thanks`}>View thank-you page</ButtonLink>
        ) : (
          <Button variant="primary" onClick={() => { complete(p.id); toast("Project complete. Thank-you page sent."); }}>Mark complete</Button>
        )}
      </Card>
    </>
  );
}
