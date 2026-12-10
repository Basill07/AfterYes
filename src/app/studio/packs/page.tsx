import { Card, PageHead, Tag } from "@/components/ui";
import { SECTOR_LIST } from "@/lib/sectors";

export const metadata = { title: "Sector packs" };

export default function Packs() {
  return (
    <>
      <PageHead title="Sector packs" sub="Each pack sets the milestones, client approvals, deliverables and contract clauses for one kind of work." />
      <div className="grid gap-4 md:grid-cols-2">
        {SECTOR_LIST.map((s) => (
          <Card key={s.id} className="flex flex-col gap-4">
            <div>
              <h2 className="text-lg font-semibold">{s.name}</h2>
              <p className="text-[13px] text-mute">{s.blurb}</p>
            </div>
            <div>
              <h3 className="mb-2 text-[13px] font-medium text-mute">Milestones</h3>
              <div className="flex flex-wrap gap-1.5">{s.milestones.map((m) => <Tag key={m}>{m}</Tag>)}</div>
            </div>
            <div>
              <h3 className="mb-2 text-[13px] font-medium text-mute">Client approvals</h3>
              <div className="flex flex-wrap gap-1.5">{s.approvals.map((m) => <Tag key={m} tone="accent">{m}</Tag>)}</div>
            </div>
            <div>
              <h3 className="mb-1 text-[13px] font-medium text-mute">Contract clauses</h3>
              <p className="text-sm">{s.clauses.map((c) => c.title).join(", ")}</p>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
