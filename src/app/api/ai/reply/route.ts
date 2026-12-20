import { askJson } from "@/lib/ai";

type Body = { transcript?: string; studio?: string; me?: string; client?: string; draft?: string };

const schema = {
  type: "object",
  properties: { replies: { type: "array", items: { type: "string" } } },
  required: ["replies"],
  additionalProperties: false,
};

/** Three short reply suggestions for the studio, based on the latest messages in the client chat. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Body | null;
  const transcript = b?.transcript?.slice(-8000);
  if (!transcript) return Response.json({ error: "Nothing to reply to yet" }, { status: 400 });

  const { data, source } = await askJson<{ replies: string[] }>(
    "You suggest replies for a creative studio chatting with its client. Read the conversation and write exactly 3 different replies the studio could send next, " +
      "from the studio's point of view. Each is 1 to 3 sentences, friendly and professional, in plain English, with no emoji. " +
      "Make them meaningfully different (for example: answer directly, ask a clarifying question, propose a next step). " +
      "Never promise prices, dates or work that the conversation does not support. If the studio has started a draft, build on it.",
    `Studio: ${b?.studio ?? ""}\nStudio person replying: ${b?.me ?? ""}\nClient: ${b?.client ?? ""}\n\nConversation (oldest first):\n${transcript}` +
      (b?.draft?.trim() ? `\n\nThe studio's draft so far: ${b.draft.trim().slice(0, 1000)}` : ""),
    schema,
  );
  const replies = (data?.replies ?? []).map((r) => r.trim()).filter(Boolean).slice(0, 3);
  if (replies.length) return Response.json({ replies, source: "ai", keySource: source });
  return Response.json({ replies: [], source: "template", keySource: source }, { status: source === "off" ? 200 : 502 });
}
