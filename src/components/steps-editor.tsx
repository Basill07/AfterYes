"use client";

import { addDays, daysBetween, formatDate, uid, type Step } from "@/lib/logic";
import { Button, cx } from "./ui";

const field = "min-h-10 w-full rounded-lg border border-line bg-panel px-3 text-base text-ink sm:text-[14px]";

/** Ordered list of project steps, each with a person and an estimated completion date. */
export function StepsEditor({ steps, onChange, start, lead }: { steps: Step[]; onChange: (s: Step[]) => void; start: string; lead: string }) {
  const set = (i: number, patch: Partial<Step>) => onChange(steps.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const move = (i: number, by: number) => {
    const j = i + by;
    if (j < 0 || j >= steps.length) return;
    const next = [...steps];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const last = steps.at(-1)?.due ?? start;
  const end = steps.map((s) => s.due).sort().at(-1);

  return (
    <div className="flex flex-col gap-2">
      <div className="hidden grid-cols-[28px_minmax(0,1fr)_150px_170px_88px] gap-2 px-1 text-[10.5px] tracking-[0.16em] text-mute uppercase md:grid">
        <span />
        <span>Step</span>
        <span>Who</span>
        <span>Done by</span>
        <span />
      </div>
      {steps.map((s, i) => {
        const late = i > 0 && s.due < steps[i - 1].due;
        return (
          <div key={s.id} className="grid grid-cols-[28px_minmax(0,1fr)] items-center gap-2 rounded-xl border border-line bg-card p-2 md:grid-cols-[28px_minmax(0,1fr)_150px_170px_88px] md:border-0 md:bg-transparent md:p-0">
            <span className="text-center text-[12px] text-faint tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            <label className="sr-only" htmlFor={`st-${s.id}`}>Step {i + 1}</label>
            <input id={`st-${s.id}`} value={s.title} onChange={(e) => set(i, { title: e.target.value })} placeholder="What gets done" className={cx(field, "font-medium")} />
            <span className="md:hidden" />
            <label className="sr-only" htmlFor={`so-${s.id}`}>Who does step {i + 1}</label>
            <input id={`so-${s.id}`} value={s.owner} onChange={(e) => set(i, { owner: e.target.value })} placeholder="Who" className={field} />
            <span className="md:hidden" />
            <label className="sr-only" htmlFor={`sd-${s.id}`}>Estimated date for step {i + 1}</label>
            <input id={`sd-${s.id}`} type="date" min={start} value={s.due} onChange={(e) => set(i, { due: e.target.value })} className={cx(field, late && "border-warn")} title={late ? "Earlier than the step before" : undefined} />
            <span className="md:hidden" />
            <span className="flex justify-end gap-0.5 text-mute">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${s.title || "step"} up`} className="grid size-8 place-items-center rounded-md hover:bg-raise hover:text-ink disabled:opacity-30">↑</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === steps.length - 1} aria-label={`Move ${s.title || "step"} down`} className="grid size-8 place-items-center rounded-md hover:bg-raise hover:text-ink disabled:opacity-30">↓</button>
              <button type="button" onClick={() => onChange(steps.filter((_, j) => j !== i))} disabled={steps.length === 1} aria-label={`Remove ${s.title || "step"}`} className="grid size-8 place-items-center rounded-md hover:bg-raise hover:text-ink disabled:opacity-30">×</button>
            </span>
          </div>
        );
      })}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <Button type="button" variant="ghost" onClick={() => onChange([...steps, { id: uid(), title: "", owner: lead, due: addDays(last, 7) }])}>+ Add step</Button>
        {end && <span className="text-[13px] text-mute">Delivery <b className="font-semibold text-ink">{formatDate(end)}</b> · {Math.max(0, Math.round(daysBetween(start, end) / 7))} weeks</span>}
      </div>
    </div>
  );
}
