import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Lock for /analytics. The password comes only from the ANALYTICS_PASSWORD setting on the server;
 * nothing on the website can change it. Changing it signs everyone out.
 */
export const COOKIE = "firsts_analytics";
export const SESSION_SECONDS = 12 * 60 * 60;
const MIN_LENGTH = 12;

const password = () => {
  const p = process.env.ANALYTICS_PASSWORD ?? "";
  return p.length >= MIN_LENGTH ? p : null;
};
export const analyticsEnabled = () => password() !== null;

const sha = (s: string) => createHash("sha256").update(s).digest();
export const checkPassword = (input: string) => {
  const p = password();
  return !!p && timingSafeEqual(sha(input), sha(p));
};

let cached: { password: string; key: Buffer } | undefined;
function sign(expires: string): string | null {
  const p = password();
  if (!p) return null;
  // slow key derivation, so a stolen cookie is costly to guess the password from
  if (cached?.password !== p) cached = { password: p, key: scryptSync(p, "firsts-analytics-session", 32) };
  return createHmac("sha256", cached.key).update(expires).digest("base64url");
}

export function newSession(): string {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires)}`;
}

export function validSession(value: string | undefined): boolean {
  const [expires, sig] = (value ?? "").split(".");
  if (!expires || !sig || !(Number(expires) > Date.now())) return false;
  const good = sign(expires);
  return !!good && timingSafeEqual(sha(sig), sha(good));
}
