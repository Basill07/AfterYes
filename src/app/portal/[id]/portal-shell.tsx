"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import { Shell } from "@/components/shell";
import { Card, Skeleton } from "@/components/ui";
import { pendingApprovals } from "@/lib/logic";
import { useStore } from "@/lib/store";
import type { Project } from "@/lib/types";

/** Loads the project for every portal page. Pages read it with useProject(). */
export function PortalShell({ children }: { children: ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const { ready, get } = useStore();
  const p = ready ? get(id) : undefined;
  const base = `/portal/${id}`;
  const nav = [
    { href: base, label: "Home" },
    { href: `${base}/contract`, label: "Contract" },
    { href: `${base}/tracker`, label: "Project tracker" },
    { href: `${base}/approvals`, label: "Approvals", badge: p ? pendingApprovals(p).length : 0 },
    { href: `${base}/invoices`, label: "Invoices" },
    { href: `${base}/files`, label: "Files and links" },
    { href: `${base}/thanks`, label: "Thank you" },
  ];
  const who = p ? { initial: p.client.contact[0], name: p.client.contact, sub: p.client.company } : { initial: "·", name: "Client", sub: "" };
  return (
    <Shell mode="client" nav={nav} who={who} clientHref={base}>
      {!ready ? (
        <Skeleton />
      ) : !p ? (
        <Card>
          <h1 className="text-2xl font-bold">This portal link is not valid</h1>
          <p className="mt-2 text-mute">Ask your studio for a new link, or <Link href="/portal/lumen" className="text-acc underline">open the sample portal</Link>.</p>
        </Card>
      ) : (
        children
      )}
    </Shell>
  );
}

export function useProject(): Project {
  const { id } = useParams<{ id: string }>();
  const p = useStore().get(id);
  if (!p) throw new Error("useProject must be used inside a loaded PortalShell");
  return p;
}
