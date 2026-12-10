"use client";

import { Card, PageHead } from "@/components/ui";
import { useProject } from "../portal-shell";

export default function Files() {
  const p = useProject();
  return (
    <>
      <PageHead title="Files and links" sub="Everything for this project in one place." />
      {p.files.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {p.files.map((f) => (
            <Card key={f.id}>
              <h2 className="text-[15px] font-semibold">{f.title}</h2>
              <p className="mt-1 text-[13px] text-mute">{f.kind}</p>
            </Card>
          ))}
        </div>
      ) : (
        <Card><p className="text-mute">Files will appear here as the team shares them.</p></Card>
      )}
    </>
  );
}
