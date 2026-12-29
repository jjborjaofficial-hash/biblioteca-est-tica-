"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm({ redirectTo = "/conta" }: { redirectTo?: string }) {
  const [phone,setPhone]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const router=useRouter();
  async function submit(e: React.FormEvent) { e.preventDefault(); setBusy(true); setError(""); try { const r=await fetch("/api/auth/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({phone,password})}); const d=await r.json(); if(!r.ok) throw new Error(d.error||"Não foi possível entrar."); router.push(redirectTo); router.refresh(); } catch(err) { setError(err instanceof Error?err.message:"Erro inesperado."); } finally {setBusy(false);} }
  return <form onSubmit={submit}><label>Telefone<input required autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+258..." /></label><label>Palavra-passe<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} /></label>{error&&<p role="alert">{error}</p>}<button disabled={busy}>{busy?"A entrar…":"Entrar"}</button></form>;
}
