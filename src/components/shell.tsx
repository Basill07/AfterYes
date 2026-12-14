"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Label, Logo, cx } from "./ui";

export type NavItem = { href: string; label: string; badge?: number; heading?: undefined } | { heading: string; href?: undefined; label?: undefined; badge?: undefined };

function ModeSwitch({ mode, clientHref }: { mode: "agency" | "client"; clientHref: string }) {
  const item = (on: boolean) => cx("grid min-h-8 place-items-center rounded-full text-[12px]", on ? "bg-ink font-semibold text-bg" : "text-mute hover:text-ink");
  return (
    <div className="grid grid-cols-2 rounded-full border border-line p-[3px]" role="tablist" aria-label="View as">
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
  const active = nav
    .flatMap((n) => (n.href ? [n.href] : []))
    .filter((h) => path === h || path.startsWith(h + "/"))
    .sort((a, b) => b.length - a.length)[0];
  const links = (small = false) =>
    nav.map((n) =>
      n.heading !== undefined ? (
        small ? null : <Label key={"h-" + n.heading} as="p" className="mt-4 mb-1 px-2.5 text-faint">{n.heading}</Label>
      ) : (
      <Link
        key={n.href}
        href={n.href}
        aria-current={n.href === active ? "page" : undefined}
        className={cx(
          "flex flex-none items-center justify-between gap-2 rounded-md text-[13px]",
          small ? "px-2.5 py-1.5" : "px-2.5 py-[7px]",
          n.href === active ? "bg-raise text-ink" : "text-mute hover:text-ink",
        )}
      >
        <span className="truncate">{n.label}</span>
        {!!n.badge && <span className="grid h-[18px] min-w-[18px] flex-none place-items-center rounded-full bg-ink px-1.5 text-[10px] font-semibold text-bg">{n.badge}</span>}
      </Link>
      ),
    );
  const title = mode === "agency" ? "Studio" : "Client portal";

  return (
    <div className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] md:grid-cols-[220px_minmax(0,1fr)] md:grid-rows-1">
      <aside className="hidden min-h-0 flex-col gap-6 border-r border-line bg-bg px-3 py-5 md:flex">
        <Link href="/" className="px-2.5"><Logo small /></Link>
        {mode === "agency" && (
          <Link href="/studio/new" className="mx-1 flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-ink text-[13px] font-semibold text-bg transition hover:opacity-90">
            <span aria-hidden className="text-[16px] leading-none">+</span> New project
          </Link>
        )}
        <div className="flex min-h-0 flex-col gap-2">
          <Label as="p" className="px-2.5 font-semibold text-ink">{title}</Label>
          <nav className="flex flex-col gap-0.5 overflow-y-auto">{links()}</nav>
        </div>
        <div className="mt-auto flex flex-col gap-4">
          <div className="flex items-center gap-2.5 px-2.5 text-[12px]">
            <span className="grid size-7 flex-none place-items-center rounded-full border border-line2 text-[11px] font-semibold">{who.initial}</span>
            <div className="leading-tight">
              <div className="font-medium">{who.name}</div>
              <div className="text-mute">{who.sub}</div>
            </div>
          </div>
          <ModeSwitch mode={mode} clientHref={clientHref} />
        </div>
      </aside>
      <div className="flex flex-col gap-2.5 border-b border-line bg-bg px-4 py-3 md:hidden">
        <div className="flex items-center justify-between gap-3">
          <Link href="/"><Logo small /></Link>
          <div className="w-40"><ModeSwitch mode={mode} clientHref={clientHref} /></div>
        </div>
        <nav className="flex gap-1 overflow-x-auto [scrollbar-width:none]">{links(true)}</nav>
      </div>
      <main className="overflow-auto bg-panel px-4 pt-6 pb-12 sm:px-10 sm:py-10">
        <div className="mx-auto flex max-w-[1080px] flex-col gap-9">{children}</div>
      </main>
    </div>
  );
}
