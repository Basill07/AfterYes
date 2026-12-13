"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Table } from "@/components/table";
import { CopyInvite } from "@/components/copy-invite";
import { Button, ButtonLink, Label, PageHead, Pill, Section, Skeleton } from "@/components/ui";
import { clientProjects, formatWhen, newClient, openRequests, pendingConfirms, chatOf } from "@/lib/logic";
import { useStore } from "@/lib/store";
import type { Client } from "@/lib/types";

const field = "min-h-10 w-full rounded-lg border border-line bg-panel px-3 text-base text-ink sm:text-[14px]";

export default function Clients() {
  const { ready, data, addClient } = useStore();
  const params = useSearchParams();
  const [open, setOpen] = useState(params.get("invite") === "1");
  const [f, setF] = useState({ company: "", contact: "", email: "" });
  const [created, setCreated] = useState<Client | null>(null);
  if (!ready) return <Skeleton />;

  return (
    <>
      <PageHead
        title="Clients"
        sub="When a client says yes, invite them to their own account. One account holds every project you do for them."
        action={<Button variant="primary" onClick={() => { setOpen(true); setCreated(null); }}>Invite a client</Button>}
      />

      {open && (
        <Section label="Invite a client">
          {created ? (
            <div className="flex flex-col gap-4 rounded-xl border border-ink bg-card p-5">
              <div>
                <h2 className="font-sans text-[16px] font-semibold tracking-normal">{created.company} is invited</h2>
                <p className="text-[13px] text-mute">Send {created.contact} this link. It opens a welcome page where they set a password. Next, create their first project.</p>
              </div>
              <code className="overflow-x-auto rounded-lg bg-panel px-3 py-2 text-[13px]">/invite/{created.inviteCode}</code>
              <div className="flex flex-wrap gap-2">
                <CopyInvite c={created} variant="primary" />
                <ButtonLink href={`/studio/new?client=${created.id}`}>Create their first project</ButtonLink>
                <ButtonLink href={`/invite/${created.inviteCode}`}>Preview the invite</ButtonLink>
              </div>
            </div>
          ) : (
            <form
              className="grid gap-4 rounded-xl border border-line bg-card p-5 sm:grid-cols-[repeat(3,minmax(0,1fr))_auto] sm:items-end"
              onSubmit={(e) => {
                e.preventDefault();
                if (!f.company.trim() || !f.contact.trim() || !f.email.includes("@")) return;
                const c = newClient(f.company.trim(), f.contact.trim(), f.email.trim());
                addClient(c);
                setCreated(c);
                setF({ company: "", contact: "", email: "" });
              }}
            >
              {([["company", "Company", "Juniper Yoga"], ["contact", "Contact person", "Anika Rao"], ["email", "Email", "anika@juniper.example"]] as const).map(([k, l, ph]) => (
                <div key={k} className="flex flex-col gap-1.5">
                  <label htmlFor={`c-${k}`}><Label as="span">{l}</Label></label>
                  <input id={`c-${k}`} type={k === "email" ? "email" : "text"} value={f[k]} onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))} placeholder={ph} className={field} required />
                </div>
              ))}
              <Button type="submit" variant="primary" className="min-h-10">Create invite</Button>
            </form>
          )}
        </Section>
      )}

      <Section label={`All clients · ${data.clients.length}`}>
        <Table
          cols="minmax(0,1.6fr) minmax(0,1.6fr) minmax(0,0.7fr) minmax(0,1fr) 170px"
          head={["Client", "Projects", "Open items", "Last message", "Account"]}
          rows={data.clients.map((c) => {
            const ps = clientProjects(data, c.id);
            const chat = chatOf(data, c.id);
            const items = openRequests(data, c.id).length + pendingConfirms(chat).length + ps.filter((p) => p.contract.status !== "signed").length;
            const last = chat.at(-1);
            return {
              key: c.id,
              cells: [
                <Link key="c" href={`/studio/clients/${c.id}`} className="block hover:underline">
                  <b className="font-semibold">{c.company}</b>
                  <span className="block text-[12px] text-mute">{c.contact} · {c.email}</span>
                </Link>,
                <span key="p" className="text-mute">{ps.map((p) => p.title).join(", ") || "None yet"}</span>,
                <span key="i" className="tabular-nums">{items || "—"}</span>,
                <span key="l" className="text-mute">{last ? formatWhen(last.at) : "—"}</span>,
                c.joinedAt ? <Pill key="a" tone="solid">Active</Pill> : <CopyInvite key="a" c={c} />,
              ],
            };
          })}
        />
      </Section>
    </>
  );
}
