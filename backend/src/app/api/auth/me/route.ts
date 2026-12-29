import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
export const runtime="nodejs";
export async function GET(){ const user=await currentUser(); return NextResponse.json({user},{headers:{"cache-control":"private, no-store"}}); }
