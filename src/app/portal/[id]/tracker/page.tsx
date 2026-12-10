"use client";

import { Kanban } from "@/components/project/kanban";
import { PageHead } from "@/components/ui";
import { useProject } from "../portal-shell";

export default function Tracker() {
  const p = useProject();
  return (
    <>
      <PageHead title="Project tracker" sub="Where every task stands. Updated by the team." />
      <Kanban tasks={p.tasks} />
    </>
  );
}
