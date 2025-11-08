# CC Academy — Cadastro de Alunos (React + Node + SQLite)

## Como rodar
1. **Backend**
```bash
cd backend
npm install
npm run dev
```
Backend em `http://localhost:3000`.

2. **Frontend**
```bash
cd frontend
npm install
npm run dev
```
Frontend em `http://localhost:5173`.

## Rotas da API
- `GET /alunos` — lista
- `POST /alunos` — { nome, email, curso }
- `DELETE /alunos/:id`
- `PUT /alunos/:id` — { nome?, email?, curso? }
