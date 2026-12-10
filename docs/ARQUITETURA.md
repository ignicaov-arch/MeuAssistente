# Arquitetura do Sistema — MeuAssistente

## 1. Visão Geral (3 Gavetas + Edge Serverless)
O sistema segue arquitetura modular estrita com arquivos `< 200` linhas divididos em 3 camadas:
- **Gaveta 1 (UI / Borda HTTP):**
  - Frontend: `src/features/<modulo>/components/*` (React 19, Tailwind CSS v4, acessibilidade, SVGs rígidos).
  - Backend: `functions/api/[[route]].ts` + `functions/lib/routes/*.ts` (Hono + validação `Zod .strict()`).
- **Gaveta 2 (Regras de Negócio Puras):**
  - `src/domain/*.ts`: cálculos de diluição/risquinhos, precificação/gross-up, alertas de anamnese, combos, sanitização CSV e formatação BRL (zero dependência de DOM/SQL).
- **Gaveta 3 (Dados & Gateways):**
  - Frontend API Client: `src/lib/api-client.ts` e `src/data/*.ts`.
  - Backend Repositórios & Serviços: `functions/lib/repos/*.ts` (SQL D1 100% parametrizado), `functions/lib/auth.ts` (PBKDF2-SHA256 + JWT HS256 Web Crypto), `functions/lib/ics.ts` (parser/gerador `.ics` com proteção SSRF), R2 Storage (Magic Bytes), KV Rate Limiter/Cache e Workers AI.

## 2. Topologia Cloudflare
- **Cloudflare Pages (`dist/`):** Assets estáticos com `Cache-Control: public, max-age=31536000, immutable` e HTML com `max-age=0, must-revalidate`; `_redirects` protegendo `/assets/*` e `/api/*` contra rewrite SPA.
- **Pages Functions (`/functions/api/[[route]].ts`):** Roteadas exclusivamente via `public/_routes.json` (`include: ["/api/*"]`).
- **Cloudflare D1 (`DB`):** Banco relacional SQLite distribuído com 23 tabelas normalizadas, constraints `CHECK`/`UNIQUE`, valores monetários em centavos (`INTEGER`) e índices em todas as FKs + `(user_id)`.
- **Cloudflare R2 (`STORAGE`):** Armazenamento privado de logotipos de clínicas (validados por Magic Bytes `JPG/PNG/WebP`, sem SVG).
- **Cloudflare KV (`KV`):** Rate limiting por IP/rota, cache de feed ICS espelhado (TTL 5 min) e contador diário de uso de IA (spend cap).
- **Workers AI (`AI`):** Refinamento de ofertas e scripts comerciais no módulo Aumento de Ticket.

## 3. Segurança & Isolamento Multi-Tenant
1. Sessão em cookie `HttpOnly; SameSite=Lax; Path=/` (`__Host-session` em HTTPS).
2. Toda query privada exige `WHERE id = ? AND user_id = ?`, retornando `HTTP 404` para recursos inexistentes ou de terceiros.
3. Confirmação de agendamento executada atomicamente via `env.DB.batch([...])` evitando lançamento duplicado no fluxo de caixa.
4. Espelhamento Google Agenda aceita exclusivamente `https://calendar.google.com/...` com `redirect: 'error'` e timeout de 8s.
