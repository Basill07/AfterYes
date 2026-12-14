"use client";

import { useToast } from "@/components/toast";
import { Button, Doc, DocSection, Label } from "@/components/ui";
import { firstName, formatDate } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { SECTORS } from "@/lib/sectors";
import type { Client, Project } from "@/lib/types";

/** Thank-you document shown once a project is complete, with a review and referral ask. */
export function ThanksDoc({ p, c }: { p: Project; c: Client }) {
  const toast = useToast();
  return (
    <Doc kind="Thank you" company={STUDIO.name} title="Thank you">
      <DocSection title="Appreciation">
        <p>Thank you for the opportunity to work with you, {firstName(c.contact)}. We enjoyed building something that represents {c.company} with clarity and intent.</p>
      </DocSection>
      <DocSection title="Completion">
        <p>The project was completed on {formatDate(p.completedAt ?? "")}. Everything we delivered:</p>
        <div className="mt-4">
          <div className="border-b border-line pb-2"><Label as="span">Delivered</Label></div>
          {SECTORS[p.sector].deliverables.map((d) => <div key={d} className="border-b border-line py-2.5 text-ink">{d}</div>)}
        </div>
      </DocSection>
      <DocSection title="Staying connected">
        <p>Need something new? Send a request from your account and we will reply with a quote. Support period: <b>30 days</b>.</p>
      </DocSection>
      <DocSection title="Two small requests">
        <p>A short testimonial helps us keep working with brands like yours. And if you know someone who could use the same help, we would love an introduction.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => toast("Thank you! This opens a short review form in the full version.")}>Leave a testimonial</Button>
          <Button onClick={() => toast("Thank you! This opens an introduction form in the full version.")}>Introduce someone</Button>
        </div>
      </DocSection>
    </Doc>
  );
}
