// CC Academy - Backend (Node.js + Express + SQLite)
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Conecta ou cria o DB
const db = new sqlite3.Database('./bancodedados.db', (err) => {
  if (err) {
    console.error("Erro ao conectar ao banco:", err.message);
  } else {
    console.log("Banco SQLite conectado.");
    db.run(`CREATE TABLE IF NOT EXISTS Alunos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      curso TEXT
    )`, (e) => {
      if (e) console.error("Erro ao criar tabela:", e.message);
      else console.log("Tabela 'Alunos' OK.");
    });
  }
});

// ROTAS
app.get('/alunos', (req, res) => {
  db.all('SELECT * FROM Alunos ORDER BY nome', [], (err, rows) => {
    if (err) return res.status(500).json({ error: "Erro ao buscar: " + err.message });
    res.json(rows);
  });
});

app.post('/alunos', (req, res) => {
  const { nome, email, curso } = req.body;
  if (!nome || !email) return res.status(400).json({ error: "Nome e email são obrigatórios." });
  const sql = 'INSERT INTO Alunos (nome, email, curso) VALUES (?, ?, ?)';
  db.run(sql, [nome, email, curso], function (err) {
    if (err) {
      if (String(err.message).includes('UNIQUE'))
        return res.status(400).json({ error: "Este email já está cadastrado." });
      return res.status(500).json({ error: "Erro ao cadastrar: " + err.message });
    }
    res.status(201).json({ id: this.lastID, nome, email, curso });
  });
});

app.delete('/alunos/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM Alunos WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: "Erro ao deletar: " + err.message });
    if (this.changes === 0) return res.status(404).json({ error: "Aluno não encontrado." });
    res.json({ message: "Aluno removido com sucesso!" });
  });
});

app.put('/alunos/:id', (req, res) => {
  const { id } = req.params;
  const { nome, email, curso } = req.body;
  if (!nome && !email && !curso) {
    return res.status(400).json({ error: "Envie ao menos um campo para atualizar." });
  }
  const sets = [];
  const vals = [];
  if (nome) { sets.push("nome = ?"); vals.push(nome); }
  if (email) { sets.push("email = ?"); vals.push(email); }
  if (curso) { sets.push("curso = ?"); vals.push(curso); }
  vals.push(id);
  const sql = `UPDATE Alunos SET ${sets.join(', ')} WHERE id = ?`;
  db.run(sql, vals, function (err) {
    if (err) {
      if (String(err.message).includes('UNIQUE'))
        return res.status(400).json({ error: "Este email já está cadastrado para outro aluno." });
      return res.status(500).json({ error: "Erro ao atualizar: " + err.message });
    }
    if (this.changes === 0) return res.status(404).json({ error: "Aluno não encontrado." });
    res.json({ message: "Aluno atualizado com sucesso!", changes: this.changes });
  });
});

app.listen(port, () => console.log(`Backend em http://localhost:${port}`));
