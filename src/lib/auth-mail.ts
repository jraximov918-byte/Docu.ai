import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import db from "./db";
import { digest, newToken, now } from "./auth";

export type Purpose = "verify" | "reset";

function mailConfig() {
  const app = new URL(process.env.APP_URL || "http://localhost:3000");
  const production = process.env.NODE_ENV === "production";
  if (production && (app.protocol !== "https:" || !process.env.APP_URL)) throw new Error("HTTPS APP_URL required");
  if (!["http:", "https:"].includes(app.protocol) || app.username || app.password) throw new Error("Invalid APP_URL");
  if (!production && process.env.AUTH_MAIL_MODE === "file") {
    return { app, directory: process.env.AUTH_MAIL_DIRECTORY || path.join(process.cwd(), "data", "auth-mail") };
  }
  if (!process.env.RESEND_API_KEY || !process.env.AUTH_EMAIL_FROM) throw new Error("Email provider not configured");
  return { app, apiKey: process.env.RESEND_API_KEY, from: process.env.AUTH_EMAIL_FROM };
}

export function mailAvailable() {
  try { mailConfig(); return true; } catch { return false; }
}

export async function sendChallenge(user: { id: number; email: string }, purpose: Purpose) {
  const config = mailConfig();
  const token = newToken();
  const hash = digest(purpose, token);
  const expiry = now() + (purpose === "verify" ? 60 * 60 : 15 * 60);
  db.transaction(() => {
    db.prepare("DELETE FROM auth_challenges WHERE expires_at <= ?").run(now());
    db.prepare("DELETE FROM auth_challenges WHERE user_id=? AND purpose=?").run(user.id, purpose);
    db.prepare("INSERT INTO auth_challenges(token_hash,user_id,purpose,expires_at) VALUES(?,?,?,?)")
      .run(hash, user.id, purpose, expiry);
  }).immediate();
  // Fragment keeps the token out of HTTP request URLs, proxy logs and Referer.
  const link = new URL("/login", config.app);
  link.hash = new URLSearchParams({ mode: purpose, token }).toString();
  const subject = purpose === "verify" ? "DocuAI — Email confirmation" : "DocuAI — Password reset";
  const text = purpose === "verify"
    ? "Confirm your DocuAI account using this link within 1 hour. Enter your account password to confirm. If you did not request this, ignore this message."
    : "Set a new DocuAI password using this link within 15 minutes. If you did not request this, ignore this message.";
  try {
    if (config.directory) {
      await mkdir(config.directory, { recursive: true, mode: 0o700 });
      await writeFile(path.join(config.directory, randomUUID() + ".json"),
        JSON.stringify({ to: user.email, subject, text, link: link.href }), { mode: 0o600, flag: "wx" });
      return;
    }
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + config.apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ from: config.from, to: [user.email], subject, text: text + "\n\n" + link.href }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Mail delivery failed");
  } catch (error) {
    db.prepare("DELETE FROM auth_challenges WHERE token_hash=?").run(hash);
    throw error;
  }
}
