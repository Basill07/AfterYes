import { STAGES } from "@/lib/logic";
import { cx } from "./ui";

/** Thin five-step line from "Signed" to "Thank you". `current` is the active stage index (5 = all done). */
export function Journey({ current }: { current: number }) {
  return (
    <ol className="grid grid-cols-5 gap-2" aria-label={`Stage ${Math.min(current + 1, 5)} of 5`}>
      {STAGES.map((s, i) => (
        <li key={s} className="flex flex-col gap-2">
          <span className={cx("h-[3px] rounded-full", i < current ? "bg-ink" : i === current ? "bg-ink/50" : "bg-line")} />
          <span className={cx("text-[11px] sm:text-[12px]", i <= current ? "text-ink" : "text-faint")}>
            <span className="mr-1.5 text-faint tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            {s}
          </span>
        </li>
      ))}
    </ol>
  );
}
