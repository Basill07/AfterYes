"use client";

import { useEffect, useRef, useState } from "react";
import { aiFallbackNote } from "@/lib/ai-client";
import { chatOf, chatTranscript, clientProjects, formatWhen, handoverOf } from "@/lib/logic";
import { STUDIO } from "@/lib/seed";
import { useStore } from "@/lib/store";
import type { Message } from "@/lib/types";
import { Attachments, Gallery, ImagePicker } from "../gallery";
import { QuoteCard, RequestCard } from "../requests";
import { useToast } from "../toast";
import { TestimonialForm, TestimonialQuote } from "../wrap-up";
import { Button, Label, Pill, cx } from "../ui";

type Side = "agency" | "client";

/**
 * One chat per client. Every message can be tagged with one of the client's projects,
 * and the studio can turn a message into a confirmation card the client answers in place.
 */
export function Chat({ clientId, side, me, initialProject, className }: { clientId: string; side: Side; me: string; initialProject?: string; className?: string }) {
  const { data, send } = useStore();
  const projects = clientProjects(data, clientId);
  const [filter, setFilter] = useState<string>("all");
  const all = chatOf(data, clientId);
  const shown = filter === "all" ? all : all.filter((m) => m.projectId === filter || (!m.projectId && !m.event));
  const end = useRef<HTMLDivElement>(null);
  const count = shown.length;

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [count, filter]);

  const chip = (on: boolean) => cx("flex-none rounded-full border px-3 py-1 text-[12px] transition", on ? "border-ink bg-ink font-semibold text-bg" : "border-line2 text-mute hover:text-ink");

  return (
    <div className={cx("flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-bg", className)}>
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-line px-4 py-3 [scrollbar-width:none]">
        <button className={chip(filter === "all")} onClick={() => setFilter("all")}>All projects</button>
        {projects.map((p) => (
          <button key={p.id} className={chip(filter === p.id)} onClick={() => setFilter(p.id)}>{p.title}</button>
        ))}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-5 sm:px-6" role="log" aria-label="Messages">
        {shown.map((m, i) => (
          <Item key={m.id} m={m} side={side} me={me} showTag={filter === "all"} prev={shown[i - 1]} />
        ))}
        {!shown.length && <p className="m-auto text-[13px] text-faint">No messages yet. Say hello.</p>}
        <div ref={end} />
      </div>
      <Composer
        side={side}
        projects={projects.map((p) => ({ id: p.id, title: p.title }))}
        defaultProject={filter !== "all" ? filter : initialProject ?? projects.find((p) => !p.completedAt)?.id}
        onSend={(x) => send({ clientId, from: side, author: me, ...x })}
        suggest={side === "agency" && all.some((m) => !m.event) ? (draft) => suggestReplies(chatTranscript(data, clientId), draft, me, data.clients.find((c) => c.id === clientId)?.company ?? "") : undefined}
      />
    </div>
  );
}

type Suggestions = { replies: string[]; note?: string };

/** Asks Claude for three replies the studio could send next. */
async function suggestReplies(transcript: string, draft: string, me: string, client: string): Promise<Suggestions> {
  try {
    const res = await fetch("/api/ai/reply", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ transcript, draft, me, client, studio: STUDIO.name }),
    });
    const d = await res.json();
    if (d.replies?.length) return { replies: d.replies };
    return { replies: [], note: aiFallbackNote(d.keySource, "there are no suggestions") };
  } catch {
    return { replies: [], note: "Could not reach the AI assistant. Try again." };
  }
}

