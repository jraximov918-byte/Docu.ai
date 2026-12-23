import {NextRequest,NextResponse} from "next/server";
import db from "@/lib/db";
import {getUserId} from "@/lib/auth";
export async function DELETE(_req:NextRequest,{params}:{params:Promise<{id:string}>}){const userId=await getUserId();if(!userId)return NextResponse.json({error:"Кириш талаб қилинади."},{status:401});const {id}=await params;const result=db.prepare("DELETE FROM documents WHERE id=? AND user_id=?").run(Number(id),userId);return NextResponse.json({deleted:result.changes>0});}
