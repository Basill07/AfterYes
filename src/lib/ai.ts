import Anthropic from "@anthropic-ai/sdk";

/**
 * Asks Claude for JSON that matches `schema`. Returns null when no credentials are set,
 * on refusal or on any API error, so every AI feature can fall back to a template.
 */
export async function askJson<T>(system: string, user: string, schema: Record<string, unknown>): Promise<T | null> {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const client = new Anthropic();
  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      output_config: { effort: "low", format: { type: "json_schema", schema } },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system,
      messages: [{ role: "user", content: user }],
    });
    if (response.stop_reason === "refusal" || response.stop_reason === "max_tokens") return null;
    const text = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");
    return JSON.parse(text) as T;
  } catch (error) {
    if (error instanceof Anthropic.APIError) console.error(`Claude API error ${error.status}: ${error.message}`);
    else console.error(error);
    return null;
  }
}
