import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import { answer, guard, invalid, jsonBody, limit, normalizeEmail, unavailable, validPassword } from "@/lib/auth-http";
import { mailAvailable, sendChallenge } from "@/lib/auth-mail";

export async function POST(req: NextRequest) {
  const rejected = guard(req); if (rejected) return rejected;
  const data = await jsonBody(req);
  const email = normalizeEmail(data?.email);
  const name = typeof data?.name === "string" ? data.name.trim() : "";
  const password = data?.password;
  if (!email || !name || name.length > 100 || !validPassword(password)) return invalid();
  const blocked = limit(req, "register", email, 4); if (blocked) return blocked;
  if (!mailAvailable()) return unavailable();
  const hash = await bcrypt.hash(password, 12);
  const result = db.prepare("INSERT OR IGNORE INTO users(name,email,password_hash) VALUES(?,?,?)").run(name,email,hash);
  if (result.changes === 1) {
    try { await sendChallenge({ id: Number(result.lastInsertRowid), email }, "verify"); }
    catch { /* The user can request another link without exposing account existence. */ }
  }
  // Same result for an already registered address; recovery is available separately.
  return answer({ ok: true, message: "Агар янги аккаунт яратилган бўлса, тасдиқлаш хати юборилди. Хат келмаса, қайта юбориш ёки паролни тиклашдан фойдаланинг." }, 202);
}
