"use client";

import { inviteMailto } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import type { Client } from "@/lib/types";
import { cx } from "./ui";

/** Opens the studio's email app with the invite link or login details for a client who has not signed in yet. */
export function CopyInvite({ c, variant = "default" }: { c: Client; variant?: "default" | "primary" }) {
  return (
    <a
      href={inviteMailto(c, location.origin, STUDIO.name, STUDIO.owner)}
      className={cx("inline-flex min-h-9 items-center justify-center rounded-full border px-4 text-[13px] transition", variant === "primary" ? "border-ink bg-ink font-semibold text-bg hover:opacity-90" : "border-line2 text-ink hover:bg-raise")}
    >
      {c.access === "password" ? "Resend login details" : "Resend invite"}
    </a>
  );
}
