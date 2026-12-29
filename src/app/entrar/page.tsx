import Link from "next/link";
import { LoginForm } from "@/components/login-form";
export default function LoginPage() { return <><nav><Link href="/">Início</Link><Link href="/registar">Criar conta</Link></nav><main><h1>Entrar</h1><LoginForm /></main></>; }
