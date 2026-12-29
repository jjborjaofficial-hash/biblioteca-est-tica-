import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export const runtime="nodejs"; export const dynamic="force-dynamic";
export async function GET(){ const books=await prisma.book.findMany({where:{active:true},orderBy:{sortOrder:"asc"},select:{id:true,slug:true,title:true,description:true,isFree:true,active:true,sortOrder:true}}); return NextResponse.json({books},{headers:{"cache-control":"no-store"}}); }
