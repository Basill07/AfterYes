"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Table } from "@/components/table";
import { useToast } from "@/components/toast";
import { Button, Doc, Label, PageHead, Pill } from "@/components/ui";
import { clientProjects, formatDate, money } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";
import { ClientGate, useClient } from "../portal-shell";

function Invoices() {
  const c = useClient();
  const { data, pay } = useStore();
  const toast = useToast();
  const params = useSearchParams();
  const [paying, setPaying] = useState<string | null>(null);
  const rows = clientProjects(data, c.id).flatMap((p) => p.invoices.map((i) => ({ p, i })));
  const open = rows.filter((r) => !r.i.paidAt);
  const [openId, setOpenId] = useState(params.get("i") ?? open[0]?.i.id ?? rows[0]?.i.id);
  const sel = rows.find((r) => r.i.id === openId);
  const owed = open.reduce((s, r) => s + r.i.amount, 0);

  function payNow(pid: string, id: string) {
    setPaying(id);
    setTimeout(() => {
      pay(pid, id);
      setPaying(null);
      toast("Payment received. Receipt sent by email. (Demo)");
    }, 900);
  }

  return (
    <>
      <PageHead title="Invoices" sub={`${money(owed)} open across ${new Set(open.map((r) => r.p.id)).size} project${new Set(open.map((r) => r.p.id)).size === 1 ? "" : "s"}. Payments in this demo are simulated.`} />
      <Table
        cols="minmax(0,0.9fr) minmax(0,1.6fr) minmax(0,0.9fr) minmax(0,0.9fr) 160px"
        head={["Invoice", "For", "Due", "Amount", "Status"]}
        rows={rows.map(({ p, i }) => ({
          key: i.id,
          cells: [
            <button key="n" onClick={() => setOpenId(i.id)} className={i.id === openId ? "font-semibold underline underline-offset-4" : "font-semibold hover:underline"}>{i.number}</button>,
            <span key="l" className="text-mute"><span className="text-ink">{p.title}</span> · {i.label}</span>,
            <span key="d" className="text-mute">{i.paidAt ? `Paid ${formatDate(i.paidAt)}` : i.dueLabel ?? formatDate(i.due)}</span>,
            <span key="a" className="tabular-nums">{money(i.amount)}</span>,
            i.paidAt ? <Pill key="s" tone="solid">Paid</Pill> : p.contract.status !== "signed" ? <Pill key="s">After signing</Pill> : <Button key="s" variant="primary" disabled={paying === i.id} onClick={() => payNow(p.id, i.id)}>{paying === i.id ? "Paying…" : "Pay now"}</Button>,
          ],
        }))}
      />
      {sel && (
        <Doc kind="Invoice" company={STUDIO.name} title="Invoice">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[["Invoice no.", sel.i.number], ["Project", sel.p.title], ["Due", sel.i.dueLabel ?? formatDate(sel.i.due)], ["Billed to", c.company]].map(([l, v]) => (
              <div key={l}><Label as="p">{l}</Label><p className="mt-1 text-ink">{v}</p></div>
            ))}
          </div>
          <div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-line pb-2"><Label as="span">Description</Label><Label as="span">Amount</Label></div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-line py-3"><span>{sel.p.title}: {sel.i.label}</span><span className="tabular-nums">{money(sel.i.amount)}</span></div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-3 font-semibold"><span>Total</span><span className="font-display text-[22px] tabular-nums">{money(sel.i.amount)}</span></div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <span className="text-mute">{sel.i.paidAt ? `Paid on ${formatDate(sel.i.paidAt)}. Thank you.` : sel.p.contract.status !== "signed" ? "Payable once the contract is signed." : "Pay online from this page. A receipt is emailed right away."}</span>
            {sel.i.paidAt ? <Pill tone="solid">Paid</Pill> : sel.p.contract.status === "signed" && <Button variant="primary" disabled={paying === sel.i.id} onClick={() => payNow(sel.p.id, sel.i.id)}>{paying === sel.i.id ? "Paying…" : `Pay ${money(sel.i.amount)}`}</Button>}
          </div>
        </Doc>
      )}
    </>
  );
}

export default function Page() {
  return (
    <ClientGate>
      <Invoices />
    </ClientGate>
  );
}
