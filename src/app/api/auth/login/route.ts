import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { normalizePhone } from "@/lib/phone";
const schema=z.object({phone:z.string().min(8).max(24),password:z.string().min(1).max(128)});
export async function POST(req:Request){try{const input=schema.parse(await req.json());const phone=normalizePhone(input.phone);const user=await prisma.user.findUnique({where:{phone}});if(!user||!(await bcrypt.compare(input.password,user.passwordHash)))return NextResponse.json({error:"Telefone ou palavra-passe incorrectos."},{status:401});await createSession(user.id);return NextResponse.json({ok:true});}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Dados inválidos."},{status:400});}}
