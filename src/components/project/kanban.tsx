"use client";

import { formatDate } from "@/lib/logic";
import type { Task, TaskStatus } from "@/lib/types";

const COLS: [TaskStatus, string][] = [
  ["todo", "Not started"],
  ["doing", "In progress"],
  ["done", "Done"],
];

/** Board of tasks. Pass `onMove` to let the agency move cards; the client view is read-only. */
export function Kanban({ tasks, onMove }: { tasks: Task[]; onMove?: (id: string, s: TaskStatus) => void }) {
  return (
    <div className="grid gap-3.5 md:grid-cols-3">
      {COLS.map(([key, name], ci) => {
        const list = tasks.filter((t) => t.status === key);
        return (
          <div key={key} className="flex flex-col gap-2.5 rounded-2xl bg-panel p-3">
            <h3 className="flex justify-between px-1 text-[13px] font-semibold">
              {name}
              <span className="font-normal text-mute">{list.length}</span>
            </h3>
            {list.map((t) => (
              <div key={t.id} className="rounded-xl border border-line bg-card p-3">
                <b className="text-sm">{t.title}</b>
                <div className="mt-1 flex items-center justify-between gap-2 text-[13px] text-mute">
                  <span>{t.owner} · {key === "done" ? "Done" : "Due"} {formatDate(t.due)}</span>
                  {onMove && (
                    <span className="flex gap-1">
                      {ci > 0 && (
                        <button className="grid size-8 place-items-center rounded-lg hover:bg-panel hover:text-ink" onClick={() => onMove(t.id, COLS[ci - 1][0])} aria-label={`Move ${t.title} back to ${COLS[ci - 1][1]}`}>←</button>
                      )}
                      {ci < 2 && (
                        <button className="grid size-8 place-items-center rounded-lg hover:bg-panel hover:text-ink" onClick={() => onMove(t.id, COLS[ci + 1][0])} aria-label={`Move ${t.title} to ${COLS[ci + 1][1]}`}>→</button>
                      )}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {!list.length && <p className="px-1 py-2 text-[13px] text-mute">Nothing here.</p>}
          </div>
        );
      })}
    </div>
  );
}
