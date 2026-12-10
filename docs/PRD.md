# PRD — MeuAssistente (Assistente Unificado de Estética & Harmonização)

## 1. Visão do Produto
O **MeuAssistente** unifica em uma única aplicação web progressiva (PWA `[APP]`) três pilares que antes operavam fragmentados:
1. **Suíte Clínica de Toxina Botulínica** (cálculo de diluição/risquinhos, preparo de frasco, mapa anatômico de pontos, anamnese em 11 etapas com alertas de segurança e termo LGPD, orientações pós-procedimento, fórmulas, teoria, referências científicas, controle de frasco 24h, controle de geladeira 2–8°C, intercorrências, antes e depois, alertas ANVISA e catálogo de procedimentos).
2. **Gestão Financeira, Agenda & Pacientes** (precificação estratégica com rateio de custos fixos, taxas de maquininha com gross-up e margem, fluxo de caixa mensal com meta, agenda horária espelhada com Google Calendar via feed ICS bidirecional e confirmação automática para o caixa, além de cadastro completo de pacientes e aniversariantes).
3. **Motor Comercial, Campanhas & Captação de Leads** (estratégia de Grupo VIP 70/30, 11 campanhas anuais completas de Janeiro a Dezembro, calendário visual unificado, 5 estratégias avançadas, gerador de aumento de ticket com refinamento via IA, biblioteca interna de 45+ scripts comerciais e **Estúdio de Materiais Editáveis 100% interno** sem dependência do Canva, roleta interativa, curadoria de links confiáveis Shopee com reporte de link quebrado integrado ao módulo de **Tickets de Suporte**, e **Formulário Público de Captação de Leads** polido com **Painel de Performance**).

## 2. Personas
- **Profissional de Estética / Harmonização (Titular):** Biomédica, Farmacêutica, Enfermeira, Dentista, Médica ou Fisioterapeuta que realiza aplicações de toxina botulínica e procedimentos estéticos, gerencia agenda, caixa e campanhas.
- **Estudante / Recém-formada:** Usuária em formação que utiliza os módulos de estudo, calculadora de diluição, alertas de anamnese e guia de intercorrências.
- **Lead / Paciente (Público Externo):** Responde ao formulário público de diagnóstico/captação (`/f/:slug`) com consentimento LGPD explícito.

## 3. Requisitos Funcionais por Pilar
### 3.1 Pilar Clínico — Toxina Botulínica
- **Calculadora & Diluição:** Suporte a 8 marcas (`Botox`, `Xeomin`, `Botulift`, `Botulim`, `Prosigne`, `Nabota`, `Letybo`, `Dysport`), 20 combinações de frascos (`50U`, `100U`, `200U`, `300U`, `500U`), conversão `Dysport 2.5:1` para unidades padrão, diluição `Seca` (100U/mL) e `Molhada` (50U/mL), seringas `0,3 mL`, `0,5 mL` e `1 mL` (marcação `1 em 1` e `2 em 2`), cálculo exato de risquinhos e aviso de fracionamento em múltiplas seringas.
- **Mapa de Aplicação:** Marcação em rosto ilustrado SVG ou foto da paciente, paleta de 7 doses (`1U` a `7U`), zoom/desfazer/remover, cálculo automático de unidades totais e seringas, registro de marca/lote/validade, assinatura digital em tela (paciente e profissional), exportação PDF e lembretes de retorno (15 dias e 4 meses).
- **Anamnese (11 Etapas) & Oportunidades:** Coleta estruturada, motor de 6 contraindicações absolutas (vermelhas) e 7 alertas de atenção (amarelos) com aceite obrigatório de ciência, autorização obrigatória para prontuário + opt-in independente para redes sociais, termo de consentimento LGPD, assinaturas em tela, e tela de Oportunidades cruzando queixas com procedimentos oferecidos para gerar proposta de 30 dias.
- **Frasco Aberto 24h & Geladeira 2–8°C:** Controle regressivo de 24 horas após diluição com histórico de consumo por paciente e remoção de uso; registro contínuo de temperatura atual/mínima/máxima com alerta automático fora da faixa `2°C–8°C`.
- **Orientações, Fórmulas, Intercorrências, Antes & Depois, Estudo & ANVISA:** Editor de cuidados pós-procedimento, fórmulas `Zinco + Fitase` e `Munapsys + Tensine` com gerador de receita PDF, 7 protocolos de intercorrências (incluindo emergência de botulismo/VigiMed), montagem Antes e Depois lado a lado com trava obrigatória de autorização de uso de imagem (PNG/JPG/PDF), 9 capítulos teóricos, 26 referências e alertas ANVISA 2025/2026.

