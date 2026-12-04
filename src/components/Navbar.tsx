"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

interface NavbarProps {
  nome: string;
  perfil: "jogador" | "administrador";
}

export default function Navbar({ nome, perfil }: NavbarProps) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="header">
      <div>
        <h1>TechQuiz 10</h1>
        <small>Olá, {nome}</small>
      </div>
      <nav className="nav-links">
        <Link href="/quiz">Quiz & Histórico</Link>
        {perfil === "administrador" && <Link href="/admin">Painel Admin</Link>}
        <button type="button" onClick={handleLogout} className="btn-secondary">
          Sair
        </button>
      </nav>
    </header>
  );
}
