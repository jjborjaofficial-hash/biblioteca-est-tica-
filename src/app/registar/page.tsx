import Link from "next/link";
import { RegisterForm } from "@/components/register-form";
export default function RegisterPage() { return <><nav><Link href="/">Início</Link><Link href="/entrar">Entrar</Link></nav><main><h1>Criar conta</h1><RegisterForm /></main></>; }
