import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import { digest, now, validToken } from "@/lib/auth";
import { answer, guard, invalid, jsonBody, limit } from "@/lib/auth-http";

export async function POST(req: NextRequest) {
  const rejected = guard(req); if (rejected) return rejected;
  const data = await jsonBody(req);
  const token = data?.token, password = data?.password;
  if (!validToken(token) || typeof password !== "string" || !password || Buffer.byteLength(password) > 72) return invalid();
  const hash = digest("verify", token);
  const blocked = limit(req, "verify", hash, 8); if (blocked) return blocked;
  const user = db.prepare(`SELECT u.id,u.password_hash FROM auth_challenges c JOIN users u ON u.id=c.user_id
    WHERE c.token_hash=? AND c.purpose='verify' AND c.expires_at>?`).get(hash, now()) as { id: number; password_hash: string } | undefined;
  if (!user || !(await bcrypt.compare(password,user.password_hash))) return answer({ error: "Ҳавола ёки пароль нотўғри. Янги ҳавола сўранг." },400);
  const verified = db.transaction(() => {
    const challenge = db.prepare("DELETE FROM auth_challenges WHERE token_hash=? AND purpose='verify' AND expires_at>?").run(hash,now());
    if (!challenge.changes) return false;
    const updated = db.prepare("UPDATE users SET email_verified_at=? WHERE id=? AND password_hash=?").run(now(),user.id,user.password_hash);
    return updated.changes === 1;
  }).immediate();
  if (!verified) return answer({ error: "Ҳавола эскирган. Янги ҳавола сўранг." },400);
  // Login explicitly after verification; never authorize a session using a stale password.
  return answer({ ok: true, message: "Электрон почта тасдиқланди. Аккаунтга киринг." });
}
