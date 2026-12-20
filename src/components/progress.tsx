"use client";

import { useState } from "react";
import { aiFallbackNote } from "@/lib/ai-client";
import { clientOf, firstName, formatWhen, progressFacts, weeklyContext } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";
import type { Project } from "@/lib/types";
import { Attachments, Gallery, ImagePicker } from "./gallery";
import { useToast } from "./toast";
import { Button, Label } from "./ui";

/** Progress reports, newest first, as a vertical timeline. */
export function ProgressFeed({ p, empty = "No progress reports yet." }: { p: Project; empty?: string }) {
  if (!p.updates.length) return <p className="text-[13px] text-mute">{empty}</p>;
  return (
    <ol className="flex flex-col">
      {p.updates.map((u, i) => (
        <li key={u.id} className="grid grid-cols-[16px_minmax(0,1fr)] gap-4">
          <div className="flex flex-col items-center">
            <span className="mt-1.5 size-2.5 rounded-full bg-ink" />
            {i < p.updates.length - 1 && <span className="w-px flex-1 bg-line2" />}
          </div>
          <article className="flex flex-col gap-2.5 pb-9">
            <Label as="p">{formatWhen(u.at)} · {u.author}</Label>
            <h3 className="font-display text-[20px] font-semibold">{u.title}</h3>
            <p className="max-w-2xl text-[14px] leading-relaxed text-mute">{u.text}</p>
            <Gallery images={u.images} className="max-w-2xl" big />
          </article>
        </li>
      ))}
    </ol>
  );
}

/** Studio form for a progress report: title, text (Claude drafts it from step changes and the week's chat), and images. */
export function UpdateComposer({ p }: { p: Project }) {
  const { data, postUpdate } = useStore();
  const toast = useToast();
  const c = clientOf(data, p);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function draft() {
    setBusy(true);
    const fallback = progressFacts(data, p);
    const week = Math.max(1, p.updates.length + 1);
    try {
      const res = await fetch("/api/ai/summary", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ context: weeklyContext(data, p), fallback, week, contact: firstName(c.contact), studio: STUDIO.name, lead: p.lead }),
      });
      const d = await res.json();
      setText(d.text || fallback);
      if (d.title) setTitle(d.title);
      if (d.source !== "ai") toast(aiFallbackNote(d.keySource, "this is the plain summary from the tracker"));
    } catch {
      setText(fallback);
      if (!title) setTitle(`Week ${week}: progress`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="flex flex-col gap-3 rounded-xl border border-line bg-card p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim() || !text.trim()) return;
        postUpdate(p.id, { title: title.trim(), text: text.trim(), images, author: p.lead });
        setTitle("");
        setText("");
        setImages([]);
        toast(`Report posted. ${firstName(c.contact)} sees it in the portal and the chat.`);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label as="p">New progress report for {c.company}</Label>
        <Button type="button" onClick={draft} disabled={busy}>{busy ? "Writing…" : "✦ Write weekly summary with AI"}</Button>
      </div>
      <label htmlFor="u-title" className="sr-only">Title</label>
      <input id="u-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title, e.g. Week 3: build is half way" className="min-h-10 rounded-lg border border-line bg-panel px-3 text-base font-semibold sm:text-[14px]" />
      <label htmlFor="u-text" className="sr-only">Report</label>
      <textarea id="u-text" value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="What happened, what is next, and what you need from the client." className="w-full resize-y rounded-lg border border-line bg-panel p-3 text-base leading-relaxed sm:text-[14px]" />
      <Attachments images={images} onRemove={(i) => setImages((xs) => xs.filter((_, j) => j !== i))} />
      <div className="flex flex-wrap items-center gap-2">
        <ImagePicker onAdd={(urls) => setImages((xs) => [...xs, ...urls].slice(0, 6))} label="Add images" />
        <Button type="submit" variant="primary" className="ml-auto" disabled={!title.trim() || !text.trim()}>Post report</Button>
      </div>
    </form>
  );
}
