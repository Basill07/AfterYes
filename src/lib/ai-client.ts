"use client";

import { useCallback, useEffect, useState } from "react";

/** Where the server got the key for AI calls. Mirrors AiSource in ai.ts (which is server-only). */
export type AiSource = "agency" | "demo" | "off";
export type AiStatus = { source: AiSource; hint: string | null };

/** Says why an AI feature used its plain fallback, and what to do about it. */
export function aiFallbackNote(keySource: AiSource | undefined, what: string): string {
  if (keySource === "off") return `AI is off, so ${what}. Connect your Anthropic key in Settings to turn it on.`;
  return `Claude could not answer just now, so ${what}.`;
}

/** The AI assistant's status. Only ever sees whether a key is set and its last four characters. */
export function useAiStatus() {
  const [status, setStatus] = useState<AiStatus | null>(null);
  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/ai/key", { cache: "no-store" });
      setStatus(await res.json());
    } catch {
      setStatus({ source: "off", hint: null });
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);
  return { status, setStatus, refresh };
}
