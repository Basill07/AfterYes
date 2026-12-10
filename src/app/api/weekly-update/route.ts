import Anthropic from "@anthropic-ai/sdk";

/**
 * Rewrites the plain weekly facts in a warm, short studio voice.
 * Falls back to the facts unchanged when no Claude credentials are set, so the demo always works.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { facts?: string; contact?: string; studio?: string; lead?: string } | null;
  const facts = body?.facts?.slice(0, 2000);
  if (!facts) return Response.json({ error: "Missing facts" }, { status: 400 });

  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ text: facts, source: "template" });

  const client = new Anthropic();
  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 1024,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system:
        "You write the weekly client update for a creative studio. Use only the facts given. " +
        "Write 3 to 4 short, friendly sentences in plain English, addressed to the client by first name, signed with the project lead's name. " +
        "Make any request for approval clear and polite. No headings, no bullet points, no emoji.",
      messages: [
        {
          role: "user",
          content: `Client contact: ${body?.contact ?? "there"}\nStudio: ${body?.studio ?? ""}\nProject lead: ${body?.lead ?? ""}\n\nFacts:\n${facts}`,
        },
      ],
    });
    if (response.stop_reason === "refusal") return Response.json({ text: facts, source: "template" });
    const text = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();
    return Response.json({ text: text || facts, source: "ai" });
  } catch (error) {
    if (error instanceof Anthropic.APIError) console.error(`Claude API error ${error.status}: ${error.message}`);
    else console.error(error);
    return Response.json({ text: facts, source: "template" });
  }
}
