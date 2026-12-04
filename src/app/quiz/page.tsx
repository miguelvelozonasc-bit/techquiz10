import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import QuizClient from "./QuizClient";

export default async function QuizPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <main className="container">
      <Navbar nome={session.nome} perfil={session.perfil} />
      <QuizClient />
    </main>
  );
}
