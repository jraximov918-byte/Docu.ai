import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import { digest, now, validToken } from "@/lib/auth";
import { answer, guard, invalid, jsonBody, limit, validPassword } from "@/lib/auth-http";

export async function POST(req: NextRequest) {
  const rejected = guard(req); if (rejected) return rejected;
  const data = await jsonBody(req);
  const token = data?.token, password = data?.password;
  if (!validToken(token) || !validPassword(password)) return invalid();
  const hash = digest("reset", token);
  const blocked = limit(req, "reset", hash, 5); if (blocked) return blocked;
  const candidate = db.prepare("SELECT user_id FROM auth_challenges WHERE token_hash=? AND purpose='reset' AND expires_at>?").get(hash,now());
  if (!candidate) return answer({ error: "Ҳавола нотўғри ёки эскирган." },400);
  const passwordHash = await bcrypt.hash(password,12);
  const changed = db.transaction(() => {
    const challenge = db.prepare("SELECT user_id FROM auth_challenges WHERE token_hash=? AND purpose='reset' AND expires_at>?").get(hash,now()) as { user_id: number } | undefined;
    if (!challenge) return false;
    db.prepare("UPDATE users SET password_hash=?,email_verified_at=COALESCE(email_verified_at,?) WHERE id=?").run(passwordHash,now(),challenge.user_id);
    db.prepare("DELETE FROM auth_challenges WHERE user_id=?").run(challenge.user_id);
    db.prepare("DELETE FROM auth_sessions WHERE user_id=?").run(challenge.user_id);
    return true;
  }).immediate();
  if (!changed) return answer({ error: "Ҳавола нотўғри ёки эскирган." },400);
  return answer({ ok: true, message: "Пароль ўзгартирилди. Янги пароль билан киринг." });
}
