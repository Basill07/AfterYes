import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

export function Card({ className, ...p }: ComponentProps<"div">) {
  return <div className={cx("rounded-2xl border border-line bg-card p-5", className)} {...p} />;
}

type Variant = "default" | "primary" | "accent" | "ghost";
const variants: Record<Variant, string> = {
  default: "border-line bg-card text-ink hover:bg-panel",
  primary: "border-ink bg-ink text-bg font-semibold hover:opacity-90",
  accent: "border-acc bg-acc text-white font-semibold hover:opacity-90",
  ghost: "border-transparent bg-transparent text-mute hover:text-ink",
};
const btn = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 text-sm transition disabled:opacity-50";

export function Button({ variant = "default", className, ...p }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={cx(btn, variants[variant], className)} {...p} />;
}

export function ButtonLink({ variant = "default", className, ...p }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={cx(btn, variants[variant], className)} {...p} />;
}

type Tone = "neutral" | "ok" | "warn" | "bad" | "accent";
const tones: Record<Tone, string> = {
  neutral: "bg-panel text-mute",
  ok: "bg-oks text-ok",
  warn: "bg-warns text-warn",
  bad: "bg-bads text-bad",
  accent: "bg-accs text-acc",
};
export function Tag({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={cx("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>;
}

export function Bar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cx("h-1.5 overflow-hidden rounded-full bg-panel", className)}>
      <div className="h-full rounded-full bg-acc transition-[width] duration-700" style={{ width: `${value}%` }} />
    </div>
  );
}

export function PageHead({ title, sub, action }: { title: ReactNode; sub?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[clamp(26px,3.2vw,36px)] font-bold">{title}</h1>
        {sub && <p className="mt-1.5 text-mute">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5 font-display text-[19px] font-bold tracking-tight">
      <span className="relative grid size-[26px] place-items-center rounded-lg bg-ink">
        <svg viewBox="0 0 16 16" className="size-[15px] text-bg" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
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
      <div className="h-9 w-64 animate-pulse rounded-lg bg-panel" />
      <div className="h-28 animate-pulse rounded-2xl bg-panel" />
      <div className="h-64 animate-pulse rounded-2xl bg-panel" />
    </div>
  );
}

export { cx };
