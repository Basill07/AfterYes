import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

/**
 * AES-256-GCM encryption for secrets the agency gives us (their Anthropic API key).
 * The key comes from AFTERYES_SECRET, which only the server knows. The ciphertext is
 * safe to store anywhere (a database column, or here an httpOnly cookie) because it is
 * useless without that secret, and GCM's auth tag makes any tampering fail to decrypt.
 */

const VERSION = "v1";

function masterKey(): Buffer {
  const secret = process.env.AFTERYES_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") throw new Error("AFTERYES_SECRET is not set");
    // Local development only, so the feature can be tried without setup.
    return createHash("sha256").update("afteryes-dev-only-secret").digest();
  }
  return createHash("sha256").update(secret).digest();
}

export function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", masterKey(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [VERSION, iv.toString("base64url"), tag.toString("base64url"), data.toString("base64url")].join(".");
}

/** Returns null for anything that was not produced by `encrypt` with the current secret. */
export function decrypt(blob: string | undefined): string | null {
  if (!blob) return null;
  const [v, iv, tag, data] = blob.split(".");
  if (v !== VERSION || !iv || !tag || !data) return null;
  try {
    const decipher = createDecipheriv("aes-256-gcm", masterKey(), Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}
