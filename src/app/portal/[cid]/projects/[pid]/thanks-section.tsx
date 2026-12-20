"use client";

import { useToast } from "@/components/toast";
import { Button, Doc, DocSection } from "@/components/ui";
import { HandoverClient, SupportCountdown, TestimonialForm } from "@/components/wrap-up";
import { firstName, formatDate } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import type { Client, Project } from "@/lib/types";

/** Thank-you document shown once a project is complete: handover checklist, support countdown, testimonial and referral ask. */
export function ThanksDoc({ p, c }: { p: Project; c: Client }) {
  const toast = useToast();
  return (
    <Doc kind="Thank you" company={STUDIO.name} title="Thank you">
      <DocSection title="Appreciation">
        <p>Thank you for the opportunity to work with you, {firstName(c.contact)}. We enjoyed building something that represents {c.company} with clarity and intent.</p>
      </DocSection>
      <DocSection title="Handover">
        <p>The project was completed on {formatDate(p.completedAt ?? "")}. Here is everything we delivered. Mark each item received once you have it.</p>
        <HandoverClient p={p} c={c} />
      </DocSection>
      <DocSection title="Support">
        <p className="mb-4">If anything we built needs fixing, tell us in the chat while support runs. Need something new? Send a request from your account and we will reply with a quote.</p>
        <SupportCountdown p={p} />
      </DocSection>
      <DocSection title="A short testimonial">
        <p className="mb-4">A few words help us keep working with brands like yours.</p>
        <TestimonialForm p={p} c={c} />
      </DocSection>
      <DocSection title="Know someone?">
        <p>If you know someone who could use the same help, we would love an introduction.</p>
        <div className="mt-4"><Button onClick={() => toast("Thank you! This opens an introduction form in the full version.")}>Introduce someone</Button></div>
      </DocSection>
    </Doc>
  );
}
