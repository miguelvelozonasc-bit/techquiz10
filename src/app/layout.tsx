import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TechQuiz 10 — Quiz de Tecnologia",
  description: "Teste seus conhecimentos em 10 perguntas sobre tecnologia e acompanhe sua pontuação.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
