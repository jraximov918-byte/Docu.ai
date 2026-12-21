import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getUserId } from "@/lib/auth";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const { id } = await context.params;
  db.prepare("DELETE FROM documents WHERE id = ? AND user_id = ?").run(Number(id), userId);
  return NextResponse.json({ success: true });
}
