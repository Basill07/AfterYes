"use client";

import Link from "next/link";
import { Bar, ButtonLink, Card, PageHead, Skeleton, Tag } from "@/components/ui";
import { WeeklyUpdate } from "@/components/weekly-update";
import { health, longestWait, money, pendingApprovals, progress, stageName, unpaid } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { SECTORS } from "@/lib/sectors";
import { useStore } from "@/lib/store";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function Dashboard() {
  const { ready, projects } = useStore();
  if (!ready) return <Skeleton />;
  const active = projects.filter((p) => !p.completedAt);
  const waiting = active.filter((p) => pendingApprovals(p).length);
  const owed = projects.reduce((s, p) => s + unpaid(p), 0);
  const focus = [...active].sort((a, b) => longestWait(b) - longestWait(a))[0];

  return (
    <>
      <PageHead
        title={`${greeting()}, ${STUDIO.owner}`}
        sub={`${active.length} active project${active.length === 1 ? "" : "s"}. ${waiting.length} waiting on clients.`}
        action={<ButtonLink href="/studio/new" variant="primary">New project</ButtonLink>}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><span className="text-[13px] text-mute">Active projects</span><b className="mt-1 block font-display text-3xl">{active.length}</b></Card>
        <Card><span className="text-[13px] text-mute">Waiting on clients</span><b className="mt-1 block font-display text-3xl text-warn">{waiting.length}</b></Card>
        <Card><span className="text-[13px] text-mute">Unpaid invoices</span><b className="mt-1 block font-display text-3xl whitespace-nowrap">{money(owed)}</b></Card>
      </div>

      <Card className="p-2">
        <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.3fr)_auto] gap-4 border-b border-line px-3 py-2 text-xs text-mute md:grid">
          <span>Client</span><span>Sector</span><span>Stage</span><span>Progress</span><span className="text-right">Waiting on client</span>
        </div>
        {projects.map((p) => {
          const w = longestWait(p);
          const h = health(p);
          return (
            <Link
              key={p.id}
              href={`/studio/projects/${p.id}`}
              className="grid grid-cols-2 items-center gap-x-4 gap-y-2 rounded-xl border-b border-line px-3 py-3.5 last:border-0 hover:bg-panel md:grid-cols-[minmax(0,2fr)_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.3fr)_auto]"
            >
              <div className="col-span-2 md:col-span-1">
                <b>{p.client.company}</b>
                <div className="text-[13px] text-mute">{p.title}</div>
              </div>
              <div><Tag>{SECTORS[p.sector].name}</Tag></div>
              <div className="text-right md:text-left">{stageName(p)}</div>
              <div className="flex items-center gap-2"><Bar value={progress(p)} className="w-24" /><span className="text-[13px] text-mute">{progress(p)}%</span></div>
              <div className="text-right">
                {p.completedAt ? <Tag tone="accent">Complete</Tag> : w > 0 ? <Tag tone={h === "at-risk" ? "bad" : "warn"}>{w} day{w === 1 ? "" : "s"}</Tag> : <Tag tone="ok">On track</Tag>}
              </div>
            </Link>
          );
        })}
      </Card>

      {focus && <WeeklyUpdate project={focus} />}
      <p className="text-[13px] text-mute">All names and numbers here are sample data.</p>
    </>
  );
}
