import { NextRequest } from "next/server";
import db from "@/lib/db";
import { answer, guard, invalid, jsonBody, limit, normalizeEmail, unavailable } from "@/lib/auth-http";
import { mailAvailable, sendChallenge } from "@/lib/auth-mail";

export async function POST(req: NextRequest) {
  const rejected = guard(req); if (rejected) return rejected;
  const email = normalizeEmail((await jsonBody(req))?.email);
  if (!email) return invalid();
  const blocked = limit(req, "resend", email, 3); if (blocked) return blocked;
  if (!mailAvailable()) return unavailable();
  const user = db.prepare("SELECT id,email FROM users WHERE email=? AND email_verified_at IS NULL").get(email) as { id: number; email: string } | undefined;
  if (user) {
    try { await sendChallenge(user, "verify"); } catch { /* Never reveal account existence or provider diagnostics. */ }
  }
  return answer({ ok: true, message: "Агар email тасдиқланмаган бўлса, янги ҳавола юборилади." },202);
}
