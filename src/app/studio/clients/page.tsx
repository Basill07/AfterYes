"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AccessChoice, AccessDetails } from "@/components/client-access";
import { CopyInvite } from "@/components/copy-invite";
import { Table } from "@/components/table";
import { Button, ButtonLink, Label, PageHead, Pill, Section, Skeleton } from "@/components/ui";
import { chatOf, clientProjects, formatWhen, newClient, openRequests, pendingConfirms } from "@/lib/logic";
import { useStore } from "@/lib/store";
import type { Client } from "@/lib/types";

const field = "min-h-10 w-full rounded-lg border border-line bg-panel px-3 text-base text-ink sm:text-[14px]";

export default function Clients() {
  const { ready, data, addClient } = useStore();
  const params = useSearchParams();
  const [open, setOpen] = useState(params.get("invite") === "1");
  const [f, setF] = useState({ company: "", contact: "", email: "" });
  const [access, setAccess] = useState<Client["access"]>("invite");
  const [created, setCreated] = useState<Client | null>(null);
  if (!ready) return <Skeleton />;

  return (
    <>
      <PageHead
        title="Clients"
        sub="Each client gets one account for all their projects."
        action={!open && <Button variant="primary" onClick={() => { setOpen(true); setCreated(null); }}>Add a client</Button>}
      />

      {open && (
        <Section label={created ? "Client added" : "Add a client"} action={<Button variant="ghost" onClick={() => setOpen(false)}>Close</Button>}>
          {created ? (
            <div className="flex flex-col gap-4 rounded-xl border border-ink bg-card p-5">
              <div>
                <h2 className="font-sans text-[16px] font-semibold tracking-normal">{created.company} is ready</h2>
                <p className="text-[13px] text-mute">{created.access === "password" ? `Send ${created.contact} these login details.` : `Send ${created.contact} this link to set up their account.`}</p>
              </div>
              <AccessDetails c={created} />
              <div className="flex flex-wrap gap-2 border-t border-line pt-4">
                <ButtonLink href={`/studio/new?client=${created.id}`} variant="primary">Start their first project</ButtonLink>
                <Button variant="ghost" onClick={() => setCreated(null)}>Add another</Button>
              </div>
            </div>
          ) : (
            <form
              className="flex flex-col gap-4 rounded-xl border border-line bg-card p-5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!f.company.trim() || !f.contact.trim() || !f.email.includes("@")) return;
                const c = newClient(f.company.trim(), f.contact.trim(), f.email.trim(), access);
                addClient(c);
                setCreated(c);
                setF({ company: "", contact: "", email: "" });
              }}
            >
              <div className="grid gap-4 sm:grid-cols-3">
                {([["company", "Company", "Juniper Yoga"], ["contact", "Contact person", "Anika Rao"], ["email", "Email", "anika@juniper.example"]] as const).map(([k, l, ph]) => (
                  <div key={k} className="flex flex-col gap-1.5">
                    <label htmlFor={`c-${k}`}><Label as="span">{l}</Label></label>
                    <input id={`c-${k}`} type={k === "email" ? "email" : "text"} value={f[k]} onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))} placeholder={ph} className={field} required />
                  </div>
                ))}
              </div>
              <AccessChoice value={access} onChange={setAccess} />
              <Button type="submit" variant="primary" className="self-start">{access === "password" ? "Create account" : "Create invite"}</Button>
            </form>
          )}
        </Section>
      )}

      <Section label={`${data.clients.length} clients`}>
        <Table
          cols="minmax(0,1.6fr) minmax(0,1.6fr) minmax(0,0.7fr) minmax(0,1fr) 190px"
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
