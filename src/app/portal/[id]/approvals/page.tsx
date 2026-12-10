"use client";

import { useState } from "react";
import { useToast } from "@/components/toast";
import { Button, Card, PageHead, Tag } from "@/components/ui";
import { daysBetween, formatDate, isoDate } from "@/lib/logic";
import { useStore } from "@/lib/store";
import { useProject } from "../portal-shell";

export default function Approvals() {
  const p = useProject();
  const { resolveApproval } = useStore();
  const toast = useToast();
  const [asking, setAsking] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const today = isoDate();
  const order = [...p.approvals].sort((a, b) => Number(a.state !== "pending") - Number(b.state !== "pending"));

  return (
    <>
      <PageHead title="Approvals" sub="The project moves on when these are approved." />
      <Card className="p-2">
        {order.map((a) => {
          const wait = daysBetween(a.sentAt, today);
          return (
            <div key={a.id} className="flex flex-col gap-3 border-b border-line p-3 last:border-0">
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-40 flex-1">
                  <b>{a.title}</b>
                  <div className="text-[13px] text-mute">
                    {a.state === "pending" ? `Sent ${formatDate(a.sentAt)}` : `${a.state === "approved" ? "Approved" : "Changes asked"} ${formatDate(a.resolvedAt ?? a.sentAt)}`}
                  </div>
                </div>
                {a.state === "pending" ? (
                  <>
                    <Tag tone={wait >= 4 ? "bad" : "warn"}>{wait === 0 ? "New today" : `Waiting ${wait} day${wait === 1 ? "" : "s"}`}</Tag>
                    <div className="flex gap-2">
                      <Button onClick={() => { setAsking(a.id); setNote(""); }}>Ask for changes</Button>
                      <Button variant="accent" onClick={() => { resolveApproval(p.id, a.id, "approved"); toast(`Approved. ${p.lead} has been told.`); }}>Approve</Button>
                    </div>
                  </>
                ) : a.state === "approved" ? (
                  <Tag tone="ok">Approved</Tag>
                ) : (
                  <Tag tone="accent">Changes asked</Tag>
                )}
              </div>
              {a.note && <p className="text-[13px] text-mute">Your note: “{a.note}”</p>}
              {asking === a.id && (
                <form
                  className="flex flex-col gap-2 sm:flex-row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    resolveApproval(p.id, a.id, "changes", note.trim() || undefined);
                    setAsking(null);
                    toast("Sent to the team. They will reply within a day.");
                  }}
                >
                  <label htmlFor={`note-${a.id}`} className="sr-only">What should change?</label>
                  <input id={`note-${a.id}`} autoFocus value={note} onChange={(e) => setNote(e.target.value)} placeholder="What should change?" className="min-h-10 flex-1 rounded-xl border border-line bg-card px-3 text-base sm:text-sm" />
                  <div className="flex gap-2">
                    <Button type="button" variant="ghost" onClick={() => setAsking(null)}>Cancel</Button>
                    <Button type="submit" variant="primary">Send</Button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
        {!p.approvals.length && <p className="p-4 text-mute">Nothing to approve yet.</p>}
      </Card>
    </>
  );
}
