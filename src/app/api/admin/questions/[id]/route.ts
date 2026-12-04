import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session || session.perfil !== "administrador") {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID de pergunta inválido." }, { status: 400 });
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
      return NextResponse.json({ error: "Todos os campos são obrigatórios." }, { status: 400 });
    }
    if (!["A", "B", "C", "D"].includes(resposta_correta)) {
      return NextResponse.json({ error: "Resposta correta deve ser A, B, C ou D." }, { status: 400 });
    }

    await sql`
      UPDATE perguntas
      SET enunciado = ${enunciado},
          opcao_a = ${opcao_a},
          opcao_b = ${opcao_b},
          opcao_c = ${opcao_c},
          opcao_d = ${opcao_d},
          resposta_correta = ${resposta_correta}
      WHERE id = ${id}
    `;

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar pergunta." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session || session.perfil !== "administrador") {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID de pergunta inválido." }, { status: 400 });
  }

  try {
    await sql`DELETE FROM perguntas WHERE id = ${id}`;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro ao excluir pergunta." }, { status: 500 });
  }
}
