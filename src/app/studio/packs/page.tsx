import { Label, PageHead, Pill } from "@/components/ui";
import { SECTOR_LIST } from "@/lib/sectors";

export const metadata = { title: "Sector packs" };

export default function Packs() {
  return (
    <>
      <PageHead title="Templates" sub="Suggested steps, confirmations and contract clauses for each kind of work. You can change all of them per project." />
      <div className="grid gap-3 md:grid-cols-2">
        {SECTOR_LIST.map((s, i) => (
          <div key={s.id} className="flex flex-col gap-4 rounded-xl border border-line bg-card p-5">
            <div className="flex items-baseline gap-3">
              <span className="text-[12px] text-faint tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h2 className="text-[17px] font-semibold">{s.name}</h2>
                <p className="text-[13px] text-mute">{s.blurb}</p>
              </div>
            </div>
            <div><Label as="h3" className="mb-2">Milestones</Label><div className="flex flex-wrap gap-1.5">{s.milestones.map((m) => <Pill key={m}>{m}</Pill>)}</div></div>
            <div><Label as="h3" className="mb-2">Client approvals</Label><div className="flex flex-wrap gap-1.5">{s.approvals.map((m) => <Pill key={m} tone="muted">{m}</Pill>)}</div></div>
            <div><Label as="h3" className="mb-1.5">Contract clauses</Label><p className="text-[13px] text-mute">{s.clauses.map((c) => c.title).join(" · ")}</p></div>
          </div>
        ))}
      </div>
    </>
  );
}