function Item({ m, side, me, showTag, prev }: { m: Message; side: Side; me: string; showTag: boolean; prev?: Message }) {
  const { project, data } = useStore();
  const p = m.projectId ? project(m.projectId) : undefined;
  if (m.event)
    return (
      <div className="flex items-center gap-3 py-1 text-[11.5px] text-faint">
        <span className="h-px flex-1 bg-line" />
        <span className="text-center"><span className="text-mute">{m.event}</span> · {formatWhen(m.at)}</span>
        <span className="h-px flex-1 bg-line" />
      </div>
    );
  const mine = m.from === side;
  const req = m.requestId ? data.requests.find((r) => r.id === m.requestId) : undefined;
  const sameAuthor = prev && !prev.event && prev.author === m.author && new Date(m.at).getTime() - new Date(prev.at).getTime() < 30 * 60_000;
  return (
    <div className={cx("flex max-w-[min(560px,92%)] flex-col gap-1.5", mine ? "items-end self-end" : "items-start self-start")}>
      {!sameAuthor && (
        <div className={cx("flex items-center gap-2 text-[11.5px]", mine && "flex-row-reverse")}>
          <span className="grid size-6 place-items-center rounded-full border border-line2 text-[10px] font-semibold">{m.author[0]}</span>
          <span className="font-medium">{m.author === me ? "You" : m.author}</span>
          <span className="text-faint">{formatWhen(m.at)}</span>
        </div>
      )}
      {req && m.kind === "request" ? (
        <div className="w-[min(460px,80vw)]"><RequestCard r={req} side={side} /></div>
      ) : req && m.kind === "quote" ? (
        <div className="w-[min(460px,80vw)]"><QuoteCard r={req} side={side} author={me} /></div>
      ) : m.kind === "testimonial" && p ? (
        <TestimonialCard m={m} side={side} pid={p.id} />
      ) : m.confirm ? (
        <ConfirmCard m={m} side={side} />
      ) : (
        <div className={cx("flex flex-col gap-2 rounded-2xl px-3.5 py-2.5 text-[14px] leading-relaxed", mine ? "rounded-tr-md bg-ink text-bg" : "rounded-tl-md border border-line bg-card")}>
          {m.text && <p className="whitespace-pre-wrap">{m.text}</p>}
          {m.images && <Gallery images={m.images} className="w-[min(420px,72vw)]" />}
        </div>
      )}
      {showTag && p && <span className="text-[10.5px] tracking-[0.12em] text-faint uppercase">{p.title}</span>}
    </div>
  );
}

/** The automatic testimonial request sent when a project is completed. The client answers in place. */
function TestimonialCard({ m, side, pid }: { m: Message; side: Side; pid: string }) {
  const { data, project } = useStore();
  const [open, setOpen] = useState(false);
  const p = project(pid)!;
  const c = data.clients.find((x) => x.id === p.clientId)!;
  const t = handoverOf(p).testimonial;
  return (
    <div className="flex w-[min(460px,80vw)] flex-col gap-3 rounded-xl border border-line2 bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Label as="p">Testimonial request</Label>
          <h3 className="mt-1 font-sans text-[15px] font-semibold tracking-normal">How was working on {p.title.toLowerCase()}?</h3>
        </div>
        {t ? <Pill tone="solid">Received</Pill> : <Pill tone="warn">Waiting</Pill>}
      </div>
      {m.text && <p className="text-[13px] leading-relaxed text-mute">{m.text}</p>}
      {t ? (
        <TestimonialQuote t={t} />
      ) : side === "client" ? (
        open ? <TestimonialForm p={p} c={c} /> : <div><Button variant="primary" onClick={() => setOpen(true)}>Write a testimonial</Button></div>
      ) : (
        <p className="text-[12px] text-faint">Sent automatically when the project was completed.</p>
      )}
    </div>
  );
}

function ConfirmCard({ m, side }: { m: Message; side: Side }) {
  const { resolveConfirm } = useStore();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState("");
  const c = m.confirm!;
  return (
    <div className="flex w-[min(460px,80vw)] flex-col gap-3 rounded-xl border border-line2 bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Label as="p">Needs your confirmation</Label>
          <h3 className="mt-1 font-sans text-[15px] font-semibold tracking-normal">{c.title}</h3>
        </div>
        {c.state === "approved" ? <Pill tone="solid">Approved</Pill> : c.state === "changes" ? <Pill>Changes requested</Pill> : <Pill tone="warn">Waiting</Pill>}
      </div>
      {m.text && <p className="text-[13px] leading-relaxed text-mute">{m.text}</p>}
      {m.images && <Gallery images={m.images} />}
      {c.note && <p className="rounded-lg bg-raise px-3 py-2 text-[13px]">“{c.note}”</p>}
      {c.state !== "pending" && c.resolvedAt && <p className="text-[11px] text-faint">{c.state === "approved" ? "Approved" : "Answered"} {formatWhen(c.resolvedAt)}</p>}
      {c.state === "pending" && side === "client" && (
        asking ? (
          <form
            className="flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!note.trim()) return;
              resolveConfirm(m.id, "changes", note.trim());
              toast(`Sent to ${m.author}.`);
            }}
          >
            <label htmlFor={`note-${m.id}`} className="sr-only">What should change?</label>
            <textarea id={`note-${m.id}`} autoFocus rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What should change?" className="w-full rounded-lg border border-line2 bg-panel p-2.5 text-base sm:text-[13px]" />
            <div className="flex gap-2">
              <Button type="submit" variant="primary" disabled={!note.trim()}>Send changes</Button>
              <Button type="button" variant="ghost" onClick={() => setAsking(false)}>Cancel</Button>
            </div>
          </form>
        ) : (
          <div className="flex gap-2">
            <Button variant="primary" onClick={() => { resolveConfirm(m.id, "approved"); toast(`Approved. ${m.author} has been told.`); }}>Approve</Button>
            <Button onClick={() => setAsking(true)}>Request changes</Button>
          </div>
        )
      )}
      {c.state === "pending" && side === "agency" && <p className="text-[12px] text-faint">Waiting on the client. They can approve or ask for changes right here.</p>}
    </div>
  );
}

