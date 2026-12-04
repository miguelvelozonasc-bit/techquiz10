import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sql } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const senha = typeof body.senha === "string" ? body.senha : "";

    if (!email || !senha) {
      return NextResponse.json({ error: "Preencha e-mail e senha." }, { status: 400 });
    }

    const users = await sql`
      SELECT id, nome, email, senha_hash, perfil
      FROM usuarios
      WHERE email = ${email}
    `;

    if (users.length === 0) {
      return NextResponse.json({ error: "E-mail ou senha inválidos." }, { status: 401 });
    }

    const user = users[0];
    const validPassword = await bcrypt.compare(senha, user.senha_hash);

    if (!validPassword) {
      return NextResponse.json({ error: "E-mail ou senha inválidos." }, { status: 401 });
    }

    await createSession({
      id: user.id,
      nome: user.nome,
      email: user.email,
      perfil: user.perfil,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro ao realizar login. Tente novamente." }, { status: 500 });
  }
}