### 3.2 Pilar Gestão — Precificação, Fluxo de Caixa, Agenda + Google Calendar & Pacientes
- **Precificação:** Custos fixos mensais, taxas por parcela (`1x`..`24x`), capacidade mensal e ocupação efetiva (usando atendimentos efetivos não-arredondados no rateio do custo fixo), insumos `(R$ caixa / qtd caixa) * un. usadas`, margem markup-on-cost, simulação de parcelas com gross-up `preco / (1 - taxa/100)` e biblioteca salva.
- **Fluxo de Caixa:** Navegação mensal, meta do mês com progresso, KPIs (`Entradas`, `Saídas`, `Saldo`), lançamentos categorizados, gráfico mensal limpo e exportação CSV segura.
- **Agenda Unificada & Google Calendar:** Grade mensal integrada às fases de campanhas, visão diária `07:00–21:00`, criação/edição/exclusão, confirmação de comparecimento com lançamento atômico no fluxo de caixa, modal WhatsApp (4 templates + Confirmação 3 Etapas), espelhamento de eventos do Google Agenda via URL `.ics` privada (com cache KV e validação SSRF) e feed `.ics` próprio do app para assinatura no Google Agenda.
- **Pacientes:** Cadastro completo, histórico unificado de atendimentos/anamneses/mapas e aba Aniversariantes do Mês com disparo rápido dos scripts de prospecção.

### 3.3 Pilar Crescimento — Campanhas, Estratégias, Estúdio Interno, Links, Suporte & Leads
- **Campanhas & Estratégias:** Introdução metodológica (`Promoção vs Campanha`, 3 passos, dica 7–15 dias), Grupo VIP 70/30, todas as 11 campanhas do ano (incluindo Dezembro / Natal), 5 estratégias avançadas (`Calendário`, `Urna`, `Reativação + Recontatos 24h/48h/72h`, `Influencer`, `Envelopes`), Rotina Comercial Diária (0–5) e Funil de Vendas (SLA 5 min).
- **Aumento de Ticket:** Combinações guiadas (`19` procedimentos × `7` perfis × `13` objetivos) + refinamento opcional com Workers AI.
- **Biblioteca 100% Interna (Zero Canva):** 45+ scripts personalizáveis em tempo real + Estúdio de Materiais Editáveis em Canvas (9 categorias substituindo os 51 links externos do Canva, exportando PNG/PDF) + Roleta Interativa animada.
- **Links Confiáveis & Tickets de Suporte:** Curadoria Shopee (4 categorias, 10 itens iniciais), botão "Reportar link quebrado" abrindo ticket pré-vinculado no módulo de Suporte, e resolução com atualização direta da URL.
- **Formulário Público & Painel de Performance de Leads:** Formulário polido em 4 etapas (21 perguntas) acessível via `/f/:slug`, coleta com consentimento LGPD, painel com KPIs, gráficos por formação/estado/dificuldade/oferta/temas de live, gestão de funil e exportação CSV.

## 4. Requisitos Não-Funcionais & Compliance
- **Stack:** React 19 + Vite + TypeScript strict + Tailwind CSS v4 + Cloudflare Pages Functions (Hono) + Cloudflare D1 + R2 + KV + Workers AI.
- **Segurança Zero-Trust:** Autenticação PBKDF2-SHA256 + cookie `HttpOnly` JWT `HS256`, `Zod .strict()`, SQL parametrizado com isolamento estrito por `user_id` (`404` em acesso cruzado), valores financeiros em centavos (`INTEGER`), rate limit em KV, proteção SSRF/XSS/CSV-Injection e upload R2 validado por Magic Bytes.
- **LGPD & Marco Civil:** Política de Privacidade, Termos de Uso, opt-in explícito desmarcado em formulários públicos, exportação JSON e exclusão de conta (Art. 18), logs de auditoria sem PII sensível.
