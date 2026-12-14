"use client";

import { useState } from "react";
import { inviteMailto } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import type { Client } from "@/lib/types";
import { useToast } from "./toast";
import { Button, Label, cx } from "./ui";

/** How a new client gets into their account. */
export function AccessChoice({ value, onChange }: { value: Client["access"]; onChange: (v: Client["access"]) => void }) {
  const opts: { id: Client["access"]; title: string; body: string }[] = [
    { id: "invite", title: "Email them an invite link", body: "They open the link and set up their own password." },
    { id: "password", title: "Create the account for them", body: "We make a temporary password. They change it on first sign-in." },
  ];
  return (
    <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="How the client signs in">
      {opts.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cx("flex items-start gap-3 rounded-xl border p-3.5 text-left transition", value === o.id ? "border-ink bg-raise" : "border-line bg-card hover:border-line2")}
        >
          <span className={cx("mt-0.5 grid size-4 flex-none place-items-center rounded-full border", value === o.id ? "border-ink" : "border-line2")}>
            {value === o.id && <span className="size-2 rounded-full bg-ink" />}
          </span>
          <span>
            <b className="block text-[13.5px]">{o.title}</b>
            <span className="text-[12.5px] text-mute">{o.body}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

/** What the studio sends the client: an invite link, or login details with the temporary password. */
export function AccessDetails({ c }: { c: Client }) {
  const toast = useToast();
  const [origin] = useState(() => (typeof window === "undefined" ? "" : location.origin));
  const link = c.access === "password" ? `${origin}/login` : `${origin}/invite/${c.inviteCode}`;
  const copyText = c.access === "password" ? `Sign in: ${link}\nEmail: ${c.email}\nTemporary password: ${c.password}` : link;
  const rows: [string, string][] = c.access === "password" ? [["Sign-in page", link], ["Email", c.email], ["Temporary password", c.password ?? ""]] : [["Invite link", link]];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col divide-y divide-line rounded-lg border border-line bg-panel">
        {rows.map(([l, v]) => (
          <div key={l} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-3.5 py-2.5">
            <Label as="span">{l}</Label>
            <code className="truncate text-[13px]">{v}</code>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={inviteMailto(c, origin, STUDIO.name, STUDIO.owner)} className="inline-flex min-h-9 items-center rounded-full border border-ink bg-ink px-4 text-[13px] font-semibold text-bg hover:opacity-90">
          {c.access === "password" ? "Email login details" : "Email the invite"}
        </a>
        <Button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(copyText);
              toast("Copied.");
            } catch {
              toast(copyText);
            }
          }}
        >
          {c.access === "password" ? "Copy login details" : "Copy link"}
        </Button>
      </div>
    </div>
  );
}
