import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  try {
    const perguntas = await sql`
      SELECT id, enunciado, opcao_a, opcao_b, opcao_c, opcao_d
      FROM perguntas
      ORDER BY id ASC
      LIMIT 10
    `;

    const tentativas = await sql`
      SELECT id, pontuacao, total_perguntas, criado_em
      FROM tentativas
      WHERE usuario_id = ${session.id}
      ORDER BY criado_em DESC
    `;

    return NextResponse.json({ perguntas, tentativas });
  } catch {
    return NextResponse.json({ error: "Erro ao carregar dados do quiz." }, { status: 500 });
  }
}
