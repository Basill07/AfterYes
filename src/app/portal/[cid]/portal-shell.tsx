"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import { Shell, type NavItem } from "@/components/shell";
import { ButtonLink, PageHead, Skeleton } from "@/components/ui";
import { clientProjects, clientTodos } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";
import type { Client } from "@/lib/types";

/** Loads the client account for every portal page. Pages read it with useClient(). */
export function PortalShell({ children }: { children: ReactNode }) {
  const { cid } = useParams<{ cid: string }>();
  const { ready, client, data } = useStore();
  const c = ready ? client(cid) : undefined;
  const base = `/portal/${cid}`;
  const todo = c ? clientTodos(data, c.id) : null;
  const nav: NavItem[] = [
    { href: base, label: "Home" },
    { href: `${base}/messages`, label: "Messages", badge: todo?.confirms.length },
    { href: `${base}/contracts`, label: "Contracts", badge: todo?.contracts.length },
    { href: `${base}/invoices`, label: "Invoices", badge: todo?.invoices.length },
    { href: `${base}/requests`, label: "Requests", badge: todo?.quotes.length },
  ];
  if (c) {
    nav.push({ heading: "Projects" });
    for (const p of clientProjects(data, c.id)) nav.push({ href: `${base}/projects/${p.id}`, label: p.title });
  }
  const who = c ? { initial: c.contact[0], name: c.contact, sub: c.company } : { initial: "·", name: "Client", sub: "" };
  return (
    <Shell mode="client" nav={nav} who={who} clientHref={base}>
      {children}
    </Shell>
  );
}

/**
 * Wraps each portal page. The layout always renders its page (so Next.js can validate the route);
 * the page shows a skeleton, an error or the invite prompt until the account is loaded and active.
 */
export function ClientGate({ children }: { children: ReactNode }) {
  const { cid } = useParams<{ cid: string }>();
  const { ready, client } = useStore();
  const c = ready ? client(cid) : undefined;
  if (!ready) return <Skeleton />;
  if (!c) return <PageHead title="This account does not exist" sub={<>Ask your studio for a new invite, or <Link href="/portal/lumen" className="text-ink underline">open the sample account</Link>.</>} />;
  if (!c.joinedAt)
    return (
      <PageHead
        title="Your account is waiting"
        sub={`${STUDIO.name} has set up an account for ${c.company}. ${c.access === "password" ? "Sign in with the details they emailed you." : "Open your invite to set your password."}`}
        action={<ButtonLink href={c.access === "password" ? "/login" : `/invite/${c.inviteCode}`} variant="primary">{c.access === "password" ? "Sign in" : "Accept invite"}</ButtonLink>}
      />
    );
  return children;
}

export function useClient(): Client {
  const { cid } = useParams<{ cid: string }>();
  const c = useStore().client(cid);
  if (!c) throw new Error("useClient must be used inside a loaded PortalShell");
  return c;
}
