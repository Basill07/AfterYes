"use client";

import { useState } from "react";
import { useToast } from "@/components/toast";
import { Button, Doc, DocSection, Label } from "@/components/ui";
import { formatDate, invoiceAmount, money } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { SECTORS } from "@/lib/sectors";
import { useStore } from "@/lib/store";
import { useProject } from "../portal-shell";

export default function Contract() {
  const p = useProject();
  const { sign } = useStore();
  const toast = useToast();
  const [name, setName] = useState(p.client.contact);
  const [agree, setAgree] = useState(false);
  const pack = SECTORS[p.sector];

  return (
    <Doc kind="Client contract" company={STUDIO.name} title="Agreement" paper>
      <p className="text-mute">
        Between <b className="text-ink">{STUDIO.name}</b> (the Agency) and <b className="text-ink">{p.client.company}</b> (the Client), for {p.title.toLowerCase()}, from {formatDate(p.startDate)} to {formatDate(p.launchDate)}.
      </p>
      {pack.clauses.map((c, i) => (
        <DocSection key={c.title} n={i + 1} title={c.title}><p>{c.body}</p></DocSection>
      ))}
      <DocSection n={pack.clauses.length + 1} title="Fees and payment">
        <p>{money(p.total)} in total, paid in {p.invoices.length} parts within 7 days of each invoice:</p>
        <ul className="mt-1">{p.invoices.map((i) => <li key={i.id}>{i.label}, {i.percent}%: <b>{money(invoiceAmount(p, i))}</b></li>)}</ul>
      </DocSection>
      <div className="grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
        <div className="flex min-h-28 flex-col justify-between">
          <Label as="span">For {STUDIO.name}</Label>
          <span className="font-display text-[26px] font-semibold italic">{STUDIO.owner}</span>
        </div>
        <div className="flex min-h-28 flex-col justify-between gap-3">
          <Label as="span">For {p.client.company}</Label>
          {p.signedAt ? (
            <div>
              <span className="font-display text-[26px] font-semibold italic">{p.signedBy ?? p.client.contact}</span>
              <p className="text-[12px] text-mute">Signed {formatDate(p.signedAt)}</p>
            </div>
          ) : (
            <form
              className="flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!agree || !name.trim()) return;
                sign(p.id, name.trim());
                toast("Signed. Welcome aboard!");
              }}
            >
              <label htmlFor="signer" className="sr-only">Type your full name to sign</label>
              <input id="signer" value={name} onChange={(e) => setName(e.target.value)} className="min-h-10 rounded-lg border border-line2 bg-white px-3 text-base text-ink" />
              <label className="flex items-center gap-2 text-[12px] text-mute">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="size-4 accent-black" />
                I have read and agree to this agreement
              </label>
              <Button type="submit" variant="primary" disabled={!agree || !name.trim()}>Sign agreement</Button>
            </form>
          )}
        </div>
      </div>
    </Doc>
  );
}
