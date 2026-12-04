import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import AdminClient from "./AdminClient";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (session.perfil !== "administrador") {
    redirect("/quiz");
  }

  return (
    <main className="container">
      <Navbar nome={session.nome} perfil={session.perfil} />
      <AdminClient />
    </main>
  );
}
