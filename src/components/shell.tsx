"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo, cx } from "./ui";

export type NavItem = { href: string; label: string; badge?: number };

function ModeSwitch({ mode, clientHref }: { mode: "agency" | "client"; clientHref: string }) {
  const item = (on: boolean) =>
    cx("grid min-h-[34px] place-items-center rounded-lg text-[13px]", on ? "bg-ink font-semibold text-bg" : "text-mute hover:text-ink");
  return (
    <div className="grid grid-cols-2 rounded-xl border border-line bg-card p-[3px]" role="tablist" aria-label="View as">
      <Link href="/studio" className={item(mode === "agency")} role="tab" aria-selected={mode === "agency"}>Agency</Link>
      <Link href={clientHref} className={item(mode === "client")} role="tab" aria-selected={mode === "client"}>Client</Link>
    </div>
  );
}

export function Shell({
  mode,
  nav,
  who,
  clientHref = "/portal/lumen",
  children,
}: {
  mode: "agency" | "client";
  nav: NavItem[];
  who: { initial: string; name: string; sub: string };
  clientHref?: string;
  children: ReactNode;
}) {
  const path = usePathname();
  // The longest matching href wins, so "/studio" is not active on "/studio/new".
  const active = nav.map((n) => n.href).filter((h) => path === h || path.startsWith(h + "/")).sort((a, b) => b.length - a.length)[0];
  const links = (small = false) =>
    nav.map((n) => (
      <Link
        key={n.href}
        href={n.href}
        aria-current={n.href === active ? "page" : undefined}
        className={cx(
          "flex flex-none items-center justify-between gap-2 rounded-lg font-medium",
          small ? "px-2.5 py-1.5 text-[13px]" : "px-2.5 py-2",
          n.href === active ? "bg-card text-ink ring-1 ring-line" : "text-mute hover:bg-card hover:text-ink",
        )}
      >
        {n.label}
        {!!n.badge && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-acc px-1.5 text-[11px] text-white">{n.badge}</span>}
      </Link>
    ));

  return (
    <div className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] md:grid-cols-[232px_minmax(0,1fr)] md:grid-rows-1">
      <aside className="hidden flex-col gap-5 border-r border-line bg-panel px-3.5 py-5 md:flex">
        <Link href="/" className="px-1.5"><Logo /></Link>
        <ModeSwitch mode={mode} clientHref={clientHref} />
        <nav className="flex flex-col gap-0.5">{links()}</nav>
        <div className="mt-auto flex items-center gap-2.5 p-2 text-[13px]">
          <span className="grid size-8 flex-none place-items-center rounded-full bg-accs text-[13px] font-semibold text-acc">{who.initial}</span>
          <div>
            <b>{who.name}</b>
            <div className="text-mute">{who.sub}</div>
          </div>
        </div>
      </aside>
      <div className="flex flex-col gap-2.5 border-b border-line bg-panel px-4 py-3 md:hidden">
        <div className="flex items-center justify-between gap-3">
          <Link href="/"><Logo /></Link>
          <div className="w-44"><ModeSwitch mode={mode} clientHref={clientHref} /></div>
        </div>
        <nav className="flex gap-1 overflow-x-auto [scrollbar-width:none]">{links(true)}</nav>
      </div>
      <main className="overflow-auto px-4 pt-5 pb-10 sm:px-8 sm:py-9">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}
