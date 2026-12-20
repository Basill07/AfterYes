import { askJson } from "@/lib/ai";
import { templateQuote } from "@/lib/logic";

type Body = { title?: string; details?: string; kind?: "change" | "new"; budget?: string; project?: string; sector?: string; client?: string };
type Draft = { summary: string; items: { label: string; amount: number }[]; tasks: string[]; days: number };

const schema = {
  type: "object",
  properties: {
    summary: { type: "string" },
    items: {
      type: "array",
      items: { type: "object", properties: { label: { type: "string" }, amount: { type: "integer" } }, required: ["label", "amount"], additionalProperties: false },
    },
    tasks: { type: "array", items: { type: "string" } },
    days: { type: "integer" },
  },
  required: ["summary", "items", "tasks", "days"],
  additionalProperties: false,
};

/** Turns a client's request into a scoped quote: summary, priced line items, tasks and a timeline. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Body | null;
  if (!b?.title || !b.details) return Response.json({ error: "Missing request" }, { status: 400 });
  const kind = b.kind === "new" ? "new" : "change";

  const { data: ai, source } = await askJson<Draft>(
    "You help a small creative studio in India price client requests. Turn the request into a clear, scoped quote. " +
      "summary: 1 to 2 plain sentences saying exactly what is included. items: 2 to 5 priced line items in whole rupees, typical for a mid-size Indian studio. " +
      "tasks: 2 to 5 short task names (2 to 4 words) for the project tracker. days: realistic working time in calendar days. " +
      "If the client gave a budget, stay near it when the scope allows. Never promise things the request did not ask for.",
    `Client: ${b.client}\nType: ${kind === "change" ? `change to the existing project "${b.project}" (${b.sector})` : "new project"}\nRequest: ${b.title}\nDetails: ${b.details.slice(0, 3000)}\nBudget: ${b.budget || "not given"}`,
    schema,
  );
  if (ai?.items?.length) return Response.json({ ...ai, days: Math.max(1, ai.days), source: "ai", keySource: source });
  return Response.json({ ...templateQuote(b.title, b.details, kind), source: "template", keySource: source });
}
