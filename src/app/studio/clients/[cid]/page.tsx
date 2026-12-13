"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Chat } from "@/components/chat/chat";
import { ContractStatus } from "@/components/contract-doc";
import { CopyInvite } from "@/components/copy-invite";
import { RequestCard } from "@/components/requests";
import { Bar, ButtonLink, Label, PageHead, Pill, Section, Skeleton } from "@/components/ui";
import { clientProjects, formatDate, formatWhen, money, progress, stageName, unpaidOf } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";

export default function ClientPage() {
  const { cid } = useParams<{ cid: string }>();
  const { ready, data, client } = useStore();
  if (!ready) return <Skeleton />;
  const c = client(cid);
  if (!c) return <PageHead title="Client not found" sub={<Link href="/studio/clients" className="underline">Back to clients</Link>} />;
  const ps = clientProjects(data, c.id);
  const reqs = data.requests.filter((r) => r.clientId === c.id);

  return (
    <>
      <PageHead
        title={c.company}
        sub={`${c.contact} · ${c.email} · ${c.joinedAt ? `Account active since ${formatDate(c.joinedAt.slice(0, 10))}` : `Invited ${formatWhen(c.invitedAt)}, not joined yet`}`}
        action={
          <div className="flex flex-wrap gap-2">
            {!c.joinedAt && <CopyInvite c={c} />}
            <ButtonLink href={`/studio/new?client=${c.id}`}>New project</ButtonLink>
            <ButtonLink href={`/portal/${c.id}`} variant="primary">View as client</ButtonLink>
          </div>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="flex flex-col gap-8">
          <Section label={`Projects · ${ps.length}`}>
            <div className="flex flex-col gap-3">
              {ps.map((p) => (
                <Link key={p.id} href={`/studio/projects/${p.id}`} className="flex flex-col gap-3 rounded-xl border border-line bg-card p-4 transition hover:border-line2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[17px] font-semibold">{p.title}</h3>
                      <p className="text-[12px] text-mute">{stageName(data, p)} · due {formatDate(p.launchDate)} · {money(unpaidOf(p))} unpaid</p>
                    </div>
                    <ContractStatus p={p} />
                  </div>
                  <div className="flex items-center gap-3"><Bar value={progress(p)} className="flex-1" /><span className="text-[12px] text-mute tabular-nums">{progress(p)}%</span></div>
                </Link>
              ))}
              {!ps.length && <p className="text-[13px] text-mute">No projects yet. <Link href={`/studio/new?client=${c.id}`} className="text-ink underline">Create one</Link>.</p>}
            </div>
          </Section>
          <Section label={`Requests · ${reqs.length}`}>
            <div className="flex flex-col gap-3">
              {reqs.map((r) => <RequestCard key={r.id} r={r} side="agency" compact={r.status !== "open"} />)}
              {!reqs.length && <p className="text-[13px] text-mute">No requests yet.</p>}
            </div>
          </Section>
          <div className="rounded-xl border border-line p-4 text-[12.5px] text-mute">
            <Label as="p" className="mb-1.5">How this chat works</Label>
            One chat per client, shared across projects. Tag a message with a project, attach images, or switch on <span className="text-ink">Ask for confirmation</span> to send a card {c.contact.split(" ")[0]} can approve or push back on. Everything is timestamped. <Pill tone="muted">{STUDIO.name}</Pill>
          </div>
        </div>
        <Section label="Chat">
          <Chat clientId={c.id} side="agency" me={STUDIO.owner} className="h-[min(80dvh,860px)] lg:sticky lg:top-0" />
        </Section>
      </div>
    </>
  );
}
