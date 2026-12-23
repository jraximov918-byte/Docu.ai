import {NextRequest,NextResponse} from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import {createSession} from "@/lib/auth";
export async function POST(req:NextRequest){try{const {email,password}=await req.json();if(typeof email!=="string"||typeof password!=="string")return NextResponse.json({error:"Почта ва пароль киритинг."},{status:400});const user=db.prepare("SELECT id,password_hash FROM users WHERE email=?").get(email.trim().toLowerCase()) as {id:number;password_hash:string}|undefined;if(!user||!(await bcrypt.compare(password,user.password_hash)))return NextResponse.json({error:"Почта ёки пароль нотўғри."},{status:401});await createSession(user.id);return NextResponse.json({ok:true});}catch{return NextResponse.json({error:"Киришда хатолик."},{status:500});}}
