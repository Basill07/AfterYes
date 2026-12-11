"use client";

import { useState } from "react";
import { Table } from "@/components/table";
import { useToast } from "@/components/toast";
import { Button, Doc, Label, PageHead, Pill } from "@/components/ui";
import { formatDate, invoiceAmount, money, unpaid } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";
import { useProject } from "../portal-shell";

export default function Invoices() {
  const p = useProject();
  const { pay } = useStore();
  const toast = useToast();
  const [paying, setPaying] = useState<string | null>(null);
  const nextDue = p.invoices.find((i) => !i.paidAt);
  const [openId, setOpenId] = useState(nextDue?.id ?? p.invoices[0]?.id);
  const inv = p.invoices.find((i) => i.id === openId);

  function payNow(id: string) {
    setPaying(id);
    setTimeout(() => {
      pay(p.id, id);
      setPaying(null);
      toast("Payment received. Receipt sent by email. (Demo)");
    }, 900);
  }

  return (
    <>
      <PageHead title="Invoices" sub={`${money(p.total)} in total. ${money(unpaid(p))} still to pay. Payments in this demo are simulated.`} />
      <Table
        cols="minmax(0,1fr) minmax(0,1.5fr) minmax(0,1fr) minmax(0,1fr) 190px"
        head={["Invoice", "For", "Due", "Amount", "Status"]}
        rows={p.invoices.map((i) => ({
          key: i.id,
          cells: [
            <button key="n" onClick={() => setOpenId(i.id)} className={i.id === openId ? "font-semibold underline underline-offset-4" : "font-semibold hover:underline"}>{i.number}</button>,
            <span key="l" className="text-mute">{i.label}, {i.percent}%</span>,
            <span key="d" className="text-mute">{i.paidAt ? `Paid ${formatDate(i.paidAt)}` : i.dueLabel ?? formatDate(i.due)}</span>,
            <span key="a" className="tabular-nums">{money(invoiceAmount(p, i))}</span>,
            i.paidAt ? <Pill key="s" tone="solid">Paid</Pill> : i.id === nextDue?.id ? <Button key="s" variant="primary" disabled={paying === i.id} onClick={() => payNow(i.id)}>{paying === i.id ? "Paying…" : "Pay now"}</Button> : <Pill key="s">Later</Pill>,
          ],
        }))}
      />
      {inv && (
        <Doc kind="Invoice" company={STUDIO.name} title="Invoice">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[["Invoice no.", inv.number], ["Issued", formatDate(p.startDate)], ["Due", inv.dueLabel ?? formatDate(inv.due)], ["Billed to", p.client.company]].map(([l, v]) => (
              <div key={l}><Label as="p">{l}</Label><p className="mt-1 text-ink">{v}</p></div>
            ))}
          </div>
          <div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-line pb-2"><Label as="span">Description</Label><Label as="span">Amount</Label></div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-line py-3"><span>{p.title}: {inv.label} ({inv.percent}% of {money(p.total)})</span><span className="tabular-nums">{money(invoiceAmount(p, inv))}</span></div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-3 font-semibold"><span>Total</span><span className="font-display text-[22px] tabular-nums">{money(invoiceAmount(p, inv))}</span></div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <span className="text-mute">{inv.paidAt ? `Paid on ${formatDate(inv.paidAt)}. Thank you.` : "Pay online from this page. A receipt is emailed right away."}</span>
            {inv.paidAt ? <Pill tone="solid">Paid</Pill> : <Button variant="primary" disabled={paying === inv.id} onClick={() => payNow(inv.id)}>{paying === inv.id ? "Paying…" : `Pay ${money(invoiceAmount(p, inv))}`}</Button>}
          </div>
        </Doc>
      )}
    </>
  );
}
