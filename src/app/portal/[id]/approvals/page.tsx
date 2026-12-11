"use client";

import { useState } from "react";
import { Table } from "@/components/table";
import { useToast } from "@/components/toast";
import { Button, PageHead, Pill } from "@/components/ui";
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
      <PageHead title="Approvals" sub="Items waiting for your review. Please respond within 3 working days so the launch stays on time." />
      <Table
        cols="minmax(0,1.4fr) minmax(0,0.8fr) minmax(0,1fr) minmax(0,0.9fr) minmax(0,1.6fr) 210px"
        head={["Item", "Sent on", "Needs approval from", "Status", "Your comments", "Action"]}
        empty="Nothing to approve yet."
        rows={order.map((a) => {
          const w = daysBetween(a.sentAt, today);
          return {
            key: a.id,
            cells: [
              <b key="t" className="font-semibold">{a.title}</b>,
              <span key="d" className="text-mute">{formatDate(a.sentAt)}</span>,
              <span key="w" className="text-mute">{p.client.contact}</span>,
              a.state === "approved" ? <Pill key="s" tone="solid">Approved</Pill> : a.state === "changes" ? <Pill key="s">Changes requested</Pill> : <Pill key="s" tone={w >= 4 ? "bad" : "warn"}>Waiting{w > 0 ? ` · ${w}d` : ""}</Pill>,
              asking === a.id ? (
                <form
                  key="c"
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    resolveApproval(p.id, a.id, "changes", note.trim() || undefined);
                    setAsking(null);
                    toast(`Sent to ${p.lead}. They will reply within a day.`);
                  }}
                >
                  <label htmlFor={`note-${a.id}`} className="sr-only">What should change?</label>
                  <input id={`note-${a.id}`} autoFocus value={note} onChange={(e) => setNote(e.target.value)} placeholder="What should change?" className="min-h-9 w-full rounded-full border border-line2 bg-panel px-3.5 text-base sm:text-[13px]" />
                  <Button type="submit" variant="primary">Send</Button>
                </form>
              ) : (
                <span key="c" className="text-mute">{a.note ?? "—"}</span>
              ),
              a.state === "pending" && asking !== a.id ? (
                <span key="a" className="flex justify-end gap-1.5">
                  <Button onClick={() => { setAsking(a.id); setNote(""); }}>Changes</Button>
                  <Button variant="primary" onClick={() => { resolveApproval(p.id, a.id, "approved"); toast(`Approved. ${p.lead} has been told.`); }}>Approve</Button>
                </span>
              ) : asking === a.id ? (
                <Button key="a" variant="ghost" onClick={() => setAsking(null)}>Cancel</Button>
              ) : (
                <span key="a" className="text-[12px] text-faint">{formatDate(a.resolvedAt ?? a.sentAt)}</span>
              ),
            ],
          };
        })}
      />
    </>
  );
}
