"use client";

import Link from "next/link";
import { ContractStatus, contractSourceLabel } from "@/components/contract-doc";
import { Table } from "@/components/table";
import { ButtonLink, PageHead } from "@/components/ui";
import { clientProjects, formatDate, formatStamp, money } from "@/lib/logic";
import { useStore } from "@/lib/store";
import { ClientGate, useClient } from "../portal-shell";

function Contracts() {
  const c = useClient();
  const { data } = useStore();
  const ps = clientProjects(data, c.id).filter((p) => p.contract.status !== "draft");
  return (
    <>
      <PageHead title="Contracts" sub="Every agreement with the studio. Sign in the browser with a drawn or typed signature, and download a signed PDF with its certificate any time." />
      <Table
        cols="minmax(0,1.5fr) minmax(0,1fr) minmax(0,1.6fr) minmax(0,0.8fr) 190px"
        head={["Project", "Fee", "Signed", "Status", ""]}
        empty="No contracts yet."
        rows={ps.map((p) => ({
          key: p.id,
          cells: [
            <Link key="t" href={`/portal/${c.id}/contracts/${p.id}`} className="block hover:underline">
              <b className="font-semibold">{p.title}</b>
              <span className="block text-[12px] text-mute">{contractSourceLabel(p)}{p.contract.sentAt ? `, sent ${formatDate(p.contract.sentAt)}` : ""}</span>
            </Link>,
            <span key="f" className="tabular-nums">{money(p.total)}</span>,
            <span key="s" className="text-mute">{p.contract.signature ? `${p.contract.signature.name}, ${formatStamp(p.contract.signature.at)}` : "Not yet"}</span>,
            <ContractStatus key="st" p={p} />,
            <ButtonLink key="a" href={`/portal/${c.id}/contracts/${p.id}`} variant={p.contract.status === "sent" ? "primary" : "default"}>{p.contract.status === "sent" ? "Review and sign" : "View"}</ButtonLink>,
          ],
        }))}
      />
    </>
  );
}

export default function Page() {
  return (
    <ClientGate>
      <Contracts />
    </ClientGate>
  );
}
