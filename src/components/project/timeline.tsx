import { daysBetween, formatDate, isoDate } from "@/lib/logic";
import type { Task } from "@/lib/types";
import { Pill, cx } from "../ui";

/** Every step with its estimated completion date, in order. Read-only; shown to the client. */
export function Timeline({ tasks }: { tasks: Task[] }) {
  const today = isoDate();
  const steps = [...tasks].sort((a, b) => a.due.localeCompare(b.due));
  return (
    <ol className="flex flex-col">
      {steps.map((t, i) => {
        const late = t.status !== "done" && t.due < today;
        const days = daysBetween(today, t.due);
        return (
          <li key={t.id} className="grid grid-cols-[20px_minmax(0,1fr)_auto] gap-x-4">
            <div className="flex flex-col items-center">
              <span className={cx("mt-1.5 grid size-3.5 place-items-center rounded-full border", t.status === "done" ? "border-ink bg-ink" : t.status === "doing" ? "border-ink" : "border-line2")}>
                {t.status === "doing" && <span className="size-1.5 rounded-full bg-ink" />}
              </span>
              {i < steps.length - 1 && <span className={cx("w-px flex-1", t.status === "done" ? "bg-ink/60" : "bg-line2")} />}
            </div>
            <div className="pb-6">
              <p className={cx("text-[15px] font-semibold", t.status === "done" && "text-mute line-through decoration-line2")}>{t.title}</p>
              <p className="text-[12.5px] text-mute">{t.owner}{t.fromRequest ? " · from your request" : ""}</p>
            </div>
            <div className="flex flex-col items-end gap-1 pb-6 text-right">
              <span className="text-[14px] font-medium tabular-nums">{formatDate(t.due)}</span>
              {t.status === "done" ? <Pill tone="solid">Done</Pill> : t.status === "doing" ? <Pill>In progress</Pill> : late ? <Pill tone="warn">Running late</Pill> : <span className="text-[12px] text-faint">{days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`}</span>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
