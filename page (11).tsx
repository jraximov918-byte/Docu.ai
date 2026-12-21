import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getUserId } from "@/lib/auth";

export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const documents = db.prepare(
    "SELECT id, title, type, language, content, format, created_at FROM documents WHERE user_id = ? ORDER BY created_at DESC",
  ).all(userId);
  return NextResponse.json({ documents });
}

export async function POST(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const body = await request.json();
  if (!body.title?.trim() || !body.content?.trim()) {
    return NextResponse.json({ error: "Sarlavha va matn majburiy" }, { status: 400 });
  }
  const result = db.prepare(
    "INSERT INTO documents (user_id, title, type, language, content, format) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(userId, body.title.trim(), body.type || "Document", body.language || "uz", body.content.trim(), body.format || "docx");
  const document = db.prepare("SELECT * FROM documents WHERE id = ?").get(result.lastInsertRowid);
  return NextResponse.json({ document }, { status: 201 });
}
