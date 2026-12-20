import { askJson } from "@/lib/ai";
import { SECTORS } from "@/lib/sectors";
import type { Clause, SectorId } from "@/lib/types";

type Body = { instructions?: string; sector?: SectorId; studio?: string; client?: string; project?: string; total?: number; start?: string; end?: string; payments?: string };

const schema = {
  type: "object",
  properties: {
    clauses: {
      type: "array",
      items: {
        type: "object",
        properties: { title: { type: "string" }, body: { type: "string" } },
        required: ["title", "body"],
        additionalProperties: false,
      },
    },
  },
  required: ["clauses"],
  additionalProperties: false,
};

/** Turns the studio's plain instructions into contract clauses. Without Claude, it merges them into the sector template. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Body | null;
  const instructions = b?.instructions?.trim().slice(0, 4000);
  if (!b || !instructions) return Response.json({ error: "Missing instructions" }, { status: 400 });
  const pack = SECTORS[b.sector ?? "custom"] ?? SECTORS.custom;

  const { data: ai, source } = await askJson<{ clauses: Clause[] }>(
    "You draft short, plain-English service contracts for a creative studio in India. " +
      "Write 6 to 9 clauses that a client can read in two minutes: scope, timeline, the client's responsibilities, revisions, payment, ownership and anything the instructions ask for. " +
      "Each clause has a short title (1 to 3 words) and a body of 1 to 3 sentences. Use the facts given and never invent prices or dates that are not given. " +
      "Do not add a fees table or signature block; the app adds those. Amounts are in rupees.",
    `Studio: ${b.studio}\nClient: ${b.client}\nProject: ${b.project} (${pack.name})\nTotal fee: ₹${b.total}\nDates: ${b.start} to ${b.end}\nPayment plan: ${b.payments}\n\nThe studio's instructions:\n${instructions}`,
    schema,
  );
  if (ai?.clauses?.length) return Response.json({ clauses: ai.clauses.slice(0, 12), source: "ai", keySource: source });

  // Template fallback: sector clauses plus the instructions as special terms.
  const terms = instructions.split(/\n+|(?<=\.)\s+/).map((s) => s.trim()).filter(Boolean);
  const clauses: Clause[] = [...pack.clauses, { title: "Special terms", body: terms.map((t) => (/[.!?]$/.test(t) ? t : t + ".")).join(" ") }];
  return Response.json({ clauses, source: "template", keySource: source });
}
