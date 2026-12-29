import { NextResponse } from "next/server";
export const runtime = "nodejs";
export async function GET(){ return NextResponse.json({ok:true,service:"biblioteca-api",timestamp:new Date().toISOString()},{headers:{"cache-control":"no-store"}}); }
