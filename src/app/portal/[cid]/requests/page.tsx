"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { QuoteCard, RequestCard } from "@/components/requests";
import { useToast } from "@/components/toast";
import { Button, Label, PageHead, Section, cx } from "@/components/ui";
import { clientProjects } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";
import { ClientGate, useClient } from "../portal-shell";

const field = "w-full rounded-lg border border-line bg-panel px-3 text-base text-ink sm:text-[14px]";

function Requests() {
  const c = useClient();
  const { data, submitRequest } = useStore();
  const toast = useToast();
  const params = useSearchParams();
  const projects = clientProjects(data, c.id).filter((p) => !p.completedAt);
  const [kind, setKind] = useState<"change" | "new">(params.get("kind") === "new" ? "new" : "change");
  const [pid, setPid] = useState(params.get("project") ?? projects[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [budget, setBudget] = useState("");
  const mine = data.requests.filter((r) => r.clientId === c.id);
  const ok = title.trim() && details.trim() && (kind === "new" || pid);
  const tab = (on: boolean) => cx("flex-1 rounded-full px-4 py-2 text-[13px] transition", on ? "bg-ink font-semibold text-bg" : "text-mute hover:text-ink");

  return (
    <>
      <PageHead title="Requests and quotes" sub={`Ask for a change on a project, or for a quote on something new. ${STUDIO.name} replies with a priced quote you can accept in one click.`} />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Section label="New request">
          <form
            className="flex flex-col gap-4 rounded-xl border border-line bg-card p-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!ok) return;
              submitRequest({ clientId: c.id, kind, projectId: kind === "change" ? pid : undefined, title: title.trim(), details: details.trim(), budget: budget.trim() || undefined }, c.contact);
              setTitle("");
              setDetails("");
              setBudget("");
              toast("Sent. The studio usually replies with a quote within a day.");
            }}
          >
            <div className="flex rounded-full border border-line2 p-[3px]" role="tablist" aria-label="Request type">
              <button type="button" role="tab" aria-selected={kind === "change"} className={tab(kind === "change")} onClick={() => setKind("change")}>Change to a project</button>
              <button type="button" role="tab" aria-selected={kind === "new"} className={tab(kind === "new")} onClick={() => setKind("new")}>Quote for new work</button>
            </div>
            {kind === "change" && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="r-project"><Label as="span">Project</Label></label>
                <select id="r-project" value={pid} onChange={(e) => setPid(e.target.value)} className={cx(field, "min-h-10")}>
                  {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="r-title"><Label as="span">{kind === "change" ? "What should change?" : "What do you need?"}</Label></label>
              <input id="r-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={kind === "change" ? "e.g. Add a gift card page" : "e.g. Instagram launch campaign"} className={cx(field, "min-h-10")} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="r-details"><Label as="span">Details</Label></label>
              <textarea id="r-details" value={details} onChange={(e) => setDetails(e.target.value)} rows={5} placeholder="Describe it in your own words. Rough is fine; the studio turns it into a clear scope." className={cx(field, "resize-y py-2.5 leading-relaxed")} />
            </div>
            {kind === "new" && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="r-budget"><Label as="span">Budget (optional)</Label></label>
                <input id="r-budget" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="e.g. Around ₹50,000" className={cx(field, "min-h-10")} />
              </div>
            )}
            <Button type="submit" variant="primary" disabled={!ok}>Send request</Button>
          </form>
        </Section>

        <Section label={`Your requests · ${mine.length}`}>
          <div className="flex flex-col gap-3">
            {mine.map((r) => (r.quote ? <QuoteCard key={r.id} r={r} side="client" author={c.contact} /> : <RequestCard key={r.id} r={r} side="client" />))}
            {!mine.length && <p className="text-[13px] text-mute">Nothing yet.</p>}
          </div>
        </Section>
      </div>
    </>
  );
}

export default function Page() {
  return (
    <ClientGate>
      <Requests />
    </ClientGate>
  );
}
