import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sql } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const nome = typeof body.nome === "string" ? body.nome.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const senha = typeof body.senha === "string" ? body.senha : "";

    if (nome.length < 2) {
      return NextResponse.json({ error: "Informe um nome válido (mínimo 2 caracteres)." }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 });
    }
    if (senha.length < 6) {
      return NextResponse.json({ error: "A senha deve ter pelo menos 6 caracteres." }, { status: 400 });
    }

    const existing = await sql`SELECT id FROM usuarios WHERE email = ${email}`;
    if (existing.length > 0) {
      return NextResponse.json({ error: "Este e-mail já está cadastrado." }, { status: 409 });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const inserted = await sql`
      INSERT INTO usuarios (nome, email, senha_hash, perfil)
      VALUES (${nome}, ${email}, ${senhaHash}, 'jogador')
      RETURNING id, nome, email, perfil
    `;

    const user = inserted[0];
    await createSession({
      id: user.id,
      nome: user.nome,
      email: user.email,
      perfil: user.perfil,
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Não foi possível concluir o cadastro no momento." }, { status: 500 });
  }
}
