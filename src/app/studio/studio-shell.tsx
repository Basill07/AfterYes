"use client";

import type { ReactNode } from "react";
import { Shell } from "@/components/shell";
import { openRequests } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";

export function StudioShell({ children }: { children: ReactNode }) {
  const { data, ready } = useStore();
  const nav = [
    { href: "/studio", label: "Dashboard" },
    { href: "/studio/clients", label: "Clients" },
    { href: "/studio/requests", label: "Requests", badge: ready ? openRequests(data).length : 0 },
    { href: "/studio/new", label: "New project" },
    { href: "/studio/packs", label: "Sector packs" },
  ];
  return (
    <Shell mode="agency" nav={nav} who={{ initial: STUDIO.owner[0], name: STUDIO.owner, sub: STUDIO.name }}>
      {children}
    </Shell>
  );
}
