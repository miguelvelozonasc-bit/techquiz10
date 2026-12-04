import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.perfil !== "administrador") {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  try {
    const perguntas = await sql`
      SELECT id, enunciado, opcao_a, opcao_b, opcao_c, opcao_d, resposta_correta
      FROM perguntas
      ORDER BY id ASC
    `;
    return NextResponse.json({ perguntas });
  } catch {
    return NextResponse.json({ error: "Erro ao buscar perguntas." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.perfil !== "administrador") {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const enunciado = typeof body.enunciado === "string" ? body.enunciado.trim() : "";
    const opcao_a = typeof body.opcao_a === "string" ? body.opcao_a.trim() : "";
    const opcao_b = typeof body.opcao_b === "string" ? body.opcao_b.trim() : "";
    const opcao_c = typeof body.opcao_c === "string" ? body.opcao_c.trim() : "";
    const opcao_d = typeof body.opcao_d === "string" ? body.opcao_d.trim() : "";
    const resposta_correta = typeof body.resposta_correta === "string" ? body.resposta_correta.trim().toUpperCase() : "";

    if (!enunciado || !opcao_a || !opcao_b || !opcao_c || !opcao_d) {
      return NextResponse.json({ error: "Preencha o enunciado e todas as 4 alternativas." }, { status: 400 });
    }
    if (!["A", "B", "C", "D"].includes(resposta_correta)) {
      return NextResponse.json({ error: "Selecione uma alternativa correta válida (A, B, C ou D)." }, { status: 400 });
    }

    const inserted = await sql`
      INSERT INTO perguntas (enunciado, opcao_a, opcao_b, opcao_c, opcao_d, resposta_correta)
      VALUES (${enunciado}, ${opcao_a}, ${opcao_b}, ${opcao_c}, ${opcao_d}, ${resposta_correta})
      RETURNING id, enunciado, opcao_a, opcao_b, opcao_c, opcao_d, resposta_correta
    `;

    return NextResponse.json({ ok: true, pergunta: inserted[0] }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro ao salvar pergunta." }, { status: 500 });
  }
}
