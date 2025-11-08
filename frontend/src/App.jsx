import React, { useState, useEffect, useCallback } from "react";
import "./App.css";

function App() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [curso, setCurso] = useState("");
  const [alunos, setAlunos] = useState([]);
  const [mensagem, setMensagem] = useState({ texto: "", tipo: "" });
  const [darkMode, setDarkMode] = useState(false);

  const API_URL = "http://localhost:3000/alunos";

  const fetchAlunos = useCallback(async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setAlunos(data);
    } catch {
      setMensagem({ texto: "Erro ao carregar alunos.", tipo: "erro" });
    }
  }, []);

  useEffect(() => {
    fetchAlunos();
  }, [fetchAlunos]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nome || !email) {
      setMensagem({ texto: "Preencha nome e email!", tipo: "erro" });
      return;
    }
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, curso }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMensagem({ texto: `🎉 ${data.nome} cadastrado com sucesso!`, tipo: "sucesso" });
      setNome(""); setEmail(""); setCurso("");
      fetchAlunos();
    } catch (err) {
      setMensagem({ texto: err.message, tipo: "erro" });
    }
  };

  const handleDelete = async (id, nome) => {
    if (!window.confirm(`Remover o aluno ${nome}?`)) return;
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    fetchAlunos();
  };

  return (
    <div className={`form-wrapper ${darkMode ? "dark" : ""}`}>
      <div className="card">
        <div className="top-bar">
          <img src="/ccacademy-logo.png" alt="Logo CC Academy" className="logo" />
          <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)} title={darkMode ? "Modo claro" : "Modo escuro"}>
            {darkMode ? "☀️" : "🌙"}
          </button>
        </div>
        <h1 className="titulo">CC Academy</h1>
        <p className="subtitulo">Sistema de Cadastro de Alunos</p>

        {mensagem.texto && <div className={`mensagem ${mensagem.tipo}`}>{mensagem.texto}</div>}

        <form onSubmit={handleSubmit}>
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome completo" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" />
          <input value={curso} onChange={(e) => setCurso(e.target.value)} placeholder="Curso (opcional)" />
          <button type="submit">Cadastrar</button>
        </form>

        <h2 className="lista-titulo">👩‍🎓 Alunos Cadastrados</h2>
        <ul className="lista">
          {alunos.length === 0 ? (
            <p>Nenhum aluno cadastrado.</p>
          ) : (
            alunos.map((a) => (
              <li key={a.id} className="item">
                <div>
                  <strong>{a.nome}</strong><br />
                  <small>{a.email}</small><br />
                  <em>{a.curso || "Sem curso informado"}</em>
                </div>
                <button className="delete-btn" onClick={() => handleDelete(a.id, a.nome)}>❌</button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}

export default App;
