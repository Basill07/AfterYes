import Anthropic from "@anthropic-ai/sdk";
import { cookies } from "next/headers";
import { decrypt } from "./secrets";

export const MODEL = "claude-opus-5-5";

/** Name of the httpOnly cookie that holds the agency's encrypted API key. */
export const KEY_COOKIE = "ay_ai_key";

/** Where the key for an AI call comes from: the agency's own key, the demo key on the server, or none. */
export type AiSource = "agency" | "demo" | "off";

/**
 * Picks the key for this request. The agency's own key wins; without one the server key
 * (ANTHROPIC_API_KEY) keeps the demo working for visitors who have no key of their own.
 * The key never leaves the server.
 */
export async function resolveKey(): Promise<{ source: AiSource; apiKey?: string }> {
  const store = await cookies();
  const own = decrypt(store.get(KEY_COOKIE)?.value);
  if (own) return { source: "agency", apiKey: own };
  if (process.env.ANTHROPIC_API_KEY) return { source: "demo", apiKey: process.env.ANTHROPIC_API_KEY };
  return { source: "off" };
}

type Ask = { system: string; user: string; maxTokens?: number };

async function call(apiKey: string, { system, user, maxTokens = 16000 }: Ask, format?: Record<string, unknown>): Promise<string | null> {
  const client = new Anthropic({ apiKey });
  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: maxTokens,
      output_config: format ? { effort: "low", format: { type: "json_schema", schema: format } } : { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system,
      messages: [{ role: "user", content: user }],
    });
    if (response.stop_reason === "refusal" || response.stop_reason === "max_tokens") return null;
    const text = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();
    return text || null;
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) console.error("Claude API: the API key was rejected");
    else if (error instanceof Anthropic.RateLimitError) console.error("Claude API: rate limited");
    else if (error instanceof Anthropic.APIError) console.error(`Claude API error ${error.status}: ${error.message}`);
    else console.error(error);
    return null;
  }
}

/**
 * Asks Claude for JSON that matches `schema`. Returns null when no key is available,
 * on refusal or on any API error, so every AI feature can fall back to a template.
 */
export async function askJson<T>(system: string, user: string, schema: Record<string, unknown>): Promise<{ data: T | null; source: AiSource }> {
  const { source, apiKey } = await resolveKey();
  if (!apiKey) return { data: null, source };
  const text = await call(apiKey, { system, user }, schema);
  if (!text) return { data: null, source };
  try {
    return { data: JSON.parse(text) as T, source };
  } catch {
    return { data: null, source };
  }
}

/** Plain-text version of `askJson`. */
export async function askText(system: string, user: string, maxTokens = 4000): Promise<{ text: string | null; source: AiSource }> {
  const { source, apiKey } = await resolveKey();
  if (!apiKey) return { text: null, source };
  return { text: await call(apiKey, { system, user, maxTokens }), source };
}

/** Checks a key with a free call (listing models) before we store it. */
export async function verifyKey(apiKey: string): Promise<"ok" | "invalid" | "unreachable"> {
  try {
    await new Anthropic({ apiKey, maxRetries: 1, timeout: 15_000 }).models.list({ limit: 1 });
    return "ok";
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) return "invalid";
    return "unreachable";
  }
}
