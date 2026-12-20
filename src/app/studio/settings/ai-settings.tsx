"use client";

import { useState } from "react";
import { useToast } from "@/components/toast";
import { Button, Label, Pill } from "@/components/ui";
import { useAiStatus } from "@/lib/ai-client";

const FEATURES = [
  { title: "Weekly summaries", body: "Turns step changes and the week's chat into a short, friendly update for the client." },
  { title: "Contract drafts", body: "Writes plain-English contract clauses from a few lines of instructions." },
  { title: "Reply suggestions", body: "Suggests three replies in the client chat. You pick one and edit it before sending." },
  { title: "Quote scoping", body: "Turns a client's request into line items, tasks and a timeline." },
];

/** "Connect AI assistant": the agency pastes its own Anthropic API key. The key is never sent back to the browser. */
export function AiSettings() {
  const { status, setStatus } = useAiStatus();
  const toast = useToast();
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/ai/key", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: key.trim() }) });
      const d = await res.json();
      if (!res.ok) {
        setError(d.error ?? "Could not save the key.");
        return;
      }
      setStatus(d);
      setKey("");
      setEditing(false);
      toast("AI assistant connected.");
    } catch {
      setError("Could not reach AfterYes. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      const res = await fetch("/api/ai/key", { method: "DELETE" });
      setStatus(await res.json());
      toast("Your key was removed.");
    } finally {
      setBusy(false);
    }
  }

  const source = status?.source;
  const showForm = source !== "agency" || editing;

  return (
    <section className="flex max-w-3xl flex-col gap-5 rounded-xl border border-line bg-card p-5 sm:p-6" aria-labelledby="ai-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <Label as="p">AI assistant</Label>
          <h2 id="ai-title" className="font-display text-[22px] font-semibold">Connect AI assistant</h2>
          <p className="max-w-xl text-[14px] text-mute">Paste your own Anthropic API key to turn on AI features for your studio. Your clients never see AI settings or your key.</p>
        </div>
        {!status ? (
          <Pill tone="muted">Checking…</Pill>
        ) : source === "agency" ? (
          <Pill tone="ok">Connected</Pill>
        ) : source === "demo" ? (
          <Pill tone="warn">Using demo key</Pill>
        ) : (
          <Pill tone="muted">Off</Pill>
        )}
      </div>

      {source === "agency" && !editing && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-panel px-4 py-3">
          <span className="font-mono text-[13px]">{status?.hint}</span>
          <span className="text-[12px] text-faint">Only the last four characters are ever shown.</span>
          <div className="ml-auto flex gap-2">
            <Button onClick={() => setEditing(true)} disabled={busy}>Replace</Button>
            <Button variant="ghost" onClick={remove} disabled={busy}>Remove</Button>
          </div>
        </div>
      )}

      {source === "demo" && !editing && (
        <p className="rounded-lg border border-line bg-panel px-4 py-3 text-[13px] leading-relaxed text-mute">
          AI features are running on this demo&apos;s shared key so you can try them. Add your own key to use your account instead.
        </p>
      )}

      {showForm && (
        <form onSubmit={save} className="flex flex-col gap-2.5">
          <label htmlFor="ai-key" className="text-[13px] font-medium">Anthropic API key</label>
          <div className="flex flex-wrap gap-2">
            <input
              id="ai-key"
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={key}
              onChange={(e) => { setKey(e.target.value); setError(""); }}
              placeholder="sk-ant-…"
              aria-invalid={!!error}
              aria-describedby="ai-key-note"
              className="min-h-10 min-w-0 flex-1 rounded-lg border border-line2 bg-panel px-3 font-mono text-base sm:text-[13px]"
            />
            <Button type="submit" variant="primary" disabled={busy || !key.trim()}>{busy ? "Checking key…" : "Connect"}</Button>
            {editing && <Button type="button" variant="ghost" onClick={() => { setEditing(false); setKey(""); setError(""); }}>Cancel</Button>}
          </div>
          {error && <p role="alert" className="text-[13px] text-bad">{error}</p>}
          <p id="ai-key-note" className="flex items-start gap-2 text-[12.5px] leading-relaxed text-faint">
            <svg viewBox="0 0 16 16" className="mt-0.5 size-3.5 flex-none" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><rect x="3" y="7" width="10" height="7" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>
            <span>Your key is stored securely: it is encrypted before it is saved, never sent back to your browser, and used only for your account. We check it with Anthropic before saving. Get a key from the Claude Console under API keys.</span>
          </p>
        </form>
      )}

      <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
        {FEATURES.map((f) => (
          <div key={f.title} className="flex flex-col gap-1 bg-card p-4">
            <h3 className="text-[14px] font-semibold">✦ {f.title}</h3>
            <p className="text-[13px] leading-relaxed text-mute">{f.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
