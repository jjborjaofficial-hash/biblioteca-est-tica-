import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BUNDLE_PRICE_MZN } from "@/lib/catalogue";
import { createEpayCheckout } from "@/lib/epay";
export const runtime="nodejs";
export async function POST(){const user=await currentUser();if(!user)return NextResponse.json({error:"Inicia sessão para continuar."},{status:401});const already=await prisma.entitlement.count({where:{userId:user.id,book:{isFree:false}}});if(already>0)return NextResponse.json({error:"O pacote já está associado à tua conta."},{status:409});const reference=`BIB-${randomUUID()}`;const order=await prisma.order.create({data:{reference,userId:user.id,amountMzn:BUNDLE_PRICE_MZN}});try{const result=await createEpayCheckout({reference,amountMzn:order.amountMzn,customerPhone:user.phone});return NextResponse.json(result);}catch(e){const reason=e instanceof Error?e.message:"EPAY_NOT_CONFIGURED";return NextResponse.json({error:reason==="EPAY_NOT_CONFIGURED"?"A ligação ePay ainda não está configurada.": "A integração ePay aguarda validação técnica."},{status:503});}}
