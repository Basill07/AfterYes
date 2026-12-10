"use client";

import { Journey } from "@/components/journey";
import { Bar, ButtonLink, Card, PageHead } from "@/components/ui";
import { formatDate, pendingApprovals, progress, stageIndex } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useProject } from "./portal-shell";

export default function PortalHome() {
  const p = useProject();
  const waiting = pendingApprovals(p);
  const base = `/portal/${p.id}`;
  const first = p.client.contact.split(" ")[0];
  return (
    <>
      <PageHead title={`Hi ${first}, welcome to your project`} sub={`${p.client.company} ${p.title.toLowerCase()}, with ${STUDIO.name}`} />
      <Card><Journey current={stageIndex(p)} /></Card>

      {!p.signedAt && (
        <Card className="flex flex-wrap items-center gap-4 border-acc">
          <div className="flex-1">
            <h2 className="text-lg font-semibold">First, sign the agreement</h2>
            <p className="text-mute">It takes a minute. The project starts once it is signed.</p>
          </div>
          <ButtonLink href={`${base}/contract`} variant="accent">Read and sign</ButtonLink>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold">What we need from you</h2>
          {waiting.length ? (
            <>
              <p className="mt-1 text-mute">{waiting.length} item{waiting.length === 1 ? " is" : "s are"} waiting for your approval.</p>
              <ButtonLink href={`${base}/approvals`} variant="accent" className="mt-4">Review now</ButtonLink>
            </>
          ) : (
            <p className="mt-1 text-mute">Nothing right now. We will let you know.</p>
          )}
        </Card>
        <Card>
          <h2 className="text-lg font-semibold">{p.completedAt ? "Project complete" : "Next milestone"}</h2>
          <p className="mt-1 text-mute">{p.completedAt ? `Finished on ${formatDate(p.completedAt)}` : `Launch on ${formatDate(p.launchDate)}`}</p>
          <Bar value={progress(p)} className="mt-4" />
          <p className="mt-2 text-[13px] text-mute">{progress(p)}% of tasks done</p>
        </Card>
      </div>

      {p.updates[0] && (
        <Card>
          <h2 className="text-lg font-semibold">Latest update</h2>
          <p className="mt-2">{p.updates[0].text}</p>
          <p className="mt-2 text-[13px] text-mute">{p.lead}, {formatDate(p.updates[0].date)}</p>
        </Card>
      )}

      <Card>
        <h2 className="text-lg font-semibold">How we will work together</h2>
        <ol className="mt-2 divide-y divide-line">
          {[
            "Updates every Friday, here and by email",
            `Questions go to ${p.lead}, your project lead. We reply within one working day`,
            "Two rounds of changes are included for each design",
            "Approvals here keep the timeline on track",
          ].map((t, i) => (
            <li key={t} className="flex items-center gap-3 py-2.5">
              <span className="grid size-6 flex-none place-items-center rounded-full bg-accs text-xs font-semibold text-acc">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}
