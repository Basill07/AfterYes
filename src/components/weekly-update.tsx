"use client";

import { useState } from "react";
import { weeklyFacts } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";
import type { Project } from "@/lib/types";
import { useToast } from "./toast";
import { Button } from "./ui";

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
    <section className="rounded-2xl border border-acc/25 bg-accs p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-[15px] font-semibold text-acc">Weekly update for {project.client.company}</h2>
        <span className="flex-1" />
        <Button onClick={write} disabled={busy}>{busy ? "Writing…" : "Write with AI"}</Button>
        <Button
          variant="accent"
          onClick={() => {
            postUpdate(project.id, text);
            toast(`Update posted to ${project.client.company}'s portal.`);
          }}
        >
          Send to client
        </Button>
      </div>
      <label htmlFor={`update-${project.id}`} className="sr-only">Update text</label>
      <textarea
        id={`update-${project.id}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        className="mt-3 w-full resize-y rounded-xl border border-line bg-card p-3 text-base leading-relaxed sm:text-[15px]"
      />
      <p className="mt-2 text-[13px] text-mute">
        {source === "ai" ? "Written by Claude from the tracker and approvals. Edit before sending." : "Built from the tracker and approvals. Edit before sending."}
      </p>
    </section>
  );
}
