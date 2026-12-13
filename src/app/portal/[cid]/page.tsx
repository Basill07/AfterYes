"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Gallery } from "@/components/gallery";
import { Bar, ButtonLink, Label, PageHead, Pill, Section } from "@/components/ui";
import { clientProjects, clientTodos, firstName, formatDate, formatWhen, money, progress, stageName } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";
import { ClientGate, useClient } from "./portal-shell";

function Todo({ href, kind, title, sub, cta }: { href: string; kind: string; title: string; sub: string; cta: string }) {
  return (
    <Link href={href} className="group flex flex-col justify-between gap-4 rounded-xl border border-line bg-card p-4 transition hover:border-line2">
      <div>
        <Label as="p">{kind}</Label>
        <p className="mt-1.5 text-[15px] leading-snug font-semibold">{title}</p>
        <p className="mt-0.5 text-[12.5px] text-mute">{sub}</p>
      </div>
      <span className="text-[12.5px] font-medium text-ink underline-offset-4 group-hover:underline">{cta} →</span>
    </Link>
  );
}

function PortalHome() {
  const c = useClient();
  const { data } = useStore();
  const base = `/portal/${c.id}`;
  const projects = clientProjects(data, c.id);
  const t = clientTodos(data, c.id);
  const latest = projects.flatMap((p) => p.updates.map((u) => ({ p, u }))).sort((a, b) => b.u.at.localeCompare(a.u.at))[0];
  const todos: ReactNode[] = [
    ...t.contracts.map((p) => <Todo key={"c" + p.id} href={`${base}/contracts/${p.id}`} kind="Contract" title={`Sign the ${p.title.toLowerCase()} agreement`} sub={`Sent ${formatDate(p.contract.sentAt ?? "")}. Takes about a minute.`} cta="Review and sign" />),
    ...t.confirms.map((m) => <Todo key={m.id} href={`${base}/messages`} kind="Confirmation" title={m.confirm!.title} sub={`${m.author} asked ${formatWhen(m.at).replace(/^(Today|Yesterday)/, (x) => x.toLowerCase())}.`} cta="Approve or ask for changes" />),
    ...t.quotes.map((r) => <Todo key={r.id} href={`${base}/requests`} kind="Quote" title={r.title} sub="The studio has priced your request." cta="Review quote" />),
    ...t.invoices.map(({ p, i }) => <Todo key={i.id} href={`${base}/invoices?i=${i.id}`} kind="Invoice" title={`${i.number} · ${money(i.amount)}`} sub={`${p.title}, ${i.label.toLowerCase()}. Due ${formatDate(i.due)}.`} cta="Pay now" />),
  ];

  return (
    <>
      <PageHead
        title={`Hello, ${firstName(c.contact)}`}
        sub={`This is ${c.company}'s account with ${STUDIO.name}. Contracts, invoices, progress and every conversation, for all your projects, in one place.`}
      />

      <Section label={todos.length ? `Needs you · ${todos.length}` : "Needs you"}>
        {todos.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{todos}</div>
        ) : (
          <p className="rounded-xl border border-line bg-card p-5 text-[14px] text-mute">You are all caught up. The studio will message you when something needs your eyes.</p>
        )}
      </Section>

      <Section label="Your projects">
        <div className="grid gap-3 md:grid-cols-2">
          {projects.map((p) => {
            const next = p.tasks.find((x) => x.status !== "done");
            return (
              <Link key={p.id} href={`${base}/projects/${p.id}`} className="flex flex-col gap-4 rounded-xl border border-line bg-card p-5 transition hover:border-line2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[20px] font-semibold">{p.title}</h3>
                    <p className="mt-1 text-[12.5px] text-mute">Led by {p.lead} · {p.completedAt ? `Finished ${formatDate(p.completedAt)}` : `Due ${formatDate(p.launchDate)}`}</p>
                  </div>
                  {p.completedAt ? <Pill tone="solid">Complete</Pill> : p.contract.status !== "signed" ? <Pill tone="warn">Contract to sign</Pill> : <Pill>{stageName(data, p)}</Pill>}
                </div>
                <div className="flex items-center gap-3"><Bar value={progress(p)} className="flex-1" /><span className="text-[12px] text-mute tabular-nums">{progress(p)}%</span></div>
                <p className="text-[12.5px] text-mute">{next ? <>Next: <span className="text-ink">{next.title}</span>, {formatDate(next.due)}</> : "All tasks done."}</p>
              </Link>
            );
          })}
        </div>
      </Section>

      <Section label="Quick actions">
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={`${base}/messages`} variant="primary">Message the studio</ButtonLink>
          <ButtonLink href={`${base}/requests?kind=change`}>Request a change</ButtonLink>
          <ButtonLink href={`${base}/requests?kind=new`}>Get a quote for new work</ButtonLink>
          <ButtonLink href={`${base}/invoices`}>Invoices</ButtonLink>
        </div>
      </Section>

      {latest && (
        <Section label="Latest from the studio" action={<Link href={`${base}/projects/${latest.p.id}`} className="text-[12px] text-mute hover:text-ink">All reports →</Link>}>
          <div className="grid gap-5 rounded-xl border border-line bg-card p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="flex flex-col gap-2">
              <Label as="p">{latest.p.title} · {formatWhen(latest.u.at)}</Label>
              <h3 className="text-[22px] font-semibold">{latest.u.title}</h3>
              <p className="text-[14px] leading-relaxed text-mute">{latest.u.text}</p>
              <p className="mt-auto pt-2 text-[12px] text-faint">{latest.u.author}, {STUDIO.name}</p>
            </div>
            <Gallery images={latest.u.images.slice(0, 1)} big />
          </div>
        </Section>
      )}
    </>
  );
}

export default function Page() {
  return (
    <ClientGate>
      <PortalHome />
    </ClientGate>
  );
}
