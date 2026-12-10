import { STAGES } from "@/lib/logic";
import { cx } from "./ui";

/** The five-step line from "Signed" to "Thank you". `current` is the active stage index (5 = all done). */
export function Journey({ current }: { current: number }) {
  return (
    <div className="relative grid grid-cols-5" aria-label={`Stage ${Math.min(current + 1, 5)} of 5`}>
      <div className="absolute top-[15px] right-[10%] left-[10%] h-0.5 bg-line" />
      <div className="absolute top-[15px] left-[10%] h-0.5 bg-acc transition-[width] duration-700" style={{ width: `${Math.min(current, 4) * 20}%` }} />
      {STAGES.map((s, i) => (
        <div key={s} className={cx("relative px-1 text-center text-[11px] sm:text-xs", i <= current ? "text-ink" : "text-mute")}>
          <span
            className={cx(
              "mx-auto mb-2 grid size-8 place-items-center rounded-full border-2 text-xs font-semibold",
              i < current ? "border-acc bg-acc text-white" : i === current ? "border-acc bg-card text-acc" : "border-line bg-card",
            )}
          >
            {i < current ? "✓" : i + 1}
          </span>
          {s}
        </div>
      ))}
    </div>
  );
}
