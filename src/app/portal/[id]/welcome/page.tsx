"use client";

import Link from "next/link";
import { Doc, DocSection } from "@/components/ui";
import { formatDate } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { SECTORS } from "@/lib/sectors";
import { useProject } from "../portal-shell";

export default function Welcome() {
  const p = useProject();
  const pack = SECTORS[p.sector];
  const first = p.client.contact.split(" ")[0];
  const base = `/portal/${p.id}`;
  return (
    <Doc kind="Welcome document" company={STUDIO.name} title="Welcome">
      <p className="text-mute">
        Hey {first},<br />
        Thank you for choosing {STUDIO.name}. We are excited to work with you on {p.client.company}&apos;s {p.title.toLowerCase()}.
        Here is everything you need to get started.
      </p>
      <DocSection n={1} title="What happens next">
        <ul className="flex flex-col gap-1">
          {pack.milestones.map((m, i) => (
            <li key={m}><b>{m}.</b> {["We learn about your business and agree the plan.", "You see the work before it goes live.", "You approve it or ask for changes in the portal.", "We go live after your approval."][i] ?? ""}</li>
          ))}
        </ul>
      </DocSection>
      <DocSection n={2} title="Client portal access">
        <p>We made a personal portal for you. It has everything for your project in one place: status, files, approvals and invoices.</p>
        <p className="mt-1"><b>Access it here:</b> <Link href={base} className="text-ink underline">your client portal</Link></p>
      </DocSection>
      <DocSection n={3} title="Before we begin">
        <p>Please sign the agreement and share your brand assets, logins and any reference work you like. It helps us understand your business, goals and taste.</p>
        <p className="mt-1"><b>Sign here:</b> <Link href={`${base}/contract`} className="text-ink underline">service agreement</Link></p>
      </DocSection>
      <DocSection n={4} title="Invoices and updates">
        <p>Invoices, receipts and project files live in the portal. We post an update every Friday and reply to messages within one working day.</p>
      </DocSection>
      <DocSection title="Your contact">
        <p>{p.lead}, project lead · Launch planned for {formatDate(p.launchDate)}</p>
      </DocSection>
    </Doc>
  );
}
