"use client";

import Link from "next/link";
import { Table } from "@/components/table";
import { Bar, ButtonLink, PageHead, Pill, Section, Skeleton, Stat } from "@/components/ui";
import { WeeklyUpdate } from "@/components/weekly-update";
import { formatDate, health, longestWait, money, pendingApprovals, progress, stageName, unpaid } from "@/lib/logic";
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
  const nextLaunch = [...active].sort((a, b) => a.launchDate.localeCompare(b.launchDate))[0];
  const focus = [...active].sort((a, b) => longestWait(b) - longestWait(a))[0];

  return (
    <>
      <PageHead
        title="Studio"
        sub={`${greeting()}, ${STUDIO.owner}. Every client project after the yes, in one place. ${waiting.length} client${waiting.length === 1 ? " is" : "s are"} holding things up.`}
      />

      <Section label="Studio at a glance">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Active projects" value={active.length} />
          <Stat label="Waiting on clients" value={waiting.length} sub={waiting.map((p) => p.client.company).join(", ") || "None"} />
          <Stat label="Unpaid" value={money(owed)} />
          <Stat label="Next launch" value={nextLaunch ? formatDate(nextLaunch.launchDate) : "None"} sub={nextLaunch?.client.company} />
        </div>
      </Section>

      <Section label="Quick actions">
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/studio/new" variant="primary">New project</ButtonLink>
          {focus && <ButtonLink href={`/studio/projects/${focus.id}`}>Chase {focus.client.company}</ButtonLink>}
          <ButtonLink href="/studio/packs">Sector packs</ButtonLink>
          <ButtonLink href="/portal/lumen">Preview a client portal</ButtonLink>
        </div>
      </Section>

      <Section label="Projects">
        <Table
          cols="minmax(0,2fr) minmax(0,1.6fr) minmax(0,1fr) minmax(0,1.2fr) 160px"
          head={["Client", "Sector", "Stage", "Progress", "Waiting on client"]}
          rows={projects.map((p) => {
            const w = longestWait(p);
            return {
              key: p.id,
              cells: [
                <Link key="c" href={`/studio/projects/${p.id}`} className="block hover:underline">
                  <b className="font-semibold">{p.client.company}</b>
                  <span className="block text-[12px] text-mute">{p.title}</span>
                </Link>,
                <span key="s" className="text-mute">{SECTORS[p.sector].name}</span>,
                stageName(p),
                <span key="p" className="flex items-center gap-2.5"><Bar value={progress(p)} className="w-20" /><span className="text-[12px] text-mute tabular-nums">{progress(p)}%</span></span>,
                p.completedAt ? <Pill key="w" tone="solid">Complete</Pill> : w > 0 ? <Pill key="w" tone={health(p) === "at-risk" ? "bad" : "warn"}>{w} day{w === 1 ? "" : "s"}</Pill> : <Pill key="w" tone="ok">On track</Pill>,
              ],
            };
          })}
        />
      </Section>

      {focus && (
        <Section label="Weekly update">
          <WeeklyUpdate project={focus} />
        </Section>
      )}
      <p className="text-[12px] text-faint">All names and numbers here are sample data.</p>
    </>
  );
}
