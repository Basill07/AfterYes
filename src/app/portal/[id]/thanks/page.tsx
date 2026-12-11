"use client";

import Link from "next/link";
import { useToast } from "@/components/toast";
import { Button, Doc, DocSection, Label, PageHead } from "@/components/ui";
import { formatDate } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { SECTORS } from "@/lib/sectors";
import { useProject } from "../portal-shell";

export default function Thanks() {
  const p = useProject();
  const toast = useToast();
  if (!p.completedAt)
    return <PageHead title="Not finished yet" sub={`This document arrives when the last milestone is done. Launch is planned for ${formatDate(p.launchDate)}.`} />;
  return (
    <Doc kind="Thank you" company={STUDIO.name} title="Thank you">
      <DocSection title="Appreciation">
        <p>Thank you for the opportunity to work with you, {p.client.contact.split(" ")[0]}. We appreciate the trust you placed in us and enjoyed building something that represents {p.client.company} with clarity and intent.</p>
      </DocSection>
      <DocSection title="Completion">
        <p>The project is complete and all final files have been delivered on {formatDate(p.completedAt)}.</p>
        <div className="mt-4">
          <div className="grid grid-cols-2 gap-4 border-b border-line pb-2"><Label as="span">Delivered</Label><Label as="span">Where to find it</Label></div>
          {SECTORS[p.sector].deliverables.map((d) => (
            <div key={d} className="grid grid-cols-2 gap-4 border-b border-line py-2.5"><span className="text-ink">{d}</span><Link href={`/portal/${p.id}/files`} className="text-ink underline underline-offset-4">Files and links</Link></div>
          ))}
        </div>
      </DocSection>
      <DocSection title="Staying connected">
        <p>If you need updates, enhancements or a fresh direction, we are always happy to help. Support period: <b>30 days</b>. Message {p.lead} here any time.</p>
      </DocSection>
      <DocSection title="Two small requests">
        <p>A short testimonial helps us keep working with brands like yours. And if you know someone who could use the same help, we would love an introduction.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => toast("Thank you! This opens a short review form in the full version.")}>Leave a testimonial</Button>
          <Button onClick={() => toast("Thank you! This opens an introduction form in the full version.")}>Introduce someone</Button>
        </div>
      </DocSection>
      <p className="border-t border-line pt-5 text-[12px] text-faint">{p.lead}, project lead · {STUDIO.name}</p>
    </Doc>
  );
}