function Composer({
  side,
  projects,
  defaultProject,
  onSend,
  suggest,
}: {
  side: Side;
  projects: { id: string; title: string }[];
  defaultProject?: string;
  onSend: (x: { projectId?: string; text?: string; images?: string[]; confirm?: string }) => void;
  suggest?: (draft: string) => Promise<Suggestions>;
}) {
  const toast = useToast();
  const [text, setText] = useState("");
  const [ideas, setIdeas] = useState<string[]>([]);
  const [thinking, setThinking] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [pid, setPid] = useState(defaultProject ?? "");
  const [confirm, setConfirm] = useState(false);
  const [title, setTitle] = useState("");
  const project = pid;
  const ok = confirm ? !!(title.trim() && project) : !!(text.trim() || images.length);

  function submit() {
    if (!ok) return;
    onSend({ projectId: project || undefined, text: text.trim() || undefined, images: images.length ? images : undefined, confirm: confirm ? title.trim() : undefined });
    setText("");
    setImages([]);
    setTitle("");
    setConfirm(false);
    setIdeas([]);
  }

  async function getIdeas() {
    if (!suggest) return;
    setThinking(true);
    const r = await suggest(text);
    setThinking(false);
    setIdeas(r.replies);
    if (r.note) toast(r.note);
  }

  return (
    <form className="flex flex-col gap-2.5 border-t border-line bg-panel px-4 py-3" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      {confirm && (
        <div className="flex items-center gap-2">
          <Label as="span" className="flex-none">Confirm</Label>
          <label htmlFor="confirm-title" className="sr-only">What should the client confirm?</label>
          <input id="confirm-title" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What should they confirm? e.g. Final logo" className="min-h-9 flex-1 rounded-full border border-line2 bg-card px-3.5 text-base sm:text-[13px]" />
        </div>
      )}
      {ideas.length > 0 && (
        <div className="flex flex-col gap-1.5" aria-label="Suggested replies">
          <div className="flex items-center justify-between">
            <Label as="p">✦ Suggested replies</Label>
            <button type="button" onClick={() => setIdeas([])} className="text-[12px] text-faint hover:text-ink">Dismiss</button>
          </div>
          {ideas.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => { setText(r); setIdeas([]); }}
              className="rounded-lg border border-line2 bg-card px-3 py-2 text-left text-[13px] leading-relaxed text-mute transition hover:border-ink hover:text-ink"
            >
              {r}
            </button>
          ))}
        </div>
      )}
      <Attachments images={images} onRemove={(i) => setImages((xs) => xs.filter((_, j) => j !== i))} />
      <label htmlFor={`compose-${side}`} className="sr-only">Message</label>
      <textarea
        id={`compose-${side}`}
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder={confirm && !project ? "Pick a project for the confirmation below" : confirm ? "Add context for the confirmation (optional)" : side === "agency" ? "Write to the client…" : "Write to the studio…"}
        className="w-full resize-none rounded-lg border border-line bg-card p-3 text-base leading-relaxed sm:text-[14px]"
      />
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={`project-${side}`} className="sr-only">Project</label>
        <select id={`project-${side}`} value={project} onChange={(e) => setPid(e.target.value)} className="min-h-9 max-w-48 rounded-full border border-line2 bg-card px-3 text-[13px]">
          <option value="">General</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
        <ImagePicker onAdd={(urls) => setImages((xs) => [...xs, ...urls].slice(0, 6))} label="Images" />
        {side === "agency" && (
          <button
            type="button"
            aria-pressed={confirm}
            onClick={() => setConfirm((x) => !x)}
            className={cx("inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-[13px] transition", confirm ? "border-ink bg-raise text-ink" : "border-line2 text-mute hover:text-ink")}
          >
            <span className={cx("size-3 rounded-full border", confirm ? "border-ink bg-ink" : "border-line2")} />
            Ask for confirmation
          </button>
        )}
        {suggest && !confirm && (
          <Button type="button" variant="ghost" onClick={getIdeas} disabled={thinking}>{thinking ? "Thinking…" : "✦ Suggest replies"}</Button>
        )}
        <Button type="submit" variant="primary" disabled={!ok} className="ml-auto">{confirm ? "Send for confirmation" : "Send"}</Button>
      </div>
    </form>
  );
}
