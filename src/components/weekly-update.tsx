"use client";

import { useState } from "react";
import { weeklyFacts } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";
import type { Project } from "@/lib/types";
import { useToast } from "./toast";
import { Button, Label } from "./ui";

export function WeeklyUpdate({ project }: { project: Project }) {
  const { postUpdate } = useStore();
  const toast = useToast();
  const [text, setText] = useState(() => weeklyFacts(project));
  const [busy, setBusy] = useState(false);
  const [source, setSource] = useState<"template" | "ai">("template");

  async function write() {
    setBusy(true);
    try {
      const res = await fetch("/api/weekly-update", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ facts: weeklyFacts(project), contact: project.client.contact.split(" ")[0], studio: STUDIO.name, lead: project.lead }),
      });
      const data = await res.json();
      if (data.text) setText(data.text);
      setSource(data.source === "ai" ? "ai" : "template");
      if (data.source !== "ai") toast("AI is off in this demo, so this is the plain summary.");
    } catch {
      toast("Could not reach the AI writer. Kept the plain summary.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl border border-line bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex-1">
          <div className="text-[13px] font-semibold">To {project.client.contact}, {project.client.company}</div>
          <Label as="p" className="mt-0.5">{source === "ai" ? "Written by Claude" : "Built from tracker and approvals"}</Label>
        </div>
        <Button onClick={write} disabled={busy}>{busy ? "Writing…" : "✦ Write with AI"}</Button>
        <Button variant="primary" onClick={() => { postUpdate(project.id, text); toast(`Update posted to ${project.client.company}'s portal.`); }}>Send</Button>
      </div>
      <label htmlFor={`update-${project.id}`} className="sr-only">Update text</label>
      <textarea
        id={`update-${project.id}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        className="mt-3 w-full resize-y rounded-lg border border-line bg-panel p-3 text-base leading-relaxed text-ink sm:text-[14px]"
      />
    </div>
  );
}
