"use client";

import { useEffect, useState } from "react";

interface Pergunta {
  id: number;
  enunciado: string;
  opcao_a: string;
  opcao_b: string;
  opcao_c: string;
  opcao_d: string;
  resposta_correta: string;
}

export default function AdminClient() {
  const [perguntas, setPerguntas] = useState<Pergunta[]>([]);
  const [enunciado, setEnunciado] = useState("");
  const [opcaoA, setOpcaoA] = useState("");
  const [opcaoB, setOpcaoB] = useState("");
  const [opcaoC, setOpcaoC] = useState("");
  const [opcaoD, setOpcaoD] = useState("");
  const [respostaCorreta, setRespostaCorreta] = useState("A");
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  async function carregar() {
    const res = await fetch("/api/admin/questions");
    const data = await res.json();
    if (res.ok) {
      setPerguntas(data.perguntas || []);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setMensagem("");

    const res = await fetch("/api/admin/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        enunciado,
        opcao_a: opcaoA,
        opcao_b: opcaoB,
        opcao_c: opcaoC,
        opcao_d: opcaoD,
        resposta_correta: respostaCorreta,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setErro(data.error || "Erro ao cadastrar pergunta.");
      return;
    }

    setMensagem("Pergunta adicionada com sucesso!");
    setEnunciado("");
    setOpcaoA("");
    setOpcaoB("");
    setOpcaoC("");
    setOpcaoD("");
    setRespostaCorreta("A");
    await carregar();
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/admin/questions/${id}`, { method: "DELETE" });
    if (res.ok) {
      await carregar();
    }
  }

  return (
    <>
      <div className="card">
        <h2>Cadastrar Nova Pergunta</h2>
        {erro && <div className="alert-error">{erro}</div>}
        {mensagem && <div className="alert-success">{mensagem}</div>}
        <form onSubmit={handleAdd}>
          <div className="form-group">
            <label>Enunciado</label>
            <textarea
              required
              rows={2}
              value={enunciado}
              onChange={(e) => setEnunciado(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Alternativa A</label>
            <input required value={opcaoA} onChange={(e) => setOpcaoA(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Alternativa B</label>
            <input required value={opcaoB} onChange={(e) => setOpcaoB(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Alternativa C</label>
            <input required value={opcaoC} onChange={(e) => setOpcaoC(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Alternativa D</label>
            <input required value={opcaoD} onChange={(e) => setOpcaoD(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Resposta Correta</label>
            <select value={respostaCorreta} onChange={(e) => setRespostaCorreta(e.target.value)}>
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
            </select>
          </div>
          <button type="submit" className="btn-primary">
            Salvar Pergunta
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Perguntas Cadastradas ({perguntas.length})</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Enunciado</th>
              <th>Correta</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            {perguntas.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.enunciado}</td>
                <td>
                  <strong>{p.resposta_correta}</strong>
                </td>
                <td>
                  <button type="button" className="btn-danger" onClick={() => handleDelete(p.id)}>
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
