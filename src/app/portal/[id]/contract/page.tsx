"use client";

import { useState } from "react";
import { useToast } from "@/components/toast";
import { Button } from "@/components/ui";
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
    <article className="mx-auto w-full max-w-[720px] rounded-2xl border border-line bg-card p-[clamp(22px,4vw,48px)]">
      <p className="text-[13px] text-mute">Service agreement</p>
      <h1 className="mt-1 text-[clamp(28px,4vw,40px)] font-bold">{p.title} for {p.client.company}</h1>
      <p className="mt-3 text-mute">Between {STUDIO.name} and {p.client.company}, from {formatDate(p.startDate)} to {formatDate(p.launchDate)}.</p>
      <hr className="my-6 border-line" />
      <div className="flex flex-col gap-5">
        {pack.clauses.map((c) => (
          <section key={c.title}>
            <h2 className="text-[15px] font-semibold">{c.title}</h2>
            <p className="mt-1 text-mute">{c.body}</p>
          </section>
        ))}
        <section>
          <h2 className="text-[15px] font-semibold">Payment</h2>
          <p className="mt-1 text-mute">{money(p.total)} in total, in {p.invoices.length} parts:</p>
          <ul className="mt-2 text-mute">
            {p.invoices.map((i) => <li key={i.id}>{i.label}, {i.percent}%: {money(invoiceAmount(p, i))}</li>)}
          </ul>
        </section>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="flex min-h-28 flex-col justify-between rounded-xl border border-dashed border-line p-4">
          <span className="text-[13px] text-mute">{STUDIO.name}</span>
          <span className="font-display text-2xl font-semibold text-acc italic">{STUDIO.owner}</span>
        </div>
        <div className="flex min-h-28 flex-col justify-between gap-3 rounded-xl border border-dashed border-line p-4">
          <span className="text-[13px] text-mute">{p.client.company}</span>
          {p.signedAt ? (
            <div>
              <span className="font-display text-2xl font-semibold text-acc italic">{p.signedBy ?? p.client.contact}</span>
              <p className="text-[13px] text-mute">Signed {formatDate(p.signedAt)}</p>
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
              <input id="signer" value={name} onChange={(e) => setName(e.target.value)} className="min-h-10 rounded-lg border border-line bg-card px-3 text-base" />
              <label className="flex items-center gap-2 text-[13px]">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="size-4 accent-[var(--acc)]" />
                I agree to this agreement
              </label>
              <Button type="submit" variant="accent" disabled={!agree || !name.trim()}>Sign</Button>
            </form>
          )}
        </div>
      </div>
    </article>
  );
}
