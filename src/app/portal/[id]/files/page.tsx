"use client";

import { Table } from "@/components/table";
import { PageHead, Pill } from "@/components/ui";
import { useProject } from "../portal-shell";

export default function Files() {
  const p = useProject();
  return (
    <>
      <PageHead title="Files and links" sub="Everything for this project in one place, shared by the team as work is delivered." />
      <Table
        cols="minmax(0,2fr) minmax(0,1fr) 120px"
        head={["Name", "Type", "Open"]}
        empty="Files will appear here as the team shares them."
        rows={p.files.map((f) => ({ key: f.id, cells: [<b key="t" className="font-semibold">{f.title}</b>, <span key="k" className="text-mute">{f.kind}</span>, <Pill key="o">Open ↗</Pill>] }))}
      />
    </>
  );
}
