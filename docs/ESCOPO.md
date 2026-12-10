# Escopo do Projeto — MeuAssistente

## 1. Incluído no Escopo (Entregáveis)
1. **Infraestrutura Cloudflare:** Banco D1 (`meuassistente-db`), Bucket R2 (`meuassistente-storage`), Namespace KV (`MEUASSISTENTE_KV`), Workers AI (`AI`), Cloudflare Pages (`meuassistente.pages.dev` ou slug disponível).
2. **Backend API (`/functions/api/**`):** Autenticação, Perfil/LGPD, Pacientes, Agendamentos + Confirmação Atômica, Espelhamento ICS Google Agenda + Feed ICS de saída, Precificação, Fluxo de Caixa, Suíte Toxina (Frascos, Geladeira, Anamnese, Mapas, Procedimentos), Combos + Workers AI, Links Confiáveis, Tickets de Suporte, Formulários Públicos & Painel de Leads.
3. **Frontend Unificado (`src/`):**
   - Shell responsivo Mobile-First + Desktop Sidebar (5 pilares) sem SEO público e sem botão flutuante de WhatsApp (`[APP]`).
   - Todos os 16 submódulos de Toxina Botulínica.
   - Precificação, Fluxo de Caixa, Agenda + Google Mirror + Calendário Visual, Pacientes + Aniversariantes.
   - Introdução às Campanhas, 11 Campanhas do Ano (Janeiro a Dezembro), Grupo VIP 70/30, 5 Estratégias Avançadas + Rotina Comercial + Funil de Vendas, Aumento de Ticket.
   - Biblioteca Interna: 45+ scripts editáveis, Estúdio de Materiais Editáveis em Canvas (substituindo 100% dos 51 links Canva) e Roleta Interativa.
   - Links Confiáveis Shopee + Módulo de Tickets de Suporte integrado.
   - Formulário Público de Leads (`/f/:slug`) em 4 etapas + Painel de Performance (`/leads`).
4. **Qualidade & Segurança:** Testes unitários + Request Specs D1 reais (`vitest`), `tsc --noEmit`, `eslint --max-warnings=0`, modularidade `< 200` linhas por arquivo em `src/` e `functions/`, auditoria determinística completa (`--full`) e deploy verificado com HTTP 200.

## 2. Fora do Escopo (Explícito)
- Páginas públicas de marketing/blog com SEO (`sitemap.xml`, `llms.txt`, `@graph`) — proibido pelo arquétipo `[APP]`.
- Botão flutuante de WhatsApp sobrepondo a interface — proibido pelo arquétipo `[APP]`.
- Links externos para Canva — 100% substituídos por editores e geradores internos.
- Integração OAuth paga com API proprietária do Google Workspace — substituída por espelhamento simples e seguro via feed `.ics` (entrada e saída) + atalho direto de criação de evento no Google Agenda.
