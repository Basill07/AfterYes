"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ButtonLink, Label, Logo } from "@/components/ui";
import { clientProjects, firstName, money } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";

const field = "min-h-11 w-full rounded-lg border border-line2 bg-card px-3.5 text-base text-ink";

/** Where an invited client lands: a welcome note from the studio and a one-step account setup. */
export default function Invite() {
  const { code } = useParams<{ code: string }>();
  const { ready, data, signIn } = useStore();
  const router = useRouter();
  const [pw, setPw] = useState("");
  const c = data.clients.find((x) => x.inviteCode === code);
  const [name, setName] = useState<string | null>(null);
  const [phone, setPhone] = useState("");

  if (!ready) return <main className="min-h-dvh bg-bg" />;
  if (!c)
    return (
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-6">
        <Logo />
        <h1 className="text-[36px] font-bold">This invite link is not valid</h1>
        <p className="text-mute">Ask your studio to send a new one, or <Link href="/portal/lumen" className="text-ink underline">open the sample account</Link>.</p>
      </main>
    );
  const ps = clientProjects(data, c.id);

  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <section className="flex flex-col gap-10 border-line px-6 py-8 sm:px-14 lg:border-r">
        <div className="flex justify-between gap-4"><Label as="span">Welcome</Label><Label as="span">{STUDIO.name}</Label></div>
        <h1 className="font-display text-[clamp(52px,9vw,112px)] leading-[0.9] font-extrabold tracking-[-0.035em] uppercase">Welcome aboard</h1>
        <p className="max-w-lg text-[17px] leading-relaxed text-mute">
          Hi {firstName(c.contact)}, thank you for choosing {STUDIO.name}. Everything about our work together with {c.company} lives in one account from today.
        </p>
        <ol className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
          {[
            ["Sign", "Read and e-sign your contract. You get a signed PDF with a certificate."],
            ["Follow", "Progress reports with images, and a tracker you can check any time."],
            ["Decide", "Approve designs or ask for changes right inside the chat."],
            ["Ask", "Request changes or new work and get a priced quote back."],
          ].map(([t, d], i) => (
            <li key={t} className="flex flex-col gap-1.5 bg-bg p-5">
              <span className="text-[12px] text-faint tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="text-[15px] font-semibold">{t}</h2>
              <p className="text-[13px] text-mute">{d}</p>
            </li>
          ))}
        </ol>
        {ps.length > 0 && (
          <div className="flex flex-col gap-2">
            <Label as="p">Waiting in your account</Label>
            {ps.map((p) => (
              <div key={p.id} className="flex justify-between gap-4 border-b border-line py-2.5 text-[14px]"><span>{p.title}</span><span className="text-mute tabular-nums">{money(p.total)}</span></div>
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col justify-center gap-6 bg-panel px-6 py-10 sm:px-14">
        <Logo />
        {c.joinedAt ? (
          <>
            <h2 className="text-[30px] font-bold">Your account is ready</h2>
            <p className="text-mute">You already set it up. Pick up where you left off.</p>
            <ButtonLink href={`/portal/${c.id}`} variant="primary" className="min-h-11 self-start px-6">Open your account</ButtonLink>
          </>
        ) : (
          <form
            className="flex max-w-sm flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (pw.length < 6) return;
              signIn(c.id, { contact: (name ?? c.contact).trim() || c.contact, phone: phone.trim() || undefined, password: pw });
              router.push(`/portal/${c.id}`);
            }}
          >
            <h2 className="text-[30px] font-bold">Set up your account</h2>
            <p className="-mt-2 text-[14px] text-mute">One step. Then you are in.</p>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="i-name"><Label as="span">Your name</Label></label>
              <input id="i-name" value={name ?? c.contact} onChange={(e) => setName(e.target.value)} className={field} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="i-email"><Label as="span">Email</Label></label>
              <input id="i-email" value={c.email} readOnly className={`${field} text-mute`} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="i-phone"><Label as="span">Phone (optional)</Label></label>
              <input id="i-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91" className={field} autoComplete="tel" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="i-pw"><Label as="span">Choose a password</Label></label>
              <input id="i-pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="At least 6 characters" className={field} autoComplete="new-password" />
            </div>
            <Button type="submit" variant="primary" disabled={pw.length < 6} className="min-h-11">Create account</Button>
            <p className="text-[12px] text-faint">Already set up? <Link href="/login" className="text-ink underline">Sign in</Link></p>
          </form>
        )}
      </section>
    </main>
  );
}
