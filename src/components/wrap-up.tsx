"use client";

import { useState } from "react";
import { SUPPORT_OPTIONS, formatDate, handoverOf, isoDate, supportInfo, uid } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";
import type { Client, Project, Testimonial } from "@/lib/types";
import { useToast } from "./toast";
import { Button, Label, Pill, cx } from "./ui";

const Check = ({ on }: { on: boolean }) => (
  <span className={cx("grid size-5 flex-none place-items-center rounded-md border transition", on ? "border-ink bg-ink text-bg" : "border-line2")}>
    {on && (
      <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M3.5 8.5l3 3 6-7" />
      </svg>
    )}
  </span>
);

/* ---------- Support countdown ---------- */

/** Days of support left after completion, with a thin bar that empties as the period runs out. */
export function SupportCountdown({ p, compact = false }: { p: Project; compact?: boolean }) {
  const s = supportInfo(p);
  const days = handoverOf(p).supportDays;
  if (!s) return <p className="text-[13px] text-mute">{days}-day support period starts when the project is marked complete.</p>;
  return (
    <div className={cx("flex flex-col gap-2.5", !compact && "rounded-xl border border-line bg-card p-5")}>
      <div className="flex items-end justify-between gap-3">
        <div>
          <Label as="p">Support period</Label>
          <p className="mt-1 font-display text-[28px] leading-none font-semibold tabular-nums">
            {s.active ? <>{s.left}<span className="ml-1.5 text-[14px] font-normal text-mute">day{s.left === 1 ? "" : "s"} left</span></> : "Ended"}
          </p>
        </div>
        <p className="text-right text-[12.5px] text-mute">{s.active ? "Ends" : "Ended"} {formatDate(s.ends)}<br />{days} days from {formatDate(p.completedAt!)}</p>
      </div>
      <div className="h-[3px] overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Support period used" aria-valuenow={Math.round(s.used * 100)} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-ink" style={{ width: `${(1 - s.used) * 100}%` }} />
      </div>
    </div>
  );
}

/* ---------- Studio: handover checklist ---------- */

