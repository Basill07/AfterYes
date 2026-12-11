import type { ReactNode } from "react";
import { Label, cx } from "./ui";

/**
 * Hairline table in the editorial style. Columns collapse to labelled rows on phones.
 * `cols` is a CSS grid-template-columns value for md and up.
 */
export function Table({ cols, head, rows, empty }: { cols: string; head: string[]; rows: { key: string; cells: ReactNode[]; href?: string }[]; empty?: string }) {
  return (
    <div className="flex flex-col">
      <div className="hidden gap-4 border-b border-line pb-2.5 md:grid" style={{ gridTemplateColumns: cols }}>
        {head.map((h, i) => <Label key={h} as="span" className={cx(i === head.length - 1 && "text-right")}>{h}</Label>)}
      </div>
      {rows.map((r) => (
        <div key={r.key} className="grid grid-cols-[minmax(0,1fr)] gap-1.5 border-b border-line py-3.5 text-[13px] md:items-center md:gap-4 md:[grid-template-columns:var(--cols)]" style={{ "--cols": cols } as React.CSSProperties}>
          {r.cells.map((c, i) => (
            <div key={i} className={cx("flex items-center justify-between gap-3 md:block", i === r.cells.length - 1 && "md:text-right")}>
              <Label as="span" className="md:hidden">{head[i]}</Label>
              <div className={cx(i === r.cells.length - 1 && "md:flex md:justify-end")}>{c}</div>
            </div>
          ))}
        </div>
      ))}
      {!rows.length && empty && <p className="py-4 text-[13px] text-mute">{empty}</p>}
    </div>
  );
}
