import type { CommercialScript } from '../../data/scripts-types';

export type StrategyTabSlug =
  | 'calendario-estrategico'
  | 'urna'
  | 'reativacao'
  | 'micro-influencers'
  | 'envelopes-surpresa'
  | 'rotina-funil';

export interface StrategyTabMeta {
  slug: StrategyTabSlug;
  label: string;
  shortDesc: string;
}

export const STRATEGY_TABS: readonly StrategyTabMeta[] = [
  { slug: 'calendario-estrategico', label: 'Calendário Estratégico', shortDesc: '11 campanhas e dica de ouro' },
  { slug: 'urna', label: 'Estratégia da Urna', shortDesc: '7 passos, 4 scripts e cupom' },
  { slug: 'reativacao', label: 'Reativação & Recontatos', shortDesc: '5 passos e régua 24h/48h/72h' },
  { slug: 'micro-influencers', label: 'Micro-Influencers', shortDesc: '6 passos e abordagem local' },
  { slug: 'envelopes-surpresa', label: 'Envelopes Surpresa', shortDesc: '6 passos e experiência presencial' },
  { slug: 'rotina-funil', label: 'Rotina Diária & Funil', shortDesc: 'Prioridade 0–5 e SLA 5 min' },
];

export const URNA_STEPS: readonly string[] = [
  'Posicionar urna elegante e lacrada na recepção em local de alta visibilidade.',
  'Imprimir cupons padronizados no Estúdio Interno com campos de nome, WhatsApp e indicação.',
  'Convidar toda paciente atendida no mês a depositar seu cupom após o procedimento.',
  'Oferecer cupom extra quando a paciente indicar o contato de uma amiga com consentimento.',
  'Organizar os cupons semanalmente e registrar novos contatos na lista de relacionamento.',
  'Realizar o sorteio transparente ao vivo ou em Stories na data combinada do mês.',
  'Contatar a ganhadora e enviar condição especial de consolo para todas as participantes.',
];

export const URNA_EXTRA_SCRIPTS: readonly CommercialScript[] = [
  {
    id: 'urna-indicacao',
    category: 'Campanhas',
    title: 'Convite de Cupom Extra por Indicação',
    context: 'Abordagem presencial ou pós-atendimento na recepção',
    template:
      'Oi, [NOME]! Como você participou da nossa Urna Premiada hoje, se quiser indicar uma amiga que também ama cuidar da pele, você ganha um cupom extra para dobrar suas chances no sorteio de [DATA].',
  },
  {
    id: 'urna-consolo',
    category: 'Campanhas',
    title: 'Pós-Sorteio — MIMO para Participantes',
    context: 'Conversão de quem depositou cupom e não foi sorteada',
    template:
      'Olá, [NOME]! Obrigada por participar da nossa Urna Premiada neste mês. Mesmo não levando o prêmio principal, liberei um mimo especial para você realizar [PROCEDIMENTO] até [DATA]. Quer ver os horários?',
  },
];

export const REATIVACAO_STEPS: readonly string[] = [
  'Filtrar pacientes sem retorno há mais de 120 dias e orçamentos abertos da semana.',
  'Classificar por procedimento anterior (toxina, bioestimulador, skinbooster ou pele).',
  'Iniciar abordagem acolhedora sem mencionar desconto logo na primeira frase.',
  'Aplicar a régua de recontato em 24h, 48h e 72h para orçamentos sem resposta.',
  'Registrar o status no funil e encerrar com elegância caso a paciente não possa agora.',
];

export const MICRO_INFLUENCERS_STEPS: readonly string[] = [
  'Mapear de 5 a 10 criadoras do mesmo bairro com audiência alinhada ao perfil da clínica.',
  'Avaliar comentários reais e proximidade geográfica antes de olhar número de seguidores.',
  'Enviar convite personalizado propondo experiência autêntica de procedimento.',
  'Alinhar roteiro leve em 3 momentos: chegada, bastidor clínico e percepção após resultado.',
  'Criar cupom rastreável com o nome da influenciadora para medir agendamentos gerados.',
  'Reaproveitar o conteúdo autorizado nos destaques e no Grupo VIP da clínica.',
];

export const ENVELOPES_STEPS: readonly string[] = [
  'Preparar 10 envelopes lacrados com mimos reais (upgrade de máscara, LED, vale-retorno ou home care).',
  'Garantir que todos os envelopes tenham prêmio para evitar frustração na experiência.',
  'Apresentar os envelopes na recepção somente após a confirmação ou fechamento do atendimento.',
  'Convidar a paciente para escolher um envelope e registrar a reação com autorização.',
  'Aplicar o benefício no mesmo dia ou vincular a validade para o retorno em até 30 dias.',
  'Divulgar os bastidores nos Stories e no Grupo VIP para gerar desejo nas próximas vagas.',
];
