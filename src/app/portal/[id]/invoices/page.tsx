"use client";

import { useState } from "react";
import { useToast } from "@/components/toast";
import { Button, Card, PageHead, Tag } from "@/components/ui";
import { formatDate, invoiceAmount, money, unpaid } from "@/lib/logic";
import { useStore } from "@/lib/store";
import { useProject } from "../portal-shell";

export default function Invoices() {
  const p = useProject();
  const { pay } = useStore();
  const toast = useToast();
  const [paying, setPaying] = useState<string | null>(null);
  const nextDue = p.invoices.find((i) => !i.paidAt);

  return (
    <>
      <PageHead title="Invoices" sub={`${money(p.total)} in total. ${money(unpaid(p))} still to pay.`} />
      <Card className="p-2">
        {p.invoices.map((i) => (
          <div key={i.id} className="flex flex-wrap items-center gap-3 border-b border-line p-3 last:border-0">
            <div className="min-w-40 flex-1">
              <b>{i.number}</b>
              <div className="text-[13px] text-mute">{i.label}, {i.percent}%</div>
            </div>
            <span className="text-[13px] text-mute">{i.paidAt ? `Paid ${formatDate(i.paidAt)}` : i.dueLabel ?? `Due ${formatDate(i.due)}`}</span>
            <b className="w-28 text-right tabular-nums">{money(invoiceAmount(p, i))}</b>
            <div className="w-28 text-right">
              {i.paidAt ? (
                <Tag tone="ok">Paid</Tag>
              ) : i.id === nextDue?.id ? (
                <Button
                  variant="accent"
                  disabled={paying === i.id}
                  onClick={() => {
                    setPaying(i.id);
                    setTimeout(() => {
                      pay(p.id, i.id);
                      setPaying(null);
                      toast("Payment received. Receipt sent by email.");
                    }, 900);
                  }}
                >
                  {paying === i.id ? "Paying…" : "Pay now"}
                </Button>
              ) : (
                <Tag>Later</Tag>
              )}
            </div>
          </div>
        ))}
      </Card>
      <p className="text-[13px] text-mute">Payments in this demo are simulated. No money moves.</p>
    </>
  );
}
