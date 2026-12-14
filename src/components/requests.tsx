"use client";

import Link from "next/link";
import { useState } from "react";
import { firstName, formatWhen, money, quoteTotal, requestLabel } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";
import type { ClientRequest } from "@/lib/types";
import { useToast } from "./toast";
import { Button, ButtonLink, Label, Pill, cx } from "./ui";

export function RequestStatus({ r, side }: { r: ClientRequest; side: "agency" | "client" }) {
  if (r.status === "open") return <Pill tone="warn">{side === "agency" ? "Needs a quote" : "Waiting for quote"}</Pill>;
  if (r.status === "quoted") return <Pill tone={side === "client" ? "warn" : "outline"}>{side === "client" ? "Quote to review" : "Quote sent"}</Pill>;
  if (r.status === "accepted") return <Pill tone="solid">Accepted</Pill>;
  return <Pill tone="muted">Declined</Pill>;
}

/** What the client asked for. */
export function RequestCard({ r, side, compact = false, action = true }: { r: ClientRequest; side: "agency" | "client"; compact?: boolean; action?: boolean }) {
  const { project } = useStore();
  const p = r.projectId ? project(r.projectId) : undefined;
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-line bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Label as="p">{requestLabel(r)}{p ? ` · ${p.title}` : ""}</Label>
          <h3 className="mt-1 font-sans text-[15px] font-semibold tracking-normal">{r.title}</h3>
        </div>
        <RequestStatus r={r} side={side} />
      </div>
      {!compact && <p className="text-[13px] leading-relaxed text-mute">{r.details}</p>}
      {!compact && r.budget && <p className="text-[12px] text-mute">Budget: <span className="text-ink">{r.budget}</span></p>}
      {action && side === "agency" && r.status === "open" && (
        <div><ButtonLink href={`/studio/requests?r=${r.id}`} variant="primary">Write a quote</ButtonLink></div>
      )}
    </div>
  );
}

/** The studio's quote. On the client side it can be accepted or declined right here. */
export function QuoteCard({ r, side, author }: { r: ClientRequest; side: "agency" | "client"; author?: string }) {
  const { respondQuote, client } = useStore();
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const q = r.quote;
  if (!q) return null;
  const c = client(r.clientId);
  const base = `/portal/${r.clientId}`;
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line2 bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Label as="p">Quote · {requestLabel(r)}</Label>
          <h3 className="mt-1 font-sans text-[15px] font-semibold tracking-normal">{r.title}</h3>
        </div>
        <RequestStatus r={r} side={side} />
      </div>
      <p className="text-[13px] leading-relaxed text-mute">{q.summary}</p>
      <div className="flex flex-col">
        {q.items.map((i) => (
          <div key={i.label} className="flex justify-between gap-4 border-b border-line py-2 text-[13px]">
            <span className="text-mute">{i.label}</span>
            <span className="tabular-nums">{money(i.amount)}</span>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 pt-2.5">
          <span className="text-[13px] font-semibold">Total · about {q.days} days</span>
          <span className="font-display text-[22px] font-semibold tabular-nums">{money(quoteTotal(r))}</span>
        </div>
      </div>
      {q.tasks.length > 0 && (
        <p className="text-[12px] text-faint">If accepted: {q.tasks.length} tasks {r.kind === "change" ? "join the tracker" : "start a new project"}, and {r.kind === "change" ? "one invoice is added" : "a 50/50 invoice plan is created"}.</p>
      )}
      {side === "client" && r.status === "quoted" && (
        <div className="flex flex-wrap gap-2">
          {confirming ? (
            <>
              <Button
                variant="primary"
                onClick={() => {
                  respondQuote(r.id, true, author ?? c?.contact ?? "Client");
                  toast(r.kind === "change" ? `Accepted. ${firstName(STUDIO.owner)} has been told and the work is on the tracker.` : `Accepted. ${r.title} is now one of your projects.`);
                }}
              >
                Yes, accept {money(quoteTotal(r))}
              </Button>
              <Button variant="ghost" onClick={() => setConfirming(false)}>Cancel</Button>
            </>
          ) : (
            <>
              <Button variant="primary" onClick={() => setConfirming(true)}>Accept quote</Button>
              <Button onClick={() => { respondQuote(r.id, false, author ?? c?.contact ?? "Client"); toast("Quote declined. The studio has been told."); }}>Decline</Button>
            </>
          )}
        </div>
      )}
      {r.status === "accepted" && r.resultProjectId && (
        <Link href={side === "client" ? `${base}/projects/${r.resultProjectId}` : `/studio/projects/${r.resultProjectId}`} className="text-[12px] text-ink underline underline-offset-4">
          {r.kind === "change" ? "See it on the tracker" : "Open the new project"}
        </Link>
      )}
      <p className={cx("text-[11px] text-faint")}>Sent {formatWhen(q.sentAt)}{q.source === "ai" ? " · scoped with AI" : ""}</p>
    </div>
  );
}
