import { NextRequest } from "next/server";
import { destroySession } from "@/lib/auth";
import { answer, guard } from "@/lib/auth-http";
export async function POST(req: NextRequest) {
  const rejected = guard(req); if (rejected) return rejected;
  await destroySession();
  return answer({ ok: true });
}
