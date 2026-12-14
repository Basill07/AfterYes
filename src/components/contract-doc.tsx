"use client";

import { useState, type ReactNode } from "react";
import { formatDate, formatStamp, money } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import type { Client, Project } from "@/lib/types";
import { SignatureMark } from "./signature-pad";
import { useToast } from "./toast";
import { Button, Doc, DocSection, Label, Pill } from "./ui";

export function contractSourceLabel(p: Project) {
  return p.contract.source === "upload" ? "Uploaded PDF" : p.contract.source === "ai" ? "Drafted with AI" : "Studio template";
}

export function ContractStatus({ p }: { p: Project }) {
  const s = p.contract.status;
  return s === "signed" ? <Pill tone="solid">Signed</Pill> : s === "sent" ? <Pill tone="warn">Awaiting signature</Pill> : <Pill tone="muted">Draft</Pill>;
}

/** Downloads the contract as a PDF. When it is signed, the PDF ends with a signature certificate. */
export function DownloadContract({ p, c, variant = "default" }: { p: Project; c: Client; variant?: "default" | "primary" }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant={variant}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          const [{ contractPdf }, { download }] = await Promise.all([import("@/lib/pdf"), import("@/lib/media")]);
          const bytes = await contractPdf(p, c);
          const slug = `${c.company}-${p.title}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          download(bytes, `${slug}${p.contract.status === "signed" ? "-signed" : ""}.pdf`);
        } catch (e) {
          console.error(e);
          toast("Could not build the PDF.");
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? "Preparing PDF…" : p.contract.status === "signed" ? "Download signed PDF" : "Download PDF"}
    </Button>
  );
}

/** The contract as the client sees it: a white paper sheet, or the studio's own PDF, with the signature block underneath. */
export function ContractDoc({ p, c, signing }: { p: Project; c: Client; signing?: ReactNode }) {
  const k = p.contract;
  const sig = k.signature;
  return (
    <Doc kind={k.source === "upload" ? "Client contract · Uploaded by the studio" : "Client contract"} company={STUDIO.name} title="Agreement" paper>
      <p className="text-mute">
        Between <b className="text-ink">{STUDIO.name}</b> (the Studio) and <b className="text-ink">{c.company}</b> (the Client), for {p.title.toLowerCase()}, from {formatDate(p.startDate)} to {formatDate(p.launchDate)}.
      </p>
      {k.source === "upload" && k.file ? (
        <div className="flex flex-col gap-2">
          <iframe src={`${k.file.url}#toolbar=0&view=FitH`} title={k.file.name} className="h-[640px] w-full rounded-md border border-line bg-panel" />
          <p className="text-[12px] text-mute">{k.file.name} · <a href={k.file.url} target="_blank" rel="noreferrer" className="underline underline-offset-4">Open in a new tab</a></p>
        </div>
      ) : (
        <>
          {k.clauses.map((cl, i) => (
            <DocSection key={cl.title + i} n={i + 1} title={cl.title}><p>{cl.body}</p></DocSection>
          ))}
          <DocSection n={k.clauses.length + 1} title="Fees and payment">
            <p>{money(p.total)} in total, paid in {p.invoices.length} parts within 7 days of each invoice:</p>
            <ul className="mt-1">{p.invoices.map((i) => <li key={i.id}>{i.label}: <b>{money(i.amount)}</b></li>)}</ul>
          </DocSection>
        </>
      )}
      <div className="grid gap-6 border-t border-line pt-6 sm:grid-cols-2">
        <div className="flex min-h-32 flex-col justify-between gap-3">
          <Label as="span">For {STUDIO.name}</Label>
          <SignatureMark name={STUDIO.owner} />
          <p className="text-[12px] text-mute">{STUDIO.owner}, {formatDate(k.sentAt ?? p.startDate)}</p>
        </div>
        <div className="flex min-h-32 flex-col justify-between gap-3">
          <Label as="span">For {c.company}</Label>
          {sig ? (
            <>
              <SignatureMark name={sig.name} image={sig.image} />
              <div className="text-[12px] text-mute">
                <p>{sig.name}, {sig.method === "drawn" ? "drawn" : "typed"} signature</p>
                <p>{formatStamp(sig.at)}</p>
                <p className="truncate font-mono text-[10.5px] text-faint" title={sig.hash}>SHA-256 {sig.hash.slice(0, 24)}…</p>
              </div>
            </>
          ) : (
            signing ?? <p className="text-[13px] text-mute">{k.status === "draft" ? "Not sent yet." : "Waiting for the client to sign."}</p>
          )}
        </div>
      </div>
    </Doc>
  );
}
