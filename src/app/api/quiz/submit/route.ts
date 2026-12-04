import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sessão expirada. Faça login novamente." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const respostas = body.respostas as Record<string, string> | undefined;

    if (!respostas || typeof respostas !== "object") {
      return NextResponse.json({ error: "Respostas inválidas." }, { status: 400 });
    }

    const perguntas = await sql`
      SELECT id, resposta_correta
      FROM perguntas
      ORDER BY id ASC
      LIMIT 10
    `;

    if (perguntas.length < 10) {
      return NextResponse.json({ error: "O quiz precisa ter 10 perguntas cadastradas." }, { status: 400 });
    }

    let pontuacao = 0;
    for (const p of perguntas) {
      const escolhida = respostas[String(p.id)];
      if (!escolhida || !["A", "B", "C", "D"].includes(escolhida)) {
        return NextResponse.json(
          { error: "Responda todas as 10 perguntas antes de finalizar." },
          { status: 400 }
        );
      }
      if (escolhida === p.resposta_correta) {
        pontuacao += 1;
      }
    }

    const saved = await sql`
      INSERT INTO tentativas (usuario_id, pontuacao, total_perguntas)
      VALUES (${session.id}, ${pontuacao}, 10)
      RETURNING id, pontuacao, total_perguntas, criado_em
    `;

    return NextResponse.json({
      ok: true,
      tentativa: saved[0],
    });
  } catch {
    return NextResponse.json({ error: "Não foi possível registrar sua pontuação." }, { status: 500 });
  }
}
