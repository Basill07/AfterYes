"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ContractDoc, DownloadContract } from "@/components/contract-doc";
import { renderTypedSignature, SignaturePad, type SignatureInput } from "@/components/signature-pad";
import { useToast } from "@/components/toast";
import { Button, ButtonLink, PageHead } from "@/components/ui";
import { contractText, now, sha256 } from "@/lib/logic";
import { useStore } from "@/lib/store";
import { ClientGate, useClient } from "../../portal-shell";

function ContractPage() {
  const c = useClient();
  const { pid } = useParams<{ pid: string }>();
  const { project, signContract } = useStore();
  const toast = useToast();
  const [sig, setSig] = useState<SignatureInput | null>(null);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const p = project(pid);
  if (!p || p.clientId !== c.id || p.contract.status === "draft")
    return <PageHead title="Contract not found" sub={<Link href={`/portal/${c.id}/contracts`} className="underline">Back to contracts</Link>} />;

  async function sign() {
    if (!p || !sig || !agree) return;
    setBusy(true);
    const name = sig.method === "typed" ? sig.name : c.contact;
    const image = sig.method === "drawn" ? sig.image : await renderTypedSignature(sig.name);
    signContract(p.id, { name, method: sig.method, image, at: now(), hash: await sha256(contractText(p)) });
    setBusy(false);
    toast("Signed. A signed copy is ready to download.");
  }

  const signing = (
    <div className="flex flex-col gap-3">
      <SignaturePad name={c.contact} onChange={setSig} />
      <label className="flex items-start gap-2 text-[12px] text-mute">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 accent-black" />
        I have read this agreement and agree to sign it electronically as {c.contact}, {c.company}.
      </label>
      <Button variant="primary" onClick={sign} disabled={!sig || !agree || busy}>{busy ? "Signing…" : "Sign agreement"}</Button>
    </div>
  );

  return (
    <>
      <PageHead
        icon={false}
        title={p.title}
        sub={p.contract.status === "signed" ? "Signed. Download the PDF with its signature certificate any time." : "Read it through, then sign at the bottom. Questions? Ask in Messages before signing."}
        action={
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`/portal/${c.id}/messages`}>Ask a question</ButtonLink>
            <DownloadContract p={p} c={c} variant={p.contract.status === "signed" ? "primary" : "default"} />
          </div>
        }
      />
      <ContractDoc p={p} c={c} signing={signing} />
    </>
  );
}

export default function Page() {
  return (
    <ClientGate>
      <ContractPage />
    </ClientGate>
  );
}
