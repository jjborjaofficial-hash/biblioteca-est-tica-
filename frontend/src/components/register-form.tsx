"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function RegisterForm({ redirectTo = "/conta" }: { redirectTo?: string }) {
  const [name,setName]=useState(""); const [phone,setPhone]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const router=useRouter();
  async function submit(e: React.FormEvent) { e.preventDefault(); setBusy(true); setError(""); try { const r=await fetch("/api/auth/register",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name,phone,password})}); const d=await r.json(); if(!r.ok) throw new Error(d.error||"Não foi possível criar a conta."); router.push(redirectTo); router.refresh(); } catch(err) { setError(err instanceof Error?err.message:"Erro inesperado."); } finally {setBusy(false);} }
  return <form onSubmit={submit}><label>Nome<input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} /></label><label>Telefone com indicativo do país<input required autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+258..." /></label><label>Palavra-passe (mínimo 10 caracteres)<input required minLength={10} type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} /></label>{error&&<p role="alert">{error}</p>}<button disabled={busy}>{busy?"A criar…":"Criar conta"}</button></form>;
}
