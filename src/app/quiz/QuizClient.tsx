"use client";

import { useEffect, useState } from "react";

interface Pergunta {
  id: number;
  enunciado: string;
  opcao_a: string;
  opcao_b: string;
  opcao_c: string;
  opcao_d: string;
}

interface Tentativa {
  id: number;
  pontuacao: number;
  total_perguntas: number;
  criado_em: string;
}

export default function QuizClient() {
  const [perguntas, setPerguntas] = useState<Pergunta[]>([]);
  const [tentativas, setTentativas] = useState<Tentativa[]>([]);
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const [resultadoAtual, setResultadoAtual] = useState<number | null>(null);
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function carregarDados() {
    try {
      const res = await fetch("/api/quiz");
      const data = await res.json();
      if (res.ok) {
        setPerguntas(data.perguntas || []);
        setTentativas(data.tentativas || []);
      } else {
        setErro(data.error || "Erro ao carregar quiz.");
      }
    } catch {
      setErro("Erro de conexão ao carregar o quiz.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function selecionarOpcao(perguntaId: number, letra: string) {
    setRespostas((prev) => ({ ...prev, [String(perguntaId)]: letra }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ respostas }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErro(data.error || "Erro ao enviar respostas.");
        setSubmitting(false);
        return;
      }

      setResultadoAtual(data.tentativa.pontuacao);
      setRespostas({});
      await carregarDados();
    } catch {
      setErro("Falha de conexão ao enviar o quiz.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="card">Carregando perguntas...</div>;
  }

  return (
    <>
      <div className="card">
        <h2>Quiz de Tecnologia (10 Perguntas)</h2>
        {erro && <div className="alert-error">{erro}</div>}
        {resultadoAtual !== null && (
          <div className="alert-success">
            Quiz concluído! Você acertou <strong>{resultadoAtual} de 10</strong> perguntas. Sua tentativa foi salva no histórico abaixo.
          </div>
        )}

        {perguntas.length < 10 ? (
          <p>O banco ainda não possui 10 perguntas cadastradas. Execute o arquivo <code>db/schema.sql</code>.</p>
        ) : (
          <form onSubmit={handleSubmit}>
            {perguntas.map((p, index) => (
              <div key={p.id} className="question-box">
                <p className="question-title">
                  {index + 1}. {p.enunciado}
                </p>
                {(["A", "B", "C", "D"] as const).map((letra) => {
                  const texto =
                    letra === "A"
                      ? p.opcao_a
                      : letra === "B"
                      ? p.opcao_b
                      : letra === "C"
                      ? p.opcao_c
                      : p.opcao_d;
                  return (
                    <label key={letra} className="option-label">
                      <input
                        type="radio"
                        name={`pergunta-${p.id}`}
                        value={letra}
                        checked={respostas[String(p.id)] === letra}
                        onChange={() => selecionarOpcao(p.id, letra)}
                        required
                      />
                      <span>
                        <strong>{letra})</strong> {texto}
                      </span>
                    </label>
                  );
                })}
              </div>
            ))}

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Enviando..." : "Finalizar Quiz e Salvar Pontuação"}
            </button>
          </form>
        )}
      </div>

      <div className="card">
        <h2>Seu Histórico de Tentativas</h2>
        {tentativas.length === 0 ? (
          <p>Você ainda não concluiu nenhuma rodada.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Pontuação</th>
                <th>Data e Hora</th>
              </tr>
            </thead>
            <tbody>
              {tentativas.map((t, idx) => (
                <tr key={t.id}>
                  <td>{tentativas.length - idx}</td>
                  <td>
                    <strong>
                      {t.pontuacao} / {t.total_perguntas}
                    </strong>
                  </td>
                  <td>{new Date(t.criado_em).toLocaleString("pt-BR")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
