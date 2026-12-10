export interface StrategyIntroduction {
  promoVsCampaign: readonly {
    aspect: string;
    promotion: string;
    campaign: string;
  }[];
  threeFunctions: readonly string[];
  threeSteps: readonly { step: number; title: string; detail: string }[];
  goldenTip: string;
}

export interface VipGroupGuide {
  ratioRule: string;
  explanation: string;
  threeGuides: readonly { title: string; description: string }[];
}

export interface AdvancedStrategy {
  id: string;
  title: string;
  summary: string;
  executionSteps: readonly string[];
}

export interface DailyRoutineStep {
  order: number;
  title: string;
  action: string;
}

export interface SalesFunnelStandard {
  slaMinutes: number;
  slaNote: string;
  bestWindows: readonly { window: string; usage: string }[];
  stages: readonly { stage: string; goal: string }[];
}

export const STRATEGY_INTRODUCTION: StrategyIntroduction = {
  promoVsCampaign: [
    {
      aspect: 'Foco principal',
      promotion: 'Baixar preço de forma isolada e sem contexto.',
      campaign: 'Gerar desejo, urgência e experiência com começo, meio e fim.',
    },
    {
      aspect: 'Percepção de valor',
      promotion: 'Atrai público sensível apenas a desconto.',
      campaign: 'Fortalece autoridade clínica e aumenta o ticket médio.',
    },
    {
      aspect: 'Previsibilidade',
      promotion: 'Pico pontual seguido de queda na agenda.',
      campaign: 'Constrói recorrência, lista VIP e fluxo contínuo.',
    },
  ],
  threeFunctions: [
    'Atrair novas pacientes qualificadas para o primeiro atendimento.',
    'Reativar pacientes antigas que estão no prazo de retorno.',
    'Aumentar o ticket médio com combos e protocolos complementares.',
  ],
  threeSteps: [
    { step: 1, title: 'Aquecimento', detail: 'Educar sobre a dor/desejo antes de falar de valores.' },
    { step: 2, title: 'Oferta Estruturada', detail: 'Abrir vagas limitadas com benefício claro no Grupo VIP.' },
    { step: 3, title: 'Fechamento & Repescagem', detail: 'Atender dúvidas em 5 min e fazer recontato 24h/48h/72h.' },
  ],
  goldenTip:
    'Planeje e comece a aquecer sua campanha de 7 a 15 dias antes da abertura oficial de agendamentos; nunca anuncie na véspera esperando agenda cheia.',
};

export const VIP_GROUP_GUIDE: VipGroupGuide = {
  ratioRule: 'Regra 70/30',
  explanation:
    '70% do conteúdo do Grupo VIP deve ser valor real (bastidores, dicas rápidas, cuidados, enquetes) e apenas 30% ofertas diretas com condição exclusiva.',
  threeGuides: [
    {
      title: 'Guia 1 — Boas-vindas & Regras Claras',
      description: 'Grupo silenciado para evitar ruído, frequência previsível e benefícios reais para membros.',
    },
    {
      title: 'Guia 2 — Cadência Semanal 70/30',
      description: 'Segunda: dica clínica; Quarta: bastidor/antes e depois autorizado; Sexta: oportunidade relâmpago.',
    },
    {
      title: 'Guia 3 — Abertura Antecipada de Campanhas',
      description: 'Membros VIP recebem o link/horários 24 horas antes do Instagram aberto.',
    },
  ],
};

export const ADVANCED_STRATEGIES: readonly AdvancedStrategy[] = [
  {
    id: 'calendario-anual',
    title: '1. Calendário Anual Previsível',
    summary: 'Alinhar as 11 campanhas do ano com lembretes de retorno de 4 meses.',
    executionSteps: ['Mapear datas sazonais.', 'Reservar 3 dias de pico por mês.', 'Integrar à agenda do consultório.'],
  },
  {
    id: 'urna-premiada',
    title: '2. Urna Premiada na Recepção',
    summary: 'Cada paciente atendida deposita cupom e pode indicar uma amiga para dobrar chances.',
    executionSteps: ['Posicionar urna elegante na recepção.', 'Coletar telefone com consentimento.', 'Realizar sorteio transparente no fim do mês.'],
  },
  {
    id: 'reativacao-estruturada',
    title: '3. Reativação + Recontatos 24h/48h/72h',
    summary: 'Recuperar pacientes sem retorno há 120+ dias e leads que esfriaram após orçamento.',
    executionSteps: ['Listar pacientes inativas.', 'Enviar convite acolhedor.', 'Aplicar régua 24h, 48h e 72h sem insistência agressiva.'],
  },
  {
    id: 'micro-influenciadora',
    title: '4. Parceria com Micro-Influenciadoras Locais',
    summary: 'Selecionar criadoras do mesmo bairro com audiência alinhada ao perfil da clínica.',
    executionSteps: ['Avaliar engajamento real local.', 'Combinar roteiro de experiência autêntica.', 'Rastrear agendamentos com cupom próprio.'],
  },
  {
    id: 'envelopes-premiados',
    title: '5. Dinâmica dos Envelopes Premiados',
    summary: 'Surpresa presencial que transforma o fechamento em experiência memorável.',
    executionSteps: ['Preparar 10 envelopes com mimos ou upgrades.', 'Liberar escolha após fechamento do procedimento.', 'Registrar foto para Stories com autorização.'],
  },
];

export const DAILY_COMMERCIAL_ROUTINE: readonly DailyRoutineStep[] = [
  { order: 0, title: '0. Conferência de Agenda & Caixa', action: 'Validar horários do dia, confirmações e sinais via Pix.' },
  { order: 1, title: '1. Resposta Imediata de Leads', action: 'Zerar mensagens pendentes no WhatsApp e Instagram (meta <= 5 min).' },
  { order: 2, title: '2. Confirmação em 3 Etapas', action: 'Enviar lembretes de D-2, D-1 e dia do atendimento.' },
  { order: 3, title: '3. Recontato de Orçamentos (24h/48h/72h)', action: 'Retomar conversas abertas que ainda não agendaram.' },
  { order: 4, title: '4. Nutrição de Base & Aniversariantes', action: 'Parabenizar aniversariantes do dia e movimentar o Grupo VIP.' },
  { order: 5, title: '5. Pós-Atendimento & Retorno 15d', action: 'Acompanhar pacientes recentes e agendar retornos pendentes.' },
];

export const SALES_FUNNEL_STANDARD: SalesFunnelStandard = {
  slaMinutes: 5,
  slaNote: 'Responder em até 5 minutos multiplica drasticamente a taxa de agendamento.',
  bestWindows: [
    { window: '07:00 – 08:00', usage: 'Mensagens de bom dia, confirmações e lembretes antes do expediente.' },
    { window: '11:00 – 13:00', usage: 'Janela de almoço ideal para recontatos rápidos e envio de propostas.' },
    { window: '17:00 – 20:00', usage: 'Maior taxa de resposta para fechamento de agenda e convites VIP.' },
  ],
  stages: [
    { stage: '1. Novo Lead', goal: 'Acolher com nome e pergunta aberta em até 5 minutos.' },
    { stage: '2. Diagnóstico / Interesse', goal: 'Entender queixa principal antes de enviar preço seco.' },
    { stage: '3. Proposta & Valor', goal: 'Apresentar protocolo, diferenciais e opções de pagamento.' },
    { stage: '4. Agendamento & Pix', goal: 'Oferecer 2 opções de horário e confirmar sinal via Pix.' },
    { stage: '5. Comparecimento & Pós', goal: 'Confirmar em 3 etapas, encantar na sala e fidelizar.' },
  ],
};
