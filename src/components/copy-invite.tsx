"use client";

import type { Client } from "@/lib/types";
import { useToast } from "./toast";
import { Button } from "./ui";

export function CopyInvite({ c, variant = "default" }: { c: Client; variant?: "default" | "primary" }) {
  const toast = useToast();
  return (
    <Button
      variant={variant}
      onClick={async () => {
        const url = `${location.origin}/invite/${c.inviteCode}`;
        try {
          await navigator.clipboard.writeText(url);
          toast("Invite link copied.");
        } catch {
          toast(url);
        }
      }}
    >
      Copy invite link
    </Button>
  );
}