/** The studio's wrap-up panel: deliverables to hand over, the support length, and the testimonial status. */
export function WrapUpStudio({ p, c }: { p: Project; c: Client }) {
  const { setHandover } = useStore();
  const h = handoverOf(p);
  const [label, setLabel] = useState("");
  const handed = h.items.filter((i) => i.handedAt).length;
  const received = h.items.filter((i) => i.receivedAt).length;
  const today = isoDate();

  const patch = (id: string, x: Partial<(typeof h.items)[number]>) => setHandover(p.id, (o) => ({ ...o, items: o.items.map((i) => (i.id === id ? { ...i, ...x } : i)) }));

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="flex flex-col rounded-xl border border-line bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
          <h3 className="font-sans text-[14px] font-semibold tracking-normal">Handover checklist</h3>
          <span className="text-[12px] text-mute tabular-nums">{handed}/{h.items.length} handed over · {received} received</span>
        </div>
        <ul className="flex flex-col">
          {h.items.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3 last:border-b-0">
              <button
                type="button"
                role="checkbox"
                aria-checked={!!i.handedAt}
                aria-label={`${i.label} handed over`}
                disabled={!!i.receivedAt}
                onClick={() => patch(i.id, { handedAt: i.handedAt ? undefined : today })}
                className="flex min-w-0 flex-1 items-center gap-3 text-left disabled:cursor-default"
              >
                <Check on={!!i.handedAt} />
                <span className={cx("text-[14px]", i.handedAt ? "text-ink" : "text-mute")}>{i.label}</span>
              </button>
              <label htmlFor={`link-${i.id}`} className="sr-only">Link for {i.label}</label>
              <input
                id={`link-${i.id}`}
                value={i.link ?? ""}
                onChange={(e) => patch(i.id, { link: e.target.value || undefined })}
                placeholder="Link (optional)"
                className="min-h-8 w-44 rounded-full border border-line2 bg-panel px-3 text-base sm:text-[12.5px]"
              />
              {i.receivedAt ? <Pill tone="solid">Received</Pill> : i.handedAt ? <Pill>Handed over</Pill> : <Pill tone="muted">To do</Pill>}
              {!i.handedAt && (
                <button type="button" onClick={() => setHandover(p.id, (o) => ({ ...o, items: o.items.filter((x) => x.id !== i.id) }))} className="text-[12px] text-faint hover:text-ink" aria-label={`Remove ${i.label}`}>
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
        <form
          className="flex gap-2 border-t border-line px-5 py-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!label.trim()) return;
            setHandover(p.id, (o) => ({ ...o, items: [...o.items, { id: uid(), label: label.trim() }] }));
            setLabel("");
          }}
        >
          <label htmlFor={`add-${p.id}`} className="sr-only">Add a deliverable</label>
          <input id={`add-${p.id}`} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Add a deliverable, e.g. Hosting logins" className="min-h-9 flex-1 rounded-full border border-line2 bg-panel px-3.5 text-base sm:text-[13px]" />
          <Button type="submit" disabled={!label.trim()}>Add</Button>
        </form>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 rounded-xl border border-line bg-card p-5">
          {p.completedAt ? (
            <SupportCountdown p={p} compact />
          ) : (
            <>
              <Label as="p">Support period</Label>
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Support period length">
                {SUPPORT_OPTIONS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={h.supportDays === n}
                    onClick={() => setHandover(p.id, (o) => ({ ...o, supportDays: n }))}
                    className={cx("rounded-full border px-3 py-1 text-[12.5px] transition", h.supportDays === n ? "border-ink bg-ink font-semibold text-bg" : "border-line2 text-mute hover:text-ink")}
                  >
                    {n} days
                  </button>
                ))}
              </div>
              <p className="text-[12.5px] text-mute">The countdown starts when you mark the project complete. {c.contact.split(" ")[0]} sees it in their account.</p>
            </>
          )}
        </div>
        <div className="flex flex-col gap-2 rounded-xl border border-line bg-card p-5">
          <Label as="p">Testimonial</Label>
          {h.testimonial ? (
            <TestimonialQuote t={h.testimonial} />
          ) : h.testimonialAskedAt ? (
            <p className="text-[13px] text-mute">Asked automatically on {formatDate(h.testimonialAskedAt.slice(0, 10))}. Waiting for {c.contact.split(" ")[0]}.</p>
          ) : (
            <p className="text-[13px] text-mute">Asked for automatically in the chat when you mark the project complete.</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Client: handover and testimonial ---------- */

/** What the client sees in the thank-you document: each deliverable with its link and a "received" button. */
export function HandoverClient({ p, c }: { p: Project; c: Client }) {
  const { receiveItem } = useStore();
  const toast = useToast();
  const h = handoverOf(p);
  return (
    <div className="mt-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] border-b border-line pb-2"><Label as="span">Delivered</Label><Label as="span">Status</Label></div>
      {h.items.map((i) => (
        <div key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-line py-2.5">
          <div className="flex min-w-0 flex-col">
            <span className="text-ink">{i.label}</span>
            {i.link && <a href={i.link} target="_blank" rel="noreferrer" className="truncate text-[12.5px] text-acc underline-offset-4 hover:underline">{i.link.replace(/^https?:\/\//, "")}</a>}
          </div>
          {i.receivedAt ? (
            <Pill tone="solid">Received</Pill>
          ) : i.handedAt ? (
            <Button className="min-h-8 px-3 text-[12px]" onClick={() => { receiveItem(p.id, i.id, c.contact); toast(`Thanks! ${STUDIO.name} can see you have it.`); }}>Mark received</Button>
          ) : (
            <Pill tone="muted">Coming</Pill>
          )}
        </div>
      ))}
    </div>
  );
}

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cx("tracking-[0.15em] text-ink", className)} aria-label={`${value} out of 5 stars`}>
      {"★★★★★".slice(0, value)}<span className="text-line2">{"★★★★★".slice(value)}</span>
    </span>
  );
}

export function TestimonialQuote({ t }: { t: Testimonial }) {
  return (
    <figure className="flex flex-col gap-2">
      <Stars value={t.rating} className="text-[13px]" />
      <blockquote className="text-[14px] leading-relaxed text-ink">“{t.text}”</blockquote>
      <figcaption className="text-[12.5px] text-mute">{t.name}{t.role ? `, ${t.role}` : ""}{t.publish ? "" : " · private, not for the website"}</figcaption>
    </figure>
  );
}

/** Short testimonial form for the client: rating, a few words, name and role, and permission to publish. */
export function TestimonialForm({ p, c, onDone }: { p: Project; c: Client; onDone?: () => void }) {
  const { submitTestimonial } = useStore();
  const toast = useToast();
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [name, setName] = useState(c.contact);
  const [role, setRole] = useState(c.company);
  const [publish, setPublish] = useState(true);
  const t = handoverOf(p).testimonial;
  if (t) return <TestimonialQuote t={t} />;
  const id = `t-${p.id}`;
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim() || !name.trim()) return;
        submitTestimonial(p.id, { rating, text: text.trim(), name: name.trim(), role: role.trim() || undefined, publish });
        toast(`Thank you, ${c.contact.split(" ")[0]}! That means a lot to the team.`);
        onDone?.();
      }}
    >
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n === 1 ? "" : "s"}`} onClick={() => setRating(n)} className={cx("text-[22px] leading-none transition", n <= rating ? "text-ink" : "text-line2 hover:text-mute")}>
            ★
          </button>
        ))}
      </div>
      <label htmlFor={`${id}-text`} className="sr-only">Your testimonial</label>
      <textarea id={`${id}-text`} rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="What was it like working with us?" className="w-full resize-y rounded-lg border border-line2 bg-panel p-3 text-base leading-relaxed text-ink sm:text-[14px]" />
      <div className="grid gap-2 sm:grid-cols-2">
        <label htmlFor={`${id}-name`} className="sr-only">Your name</label>
        <input id={`${id}-name`} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="min-h-10 rounded-lg border border-line2 bg-panel px-3 text-base text-ink sm:text-[13px]" />
        <label htmlFor={`${id}-role`} className="sr-only">Role and company</label>
        <input id={`${id}-role`} value={role} onChange={(e) => setRole(e.target.value)} placeholder="Role, company" className="min-h-10 rounded-lg border border-line2 bg-panel px-3 text-base text-ink sm:text-[13px]" />
      </div>
      <label className="flex items-center gap-2.5 text-[13px] text-mute">
        <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} className="size-4 accent-[var(--ink)]" />
        {STUDIO.name} may show this on its website
      </label>
      <div><Button type="submit" variant="primary" disabled={!text.trim() || !name.trim()}>Send testimonial</Button></div>
    </form>
  );
}
