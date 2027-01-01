import type { Metadata } from "next";
import "./globals.css";
import { AdcashAutoTag } from "@/components/adcash-auto-tag";

export const metadata: Metadata = {
  title: "Biblioteca Digital",
  description: "Livros digitais gratuitos e colecção completa.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt"><body><AdcashAutoTag />{children}</body></html>;
}
