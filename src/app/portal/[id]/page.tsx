"use client";

import Link from "next/link";
import { Journey } from "@/components/journey";
import { useToast } from "@/components/toast";
import { Button, ButtonLink, PageHead, Pill, Section, Stat } from "@/components/ui";
import { addDays, formatDate, isoDate, parseDate, pendingApprovals, progress, stageIndex, stageName } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useProject } from "./portal-shell";

/** Weekly review calls happen on Fridays at 4 PM. */
function nextFriday(today: string) {
  const d = parseDate(today).getDay();
  return addDays(today, (5 - d + 7) % 7 || 7);
}

export default function PortalHome() {
  const p = useProject();
  const toast = useToast();
  const waiting = pendingApprovals(p);
  const base = `/portal/${p.id}`;
  const next = p.tasks.find((t) => t.status !== "done");
  const deposit = p.invoices[0];
  const steps = [
    { title: "Sign the contract", done: !!p.signedAt, href: `${base}/contract` },
    { title: "Read the welcome document", done: !!p.signedAt, href: `${base}/welcome` },
    { title: "Pay the deposit", done: !!deposit?.paidAt, href: `${base}/invoices` },
    { title: "Approve the first item", done: p.approvals.some((a) => a.state !== "pending"), href: `${base}/approvals` },
  ];

  return (
    <>
      <PageHead
        title="Client Portal"
        sub={`Everything for ${p.client.company}'s ${p.title.toLowerCase()} in one place: status, files, approvals and direct access to ${STUDIO.name}. Bookmark this page and come back any time.`}
      />

      <Section label="Project at a glance">
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Status" value={p.completedAt ? "Complete" : waiting.length ? "Waiting on you" : "On track"} sub={`${stageName(p)} · ${progress(p)}% done`} />
          <Stat label="Next milestone" value={next ? `${next.title}, ${formatDate(next.due)}` : `Launch, ${formatDate(p.launchDate)}`} />
          <Stat label="Next review call" value={`${formatDate(nextFriday(isoDate()))}, 4:00 PM`} sub={`With ${p.lead}`} />
        </div>
        <div className="pt-2"><Journey current={stageIndex(p)} /></div>
      </Section>

      <Section label="Quick actions">
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={`${base}/approvals`} variant={waiting.length ? "primary" : "default"}>Approve items{waiting.length ? ` (${waiting.length})` : ""}</ButtonLink>
          <ButtonLink href={`${base}/files`}>View deliverables</ButtonLink>
          <ButtonLink href={`${base}/tracker`}>Project tracker</ButtonLink>
          <ButtonLink href={`${base}/invoices`}>Invoices</ButtonLink>
          <Button onClick={() => toast(`Message sent to ${p.lead}. (Demo)`)}>Message the team</Button>
        </div>
      </Section>

      <Section label="Getting started">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {steps.map((s) => (
            <Link key={s.title} href={s.href} className="flex min-h-24 flex-col justify-between gap-3 rounded-xl border border-line bg-card p-4 transition hover:border-line2">
              <span className="text-[14px] font-semibold leading-snug">{s.title}</span>
              <span>{s.done ? <Pill tone="solid">Done</Pill> : <Pill>To do</Pill>}</span>
            </Link>
          ))}
        </div>
      </Section>

      {p.updates[0] && (
        <Section label="Latest update">
          <div className="rounded-xl border border-line bg-card p-5">
            <p className="text-[15px] leading-relaxed">{p.updates[0].text}</p>
            <p className="mt-3 text-[12px] text-mute">{p.lead}, {formatDate(p.updates[0].date)}</p>
          </div>
        </Section>
      )}
    </>
  );
}
