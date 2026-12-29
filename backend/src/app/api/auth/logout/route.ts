import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth";
export async function POST(req:Request){await clearSession();const appUrl=process.env.APP_URL;return NextResponse.redirect(new URL("/",appUrl||req.url),303);}
