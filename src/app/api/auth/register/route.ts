import {NextRequest,NextResponse} from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import {createSession} from "@/lib/auth";
export async function POST(req:NextRequest){try{const {name,email,password}=await req.json();if(typeof name!=="string"||!name.trim()||typeof email!=="string"||typeof password!=="string"||password.length<8)return NextResponse.json({error:"Исм, электрон почта ва камида 8 белгили пароль киритинг."},{status:400});const normalized=email.trim().toLowerCase();const hash=await bcrypt.hash(password,12);const result=db.prepare("INSERT INTO users(name,email,password_hash) VALUES(?,?,?)").run(name.trim(),normalized,hash);await createSession(Number(result.lastInsertRowid));return NextResponse.json({ok:true},{status:201});}catch(e){if(e instanceof Error&&e.message.includes("UNIQUE"))return NextResponse.json({error:"Бу почта аллақачон рўйхатдан ўтган."},{status:409});return NextResponse.json({error:"Рўйхатдан ўтишда хатолик."},{status:500});}}
