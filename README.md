# AliWallet — Frontend

AliWallet é uma aplicação de controle de finanças pessoais. O objetivo é oferecer uma interface simples e visual para quem quer ter clareza sobre para onde o dinheiro está indo — sem planilhas, sem complicação.

Com ela é possível registrar receitas e despesas, organizá-las por categorias personalizadas e visualizar um resumo do saldo ao longo do tempo.

🔗 **[aliwallet-two.vercel.app](https://aliwallet-two.vercel.app)**

---

## Stack

- **Next.js 16** — framework React com App Router
- **TypeScript**
- **Tailwind CSS** — estilização
- **shadcn/ui** — componentes de interface
- **NextAuth** — autenticação
- **TanStack Query** — gerenciamento de estado e requisições
- **React Hook Form** + **Zod** — formulários e validação
- **Recharts** — gráficos
- **Axios** — cliente HTTP
- **date-fns** — manipulação de datas

## Como rodar localmente

**Pré-requisitos:** Node.js 18+

```bash
# Clone o repositório
git clone https://github.com/aalisonbarbosa/aliwallet.git
cd aliwallet

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env.local
# Edite .env.local com suas credenciais

# Inicie o servidor de desenvolvimento
npm run dev
```

Acesse `http://localhost:3000`.

## Variáveis de ambiente

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXTAUTH_SECRET=sua_chave_secreta
```

## Deploy

Hospedado na **Vercel**. Cada push na branch `main` dispara um novo deploy automaticamente.

---

## Backend

Repositório da API: [github.com/aalisonbarbosa/aliwallet-api](https://github.com/aalisonbarbosa/aliwallet-api)
