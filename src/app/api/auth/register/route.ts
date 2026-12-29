import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { normalizePhone } from "@/lib/phone";
const schema=z.object({name:z.string().trim().min(2).max(80),phone:z.string().min(8).max(24),password:z.string().min(10).max(128)});
export async function POST(req:Request){try{const input=schema.parse(await req.json());const phone=normalizePhone(input.phone);const exists=await prisma.user.findUnique({where:{phone},select:{id:true}});if(exists)return NextResponse.json({error:"Este telefone já tem uma conta."},{status:409});const passwordHash=await bcrypt.hash(input.password,12);const user=await prisma.user.create({data:{name:input.name,phone,passwordHash}});await createSession(user.id);return NextResponse.json({ok:true});}catch(e){const msg=e instanceof Error?e.message:"Dados inválidos.";return NextResponse.json({error:msg},{status:400});}}
