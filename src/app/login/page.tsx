"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Label, Logo } from "@/components/ui";
import { firstName } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";
import type { Client } from "@/lib/types";

const field = "min-h-11 w-full rounded-lg border border-line2 bg-card px-3.5 text-base text-ink";

/** Client sign-in. A first sign-in with a temporary password continues to a short profile setup. */
export default function Login() {
  const { ready, data, signIn } = useStore();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [setup, setSetup] = useState<Client | null>(null);
  const [profile, setProfile] = useState({ contact: "", phone: "", password: "" });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const c = data.clients.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!c || !c.password || c.password !== pw) {
      setError(c && !c.password ? "This account is waiting for you to open your invite email." : "That email and password don't match.");
      return;
    }
    if (c.tempPassword) {
      setSetup(c);
      setProfile({ contact: c.contact, phone: c.phone ?? "", password: "" });
      return;
    }
    router.push(`/portal/${c.id}`);
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-panel px-6 py-10">
      <div className="flex w-full max-w-sm flex-col gap-7">
        <Link href="/"><Logo /></Link>
        {!ready ? null : setup ? (
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (profile.password.length < 6 || !profile.contact.trim()) return;
              signIn(setup.id, { contact: profile.contact.trim(), phone: profile.phone.trim() || undefined, password: profile.password });
              router.push(`/portal/${setup.id}`);
            }}
          >
            <div>
              <h1 className="text-[30px] font-bold">Welcome, {firstName(setup.contact)}</h1>
              <p className="mt-1 text-[14px] text-mute">Check your details and choose your own password.</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-name"><Label as="span">Your name</Label></label>
              <input id="p-name" value={profile.contact} onChange={(e) => setProfile({ ...profile, contact: e.target.value })} className={field} autoComplete="name" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-phone"><Label as="span">Phone (optional)</Label></label>
              <input id="p-phone" type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="+91" className={field} autoComplete="tel" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-pw"><Label as="span">New password</Label></label>
              <input id="p-pw" type="password" value={profile.password} onChange={(e) => setProfile({ ...profile, password: e.target.value })} placeholder="At least 6 characters" className={field} autoComplete="new-password" />
            </div>
            <Button type="submit" variant="primary" className="min-h-11" disabled={profile.password.length < 6 || !profile.contact.trim()}>Save and continue</Button>
          </form>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={submit}>
            <div>
              <h1 className="text-[30px] font-bold">Sign in</h1>
              <p className="mt-1 text-[14px] text-mute">Your client account with {STUDIO.name}.</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="l-email"><Label as="span">Email</Label></label>
              <input id="l-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} className={field} autoComplete="email" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="l-pw"><Label as="span">Password</Label></label>
              <input id="l-pw" type="password" value={pw} onChange={(e) => { setPw(e.target.value); setError(""); }} className={field} autoComplete="current-password" />
            </div>
            {error && <p role="alert" className="text-[13px] text-bad">{error}</p>}
            <Button type="submit" variant="primary" className="min-h-11" disabled={!email || !pw}>Sign in</Button>
            <button type="button" onClick={() => { setEmail("meera@lumen.example"); setPw("coffee123"); }} className="self-start text-[12.5px] text-mute underline underline-offset-4 hover:text-ink">
              Use the demo account
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
