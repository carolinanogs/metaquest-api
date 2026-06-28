# MetaQuest Backend

Backend REST para o MetaQuest usando Node.js, Express, Prisma e PostgreSQL.

## Rotas

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`
- `POST /auth/forgot-password`
- `POST /auth/change-password`
- `GET /profile`
- `PATCH /profile`
- `GET /goals`
- `POST /goals`
- `PATCH /goals/:id`
- `DELETE /goals/:id`
- `POST /goals/:id/complete-daily`
- `POST /goals/:id/complete-long-term`
- `PATCH /goals/:id/progress`

Rotas privadas usam:

```txt
Authorization: Bearer SEU_TOKEN
```

## Setup

1. Instale as dependências:

```bash
cd backend
npm install
```

2. Copie `.env.example` para `.env` e ajuste `DATABASE_URL`.

3. Crie o banco PostgreSQL:

```sql
create database metaquest;
```

4. Rode as migrations e gere o Prisma Client:

```bash
npx prisma migrate dev --name init
```

5. Inicie o backend:

```bash
npm run dev
```

Servidor padrão:

```txt
http://localhost:3333
```

Documentação Swagger:

```txt
http://localhost:3333/docs
```

Contrato OpenAPI em JSON:

```txt
http://localhost:3333/docs/openapi.json
```

## Payloads rápidos

Cadastro:

```json
{
  "name": "Usuário Teste",
  "email": "teste@metaquest.com",
  "password": "123456"
}
```

Criar meta:

```json
{
  "title": "Estudar 1 hora",
  "description": "Revisar fundamentos",
  "category": "estudos",
  "type": "diaria",
  "difficulty": "media"
}
```

Meta de longo prazo:

```json
{
  "title": "Criar um projeto full stack",
  "category": "profissional",
  "type": "longo_prazo",
  "difficulty": "dificil",
  "endDate": "2026-08-30"
}
```
