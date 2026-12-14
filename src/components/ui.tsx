import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

export function Card({ className, ...p }: ComponentProps<"div">) {
  return <div className={cx("rounded-xl border border-line bg-card p-5", className)} {...p} />;
}

/** Tiny tracked caps label used for section headings and table heads. */
export function Label({ children, className, as: As = "h2" }: { children: ReactNode; className?: string; as?: "h2" | "h3" | "span" | "p" }) {
  return <As className={cx("font-sans text-[10.5px] font-medium tracking-[0.16em] text-mute uppercase", className)}>{children}</As>;
}

export function Section({ label, action, children, className }: { label: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <Label>{label}</Label>
        {action}
      </div>
      {children}
    </section>
  );
}

type Variant = "default" | "primary" | "ghost";
const variants: Record<Variant, string> = {
  default: "border-line2 bg-transparent text-ink hover:bg-raise",
  primary: "border-ink bg-ink text-bg font-semibold hover:opacity-90",
  ghost: "border-transparent bg-transparent text-mute hover:text-ink",
};
const btn = "inline-flex min-h-9 items-center justify-center gap-2 rounded-full border px-4 text-[13px] transition disabled:opacity-40";

export function Button({ variant = "default", className, ...p }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={cx(btn, variants[variant], className)} {...p} />;
}

export function ButtonLink({ variant = "default", className, ...p }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={cx(btn, variants[variant], className)} {...p} />;
}

/** Status pill. "solid" is the finished state (white), "outline" is open, "dot" variants add a coloured dot. */
type Tone = "solid" | "outline" | "warn" | "bad" | "ok" | "muted";
export function Pill({ tone = "outline", children }: { tone?: Tone; children: ReactNode }) {
  const dot = tone === "warn" ? "bg-warn" : tone === "bad" ? "bg-bad" : tone === "ok" ? "bg-ok" : null;
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[11px] font-medium whitespace-nowrap",
        tone === "solid" ? "bg-ink text-bg" : tone === "muted" ? "bg-raise text-mute" : "border border-line2 text-ink",
      )}
    >
      {dot && <span className={cx("size-1.5 rounded-full", dot)} />}
      {children}
    </span>
  );
}

export function Bar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cx("h-[3px] overflow-hidden rounded-full bg-line", className)}>
      <div className="h-full rounded-full bg-ink transition-[width] duration-700" style={{ width: `${value}%` }} />
    </div>
  );
}

/** Small label over a value, as in "Status / On track". */
export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-card px-4 py-3.5">
      <Label as="p">{label}</Label>
      <div className="mt-1.5 font-display text-[19px] font-semibold tracking-tight">{value}</div>
      {sub && <div className="mt-0.5 text-[12px] text-mute">{sub}</div>}
    </div>
  );
}

export function IconBox({ children }: { children: ReactNode }) {
  return <span className="grid size-10 place-items-center rounded-xl border border-line2 text-ink">{children}</span>;
}

export const MenuIcon = () => (
  <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
    <path d="M5 6.5h10M5 10h10M5 13.5h10" />
  </svg>
);

export function PageHead({ title, sub, action, icon = false }: { title: ReactNode; sub?: ReactNode; action?: ReactNode; icon?: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      {icon && <IconBox><MenuIcon /></IconBox>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-[clamp(28px,3.4vw,40px)] font-bold">{title}</h1>
          {sub && <p className="mt-2 text-[15px] text-mute">{sub}</p>}
        </div>
        {action}
      </div>
    </div>
  );
}

export function Logo({ small = false }: { small?: boolean }) {
  return (
    <span className={cx("flex items-center gap-2.5 font-display font-bold tracking-tight", small ? "text-[15px]" : "text-[18px]")}>
      <span className="grid size-[24px] place-items-center rounded-[7px] bg-ink">
        <svg viewBox="0 0 16 16" className="size-[14px] text-bg" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 8.5l3.2 3L12 4.5" />
          <circle cx="12" cy="4.5" r="1.6" fill="var(--acc)" stroke="none" />
        </svg>
      </span>
      <span>After<span className="text-acc">Yes</span></span>
    </span>
  );
}

export function Skeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy>
      <div className="size-10 animate-pulse rounded-xl bg-card" />
      <div className="h-10 w-72 animate-pulse rounded-lg bg-card" />
      <div className="grid grid-cols-3 gap-3"><div className="h-20 animate-pulse rounded-xl bg-card" /><div className="h-20 animate-pulse rounded-xl bg-card" /><div className="h-20 animate-pulse rounded-xl bg-card" /></div>
      <div className="h-64 animate-pulse rounded-xl bg-card" />
    </div>
  );
}

/** A document page: tiny header row, huge uppercase title, numbered sections. */
export function Doc({ kind, company, title, paper = false, children }: { kind: string; company: string; title: string; paper?: boolean; children: ReactNode }) {
  return (
    <article className={cx("mx-auto w-full max-w-[760px] rounded-lg border px-[clamp(22px,5vw,64px)] pt-7 pb-14", paper ? "paper border-transparent" : "border-line bg-[#050506]")}>
      <div className="flex justify-between gap-4">
        <Label as="span">{kind}</Label>
        <Label as="span">{company}</Label>
      </div>
      <h1 className="mt-[clamp(48px,9vw,110px)] font-display text-[clamp(40px,7vw,68px)] leading-[0.95] font-extrabold tracking-[-0.03em] uppercase">{title}</h1>
      <div className="mt-8 flex flex-col gap-8 text-[14px] leading-relaxed">{children}</div>
    </article>
  );
}

export function DocSection({ n, title, children }: { n?: number; title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-5">
      <h2 className="flex items-baseline gap-3 font-sans text-[14px] font-semibold tracking-normal">
        {n !== undefined && <span className="text-[12px] font-normal text-faint tabular-nums">{String(n).padStart(2, "0")}</span>}
        {title}
      </h2>
      <div className="mt-2 text-mute [&_b]:font-semibold [&_b]:text-ink">{children}</div>
    </section>
  );
}

export { cx };
