import type { CommercialScript } from './scripts-types';

export const SALES_SCRIPTS: readonly CommercialScript[] = [
  {
    id: 'agenda-01',
    category: 'Agenda',
    title: 'Agendamento Confirmado',
    context: 'Envio imediato após marcar horário na agenda',
    template:
      'Olá, [NOME]! Seu horário para [PROCEDIMENTO] ficou reservado para o dia [DATA], às [HORA]. Qualquer dúvida antes do atendimento, estou por aqui.',
  },
  {
    id: 'agenda-02',
    category: 'Agenda',
    title: 'Lembrete Rápido de Horário',
    context: 'Confirmação direta pelo modal da agenda',
    template:
      'Oi, [NOME]! Passando para confirmar seu atendimento de [PROCEDIMENTO] em [DATA] às [HORA]. Posso manter seu horário reservado?',
  },
  {
    id: 'agenda-03',
    category: 'Agenda',
    title: 'Reagendamento Acolhedor',
    context: 'Quando a paciente precisa remarcar',
    template:
      'Sem problemas, [NOME]! Vamos ajustar seu [PROCEDIMENTO]. Tenho disponibilidade em [DATA] às [HORA] ou no período da tarde. Qual fica melhor para você?',
  },
  {
    id: 'agenda-04',
    category: 'Agenda',
    title: 'Retorno de 15 Dias (Toxina)',
    context: 'Chamado para revisão após aplicação de toxina',
    template:
      'Oi, [NOME]! Já estamos chegando aos 15 dias do seu [PROCEDIMENTO]. Vamos agendar sua reavaliação em [DATA] às [HORA] para conferir o resultado?',
  },
  {
    id: 'aniv-01',
    category: 'Aniversariantes',
    title: 'Aniversariante 1-a-1 (Mês de Aniversário)',
    context: 'Prospecção individual calorosa no mês de aniversário',
    template:
      'Parabéns pelo seu mês, [NOME]! Para celebrar com você, separei um mimo especial no seu próximo [PROCEDIMENTO]. Quer ver os horários disponíveis para [DATA]?',
  },
  {
    id: 'aniv-02',
    category: 'Aniversariantes',
    title: 'Aniversariante no Grupo VIP',
    context: 'Homenagem coletiva mensal no Grupo VIP',
    template:
      'Feliz aniversário para as nossas aniversariantes do mês! Quem faz aniversário neste mês garante um cuidado especial em [PROCEDIMENTO] até [DATA]. Me chame no privado para reservar.',
  },
  {
    id: 'atend-01',
    category: 'Atendimento & Pix',
    title: 'Primeiro Atendimento & Diagnóstico',
    context: 'Resposta em até 5 minutos para novo lead',
    template:
      'Olá, [NOME]! Que alegria receber sua mensagem. Antes de te passar os detalhes de [PROCEDIMENTO], me conta o que mais você gostaria de melhorar hoje?',
  },
  {
    id: 'atend-02',
    category: 'Atendimento & Pix',
    title: 'Relacionamento Pós-Consulta',
    context: 'Acompanhamento após 24h do procedimento',
    template:
      'Oi, [NOME]! Como você está se sentindo hoje após o [PROCEDIMENTO]? Lembre-se de seguir as orientações enviadas e me avisar se precisar de qualquer suporte.',
  },
  {
    id: 'atend-03',
    category: 'Atendimento & Pix',
    title: 'Agendamento com 2 Opções de Horário',
    context: 'Condução objetiva para fechamento',
    template:
      'Perfeito, [NOME]! Para o seu [PROCEDIMENTO], tenho vaga na [DATA] às [HORA] ou no dia seguinte pela manhã. Qual dessas duas opções funciona melhor na sua rotina?',
  },
  {
    id: 'atend-04',
    category: 'Atendimento & Pix',
    title: 'Reserva com Pix Adiantado',
    context: 'Confirmação de sinal para evitar faltas',
    template:
      'Para garantir sua vaga exclusiva em [DATA] às [HORA] para [PROCEDIMENTO], trabalhamos com uma reserva antecipada de [VALOR] via Pix (abatida integralmente no dia). Posso te enviar a chave?',
  },
  {
    id: 'conf-01',
    category: 'Confirmação 3 Etapas',
    title: 'Etapa 1 — Confirmação D-2 (48h antes)',
    context: 'Antecipação de preparo e redução de no-show',
    template:
      'Oi, [NOME]! Faltam 2 dias para o seu [PROCEDIMENTO] em [DATA] às [HORA]. Tudo certo para nos vermos por aqui?',
  },
  {
    id: 'conf-02',
    category: 'Confirmação 3 Etapas',
    title: 'Etapa 2 — Confirmação D-1 (Véspera)',
    context: 'Envio na véspera com endereço e orientações',
    template:
      'Olá, [NOME]! Passando para lembrar do nosso encontro amanhã, [DATA], às [HORA], para o seu [PROCEDIMENTO]. Chegue 5 minutinhos antes para tomarmos um café.',
  },
  {
    id: 'conf-03',
    category: 'Confirmação 3 Etapas',
    title: 'Etapa 3 — Confirmação no Dia',
    context: 'Mensagem breve na manhã do atendimento',
    template:
      'Bom dia, [NOME]! Hoje é dia do seu [PROCEDIMENTO] às [HORA]. Já está tudo preparado esperando por você.',
  },
  {
    id: 'recont-24h',
    category: 'Recontatos',
    title: 'Recontato 24h (Dúvida Aberta)',
    context: 'Lead pediu valor de [PROCEDIMENTO] e não respondeu',
    template:
      'Oi, [NOME]! Passando para saber se ficou alguma dúvida sobre o [PROCEDIMENTO] no valor de [VALOR] que conversamos ontem. Posso te explicar como funciona o planejamento?',
  },
  {
    id: 'recont-48h',
    category: 'Recontatos',
    title: 'Recontato 48h (Benefício & Horários)',
    context: 'Segundo toque leve com opção de agenda',
    template:
      'Olá, [NOME]! Lembrei de você porque abriu um horário excelente em [DATA] às [HORA] para [PROCEDIMENTO]. Se quiser garantir essa semana, me avise por aqui.',
  },
  {
    id: 'recont-72h',
    category: 'Recontatos',
    title: 'Recontato 72h (Encerramento Elegante)',
    context: 'Último toque sem pressão deixando porta aberta',
    template:
      'Oi, [NOME]! Como sei que a rotina é corrida, vou deixar seu atendimento em aberto por enquanto. Quando quiser retomar o plano de [PROCEDIMENTO], é só me chamar!',
  },
  {
    id: 'recont-120d',
    category: 'Recontatos',
    title: 'Reativação de Toxina (4 Meses)',
    context: 'Paciente que aplicou toxina há 120 dias',
    template:
      'Oi, [NOME]! Já se passaram 4 meses desde o seu último [PROCEDIMENTO] e esse é o momento ideal para manter o resultado sempre natural. Quer reservar sua vaga em [DATA]?',
  },
  {
    id: 'atend-05',
    category: 'Atendimento & Pix',
    title: 'Envio de Orçamento Valorizado',
    context: 'Apresentação de valor ancorada em resultado',
    template:
      'O investimento para o seu protocolo personalizado de [PROCEDIMENTO] é de [VALOR], já incluindo avaliação anatômica, materiais certificados e retorno de acompanhamento.',
  },
];
