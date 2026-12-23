import { NextRequest, NextResponse } from "next/server";
import db from "./db";
import { authSecret, digest, now } from "./auth";

export function answer(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}
export function validPassword(value: unknown): value is string {
  // bcrypt ignores bytes past 72. Reject long passwords instead of silently truncating.
  return typeof value === "string" && value.length >= 12 && Buffer.byteLength(value, "utf8") <= 72;
}

export function checkOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  const configured = process.env.APP_URL;
  let expected: string;
  try {
    const url = new URL(configured || req.url);
    if (process.env.NODE_ENV === "production" && (!configured || url.protocol !== "https:")) {
      return answer({ error: "Сайтнинг HTTPS манзили ҳали созланмаган." }, 503);
    }
    expected = url.origin;
  } catch { return answer({ error: "Сайт манзили ҳали созланмаган." }, 503); }
  if (req.headers.get("sec-fetch-site") === "cross-site" || (origin && origin !== expected)) {
    return answer({ error: "Сўровга рухсат берилмади." }, 403);
  }
  return null;
}

export async function jsonBody(req: NextRequest): Promise<Record<string, unknown> | null> {
  if (req.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") return null;
  // Bound memory usage and bcrypt input before processing.
  const reader = req.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 8192) { await reader.cancel(); return null; }
      chunks.push(value);
    }
    const data: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    return data && typeof data === "object" && !Array.isArray(data) ? data as Record<string, unknown> : null;
  } catch { return null; }
}

export function guard(req: NextRequest) {
  const origin = checkOrigin(req);
  if (origin) return origin;
  try { authSecret(); } catch { return answer({ error: "Аутентификация ҳали созланмаган." }, 503); }
  return null;
}

export function limit(req: NextRequest, action: string, identity = "", maxPerIdentity = 8) {
  // Configure this header only behind a trusted proxy that overwrites it.
  const header = process.env.AUTH_TRUSTED_IP_HEADER;
  const source = header ? (req.headers.get(header)?.split(",")[0]?.trim() || "unknown").slice(0, 128) : "shared";
  const window = 15 * 60;
  const nowTime = now();
  const rules = [
    { key: digest("limit", action + ":source:" + source), max: header ? 80 : 300 },
    ...(identity ? [{ key: digest("limit", action + ":identity:" + identity), max: maxPerIdentity }] : []),
  ];
  const allowed = db.transaction(() => {
    db.prepare("DELETE FROM auth_limits WHERE expires_at <= ?").run(nowTime);
    const get = db.prepare("SELECT count FROM auth_limits WHERE key = ?");
    for (const rule of rules) {
      const row = get.get(rule.key) as { count: number } | undefined;
      if (row && row.count >= rule.max) return false;
    }
    for (const rule of rules) {
      db.prepare(`INSERT INTO auth_limits(key,count,expires_at) VALUES(?,1,?)
        ON CONFLICT(key) DO UPDATE SET count=count+1`).run(rule.key, nowTime + window);
    }
    return true;
  }).immediate();
  return allowed ? null : NextResponse.json({ error: "Жуда кўп уриниш. Кейинроқ қайта урининг." },
    { status: 429, headers: { "Retry-After": String(window), "Cache-Control": "no-store" } });
}

export const invalid = () => answer({ error: "Маълумотларни тўғри киритинг." }, 400);
export const unavailable = () => answer({ error: "Хизмат вақтинча ишламаяпти. Кейинроқ қайта урининг." }, 503);
