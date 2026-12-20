import { cookies } from "next/headers";
import { KEY_COOKIE, resolveKey, verifyKey } from "@/lib/ai";
import { encrypt } from "@/lib/secrets";

/**
 * The agency's own Anthropic API key.
 * The key is encrypted with AES-256-GCM and kept in an httpOnly cookie, so browser scripts
 * cannot read it, and this route never sends it back: GET only says whether one is set
 * and shows its last four characters. With a real database the same ciphertext moves to a column.
 */

const YEAR = 60 * 60 * 24 * 365;

export async function GET() {
  const { source, apiKey } = await resolveKey();
  return Response.json({
    source,
    hint: source === "agency" && apiKey ? `sk-ant-…${apiKey.slice(-4)}` : null,
  });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { key?: string } | null;
  const key = body?.key?.trim() ?? "";
  if (!/^sk-ant-[A-Za-z0-9_-]{20,200}$/.test(key)) {
    return Response.json({ error: "That does not look like an Anthropic API key. It starts with sk-ant-." }, { status: 400 });
  }
  const check = await verifyKey(key);
  if (check === "invalid") return Response.json({ error: "Anthropic rejected this key. Check it in the Claude Console and try again." }, { status: 400 });
  if (check === "unreachable") return Response.json({ error: "We could not reach Anthropic to check the key. Try again in a minute." }, { status: 502 });

  (await cookies()).set(KEY_COOKIE, encrypt(key), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api",
    maxAge: YEAR,
  });
  return Response.json({ source: "agency", hint: `sk-ant-…${key.slice(-4)}` });
}

export async function DELETE() {
  (await cookies()).delete({ name: KEY_COOKIE, path: "/api" });
  return Response.json({ source: process.env.ANTHROPIC_API_KEY ? "demo" : "off", hint: null });
}
