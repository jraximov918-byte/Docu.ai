import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import { createSession } from "@/lib/auth";
import { answer, guard, invalid, jsonBody, limit, normalizeEmail } from "@/lib/auth-http";

const DUMMY_HASH = "$2b$12$.kTe7J5yu85R/Ej4SVeqgOK5FjLQDYWj2qX2acNQKDLTuvcgMTZFK";
export async function POST(req: NextRequest) {
  const rejected = guard(req); if (rejected) return rejected;
  const body = await jsonBody(req);
  const email = normalizeEmail(body?.email);
  const password = body?.password;
  // Preserve access for existing bcrypt passwords shorter than the new minimum.
  if (!email || typeof password !== "string" || !password || Buffer.byteLength(password) > 72) return invalid();
  const blocked = limit(req, "login", email, 10); if (blocked) return blocked;
  const user = db.prepare("SELECT id,password_hash,email_verified_at FROM users WHERE email=?").get(email) as { id: number; password_hash: string; email_verified_at: number | null } | undefined;
  const correct = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !correct) return answer({ error: "Почта ёки пароль нотўғри." },401);
  if (!user.email_verified_at) return answer({ error: "Аввал электрон почтани тасдиқланг.", code: "EMAIL_UNVERIFIED" },403);
  // Re-read after async bcrypt so a concurrent reset cannot authorize an old password.
  const current = db.prepare("SELECT id FROM users WHERE id=? AND password_hash=? AND email_verified_at IS NOT NULL").get(user.id,user.password_hash);
  if (!current) return answer({ error: "Қайта киринг." },401);
  if (!(await createSession(user.id,user.password_hash))) return answer({ error: "Қайта киринг." },401);
  return answer({ ok: true });
}
