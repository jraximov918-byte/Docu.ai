import { createHmac, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import db from "./db";

const COOKIE = "docuai_session";
const SESSION_AGE = 7 * 24 * 60 * 60;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function now() { return Math.floor(Date.now() / 1000); }

export function authSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32 ||
      /^(replace-with-|development-only-|ci-only-secret-change-)/.test(secret)) {
    throw new Error("AUTH_SECRET must be a unique random secret of at least 32 bytes");
  }
  return secret;
}

export function digest(kind: string, value: string) {
  return createHmac("sha256", authSecret()).update(kind).update("\0").update(value).digest("hex");
}

export function newToken() { return randomBytes(32).toString("base64url"); }
export function validToken(token: unknown): token is string {
  return typeof token === "string" && TOKEN_PATTERN.test(token);
}

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
});

export async function createSession(userId: number, passwordHash: string) {
  const store = await cookies();
  const previous = store.get(COOKIE)?.value;
  const token = newToken();
  const created = db.transaction(() => {
    if (!db.prepare("SELECT id FROM users WHERE id=? AND password_hash=? AND email_verified_at IS NOT NULL").get(userId,passwordHash)) return false;
    db.prepare("DELETE FROM auth_sessions WHERE expires_at <= ?").run(now());
    if (validToken(previous)) db.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").run(digest("session", previous));
    db.prepare("INSERT INTO auth_sessions(token_hash,user_id,expires_at) VALUES(?,?,?)")
      .run(digest("session", token), userId, now() + SESSION_AGE);
    return true;
  }).immediate();
  if (!created) return false;
  store.set(COOKIE, token, { ...cookieOptions(), maxAge: SESSION_AGE });
  return true;
}

export async function getUserId() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!validToken(token)) return null;
  let tokenHash: string;
  try { tokenHash = digest("session", token); } catch { return null; }
  const user = db.prepare(`
    SELECT u.id FROM auth_sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > ? AND u.email_verified_at IS NOT NULL
  `).get(tokenHash, now()) as { id: number } | undefined;
  return user?.id ?? null;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (validToken(token)) db.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").run(digest("session", token));
  store.set(COOKIE, "", { ...cookieOptions(), maxAge: 0 });
}
