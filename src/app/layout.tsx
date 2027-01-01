import type { Metadata } from "next";
import "./globals.css";
import { AdcashDisplay, AdcashEngagementFormats } from "@/components/adcash-auto-tag";

export const metadata: Metadata = {
  title: "Biblioteca Digital",
  description: "Livros digitais gratuitos e colecção completa.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt"><body><AdcashDisplay /><AdcashEngagementFormats />{children}</body></html>;
}
