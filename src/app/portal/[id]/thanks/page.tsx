"use client";

import Link from "next/link";
import { useToast } from "@/components/toast";
import { Button } from "@/components/ui";
import { formatDate } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { SECTORS } from "@/lib/sectors";
import { useProject } from "../portal-shell";

export default function Thanks() {
  const p = useProject();
  const toast = useToast();
  const first = p.client.contact.split(" ")[0];
  if (!p.completedAt)
    return (
      <article className="mx-auto w-full max-w-[720px] rounded-2xl border border-line bg-card p-10 text-center">
        <h1 className="text-3xl font-bold">Not finished yet</h1>
        <p className="mt-2 text-mute">This page appears when the last milestone is done. Launch is planned for {formatDate(p.launchDate)}.</p>
      </article>
    );
  return (
    <article className="mx-auto w-full max-w-[720px] rounded-2xl border border-line bg-card p-[clamp(22px,4vw,48px)]">
      <p className="text-[13px] text-mute">Project complete</p>
      <h1 className="mt-1 text-[clamp(30px,5vw,48px)] font-bold">Thank you, {first}</h1>
      <p className="mt-3 text-mute">It was a pleasure working on {p.client.company}&apos;s {p.title.toLowerCase()}. Everything is delivered and listed below.</p>
      <hr className="my-6 border-line" />
      <table className="w-full text-sm">
        <thead><tr className="text-left text-[12px] text-mute"><th className="pb-2 font-medium">Delivered</th><th className="pb-2 text-right font-medium">Where to find it</th></tr></thead>
        <tbody>
          {SECTORS[p.sector].deliverables.map((d) => (
            <tr key={d} className="border-t border-line"><td className="py-2.5">{d}</td><td className="py-2.5 text-right"><Link href={`/portal/${p.id}/files`} className="text-acc">Files and links</Link></td></tr>
          ))}
        </tbody>
      </table>
      <hr className="my-6 border-line" />
      <h2 className="text-[15px] font-semibold">Staying in touch</h2>
      <p className="mt-1 text-mute">You have 30 days of support. Just message {p.lead} here.</p>
      <h2 className="mt-5 text-[15px] font-semibold">Two small requests</h2>
      <p className="mt-1 text-mute">A short review helps us keep working with brands like yours. And if you know someone who needs the same help, we would love an introduction.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="accent" onClick={() => toast("Thank you! This opens a short review form in the full version.")}>Leave a short review</Button>
        <Button onClick={() => toast("Thank you! This opens an introduction form in the full version.")}>Introduce a friend</Button>
      </div>
      <p className="mt-8 text-[13px] text-mute">{p.lead} and the team at {STUDIO.name}</p>
    </article>
  );
}
