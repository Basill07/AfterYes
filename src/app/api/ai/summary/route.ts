import { askJson } from "@/lib/ai";

type Body = { context?: string; fallback?: string; contact?: string; studio?: string; lead?: string; week?: number };
type Draft = { title: string; text: string };

const schema = {
  type: "object",
  properties: { title: { type: "string" }, text: { type: "string" } },
  required: ["title", "text"],
  additionalProperties: false,
};

/**
 * Weekly summary: turns step changes and the week's chat into a short, friendly update for the client.
 * Falls back to the plain tracker summary when no key is available, so the demo always works.
 */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Body | null;
  const context = b?.context?.slice(0, 8000);
  const fallback = b?.fallback?.slice(0, 2000) ?? "";
  if (!context) return Response.json({ error: "Missing context" }, { status: 400 });
  const week = Math.max(1, b?.week ?? 1);

  const { data, source } = await askJson<Draft>(
    "You write the weekly progress update a creative studio sends its client. Use only the facts given: never invent work, dates or promises. " +
      "text: 3 to 5 short, warm sentences in plain English. Open with the client's first name. Say what got done this week, what is next, and anything the client needs to do (pending confirmations), politely and clearly. " +
      "Leave out internal chatter that does not matter to the client. Sign off with the project lead's first name on its own line. No headings, bullet points or emoji. " +
      `title: a short title starting with "Week ${week}: ", at most 8 words in total.`,
    `Client contact: ${b?.contact ?? "there"}\nStudio: ${b?.studio ?? ""}\nProject lead: ${b?.lead ?? ""}\n\n${context}`,
    schema,
  );
  if (data?.text) return Response.json({ title: data.title, text: data.text.trim(), source: "ai", keySource: source });
  return Response.json({ title: `Week ${week}: progress`, text: fallback, source: "template", keySource: source });
}
