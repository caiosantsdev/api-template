# API Template — Fastify + Prisma + PostgreSQL

Template de API REST com Docker, Docker Compose, Prisma ORM e Fastify. Pronto para ser usado como base de novos projetos.

## 📸 Funcionalidades

- ✅ Estrutura modular de rotas
- ✅ Prisma ORM com PostgreSQL
- ✅ Docker e Docker Compose para banco local
- ✅ Variáveis de ambiente (.env.example)
- ✅ TypeScript estrito
- ✅ ESLint 9 + Prettier
- ✅ Husky + lint-staged + commitlint
- ✅ CI/CD com GitHub Actions
- ✅ Testes com Vitest

## 🛠️ Stack

| Camada | Tecnologia |
|--------|------------|
| Runtime | Node.js |
| Framework | Fastify 4 |
| Linguagem | TypeScript |
| ORM | Prisma Client |
| Banco de Dados | PostgreSQL |
| Validação | Zod |
| Container | Docker + Docker Compose |
| Testes | Vitest |
| Lint/Format | ESLint 9 + Prettier |
| Git Hooks | Husky + lint-staged + commitlint |
| CI/CD | GitHub Actions |

## 🚀 Como rodar localmente

### Com Docker (recomendado)

```bash
# Subir PostgreSQL
docker compose up -d

# Copiar variáveis de ambiente
cp .env.example .env

# Instalar dependências
npm install

# Gerar cliente Prisma
npx prisma generate

# Aplicar migrações
npx prisma migrate dev --name init

# Rodar em desenvolvimento
npm run dev
```

### Sem Docker

Você precisará de um PostgreSQL rodando em `localhost:5432`.

```bash
npm install
cp .env.example .env
# Edite .env com sua DATABASE_URL
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

## 📜 Scripts

```bash
npm run dev          # Servidor com hot-reload (tsx)
npm run build        # Build TypeScript (tsc)
npm start            # Servidor de produção (node dist/app.js)
npm run prisma:generate  # Gerar cliente Prisma
npm run prisma:migrate   # Aplicar migrações
npm run prisma:studio    # Abrir Prisma Studio
npm test             # Rodar testes (vitest)
npm run lint         # ESLint
npm run format       # Prettier check
```

## 📄 Licença

MIT
