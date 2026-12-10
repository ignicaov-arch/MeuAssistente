import type { CommercialScript } from './scripts-types';

export const CAMPAIGN_SCRIPTS_PART_A: readonly CommercialScript[] = [
  {
    id: 'camp-01',
    category: 'Grupo VIP',
    title: 'Boas-vindas ao Grupo VIP (70/30)',
    context: 'Primeira mensagem ao entrar no grupo exclusivo',
    template:
      'Bem-vinda ao nosso Grupo VIP, [NOME]! Aqui compartilhamos dicas de cuidados com a pele, bastidores e abrimos vagas antecipadas de [PROCEDIMENTO] com condições exclusivas.',
  },
  {
    id: 'camp-02',
    category: 'Grupo VIP',
    title: 'Conteúdo de Valor Semanal (70%)',
    context: 'Postagem educativa sem oferta direta',
    template:
      'Dica rápida da semana: você sabia que manter a hidratação diária prolonga o viço do [PROCEDIMENTO]? Se quiser saber qual ativo combina com sua pele, me mande sua dúvida no privado.',
  },
  {
    id: 'camp-03',
    category: 'Grupo VIP',
    title: 'Abertura Antecipada VIP (24h antes)',
    context: 'Liberação exclusiva antes do Instagram',
    template:
      'Atenção, Grupo VIP! Liberamos com 24h de antecedência as vagas de [DATA] para [PROCEDIMENTO] por [VALOR] com mimo exclusivo. Responda "EU QUERO" no privado para reservar.',
  },
  {
    id: 'camp-04',
    category: 'Campanhas',
    title: 'Janeiro Verão — Retomada Pós-Festas',
    context: 'Aquecimento da primeira quinzena de janeiro',
    template:
      'Oi, [NOME]! Depois do sol e das festas, sua pele pede recuperação. Nesta semana abrimos o protocolo [PROCEDIMENTO] por [VALOR] até [DATA]. Vamos agendar?',
  },
  {
    id: 'camp-05',
    category: 'Campanhas',
    title: 'Janeiro Verão — Últimas Vagas',
    context: 'Fechamento da campanha de janeiro',
    template:
      'Olá, [NOME]! Restam apenas 3 horários para o protocolo de verão em [PROCEDIMENTO] até [DATA] às [HORA]. Quer que eu separe um para você?',
  },
  {
    id: 'camp-06',
    category: 'Campanhas',
    title: 'Março Mulher — Convite Autoestima',
    context: 'Abertura do Mês da Mulher',
    template:
      'Feliz Mês da Mulher, [NOME]! Preparamos uma semana especial de autocuidado com condições exclusivas em [PROCEDIMENTO] a partir de [VALOR]. Posso te enviar os horários de [DATA]?',
  },
  {
    id: 'camp-07',
    category: 'Campanhas',
    title: 'Março Mulher — Indique uma Amiga',
    context: 'Ação de indicação dupla no mês da mulher',
    template:
      'Oi, [NOME]! No Mês da Mulher, você e uma amiga ganham um cuidado extra ao agendar [PROCEDIMENTO] juntas até [DATA]. Quem você gostaria de trazer com você?',
  },
  {
    id: 'camp-08',
    category: 'Campanhas',
    title: 'Abril Páscoa — Envelopes Premiados',
    context: 'Convite para dinâmica presencial na clínica',
    template:
      'Oi, [NOME]! Nesta semana de Páscoa, quem realizar [PROCEDIMENTO] até [DATA] escolhe um envelope premiado na recepção com mimos exclusivos. Quer reservar seu horário às [HORA]?',
  },
  {
    id: 'camp-09',
    category: 'Campanhas',
    title: 'Abril Páscoa — Pós-Feriado',
    context: 'Reaproveitamento de contatos após a Páscoa',
    template:
      'Olá, [NOME]! Passando para avisar que estendemos os últimos envelopes premiados até [DATA] para [PROCEDIMENTO] no valor de [VALOR]. Vamos garantir sua vaga?',
  },
  {
    id: 'camp-10',
    category: 'Campanhas',
    title: 'Maio Dia das Mães — Gift Voucher',
    context: 'Oferta de cartão-presente elegante',
    template:
      'Oi, [NOME]! Quer surpreender neste Dia das Mães com um presente inesquecível? Temos Gift Vouchers de [PROCEDIMENTO] por [VALOR] prontos para entrega até [DATA].',
  },
  {
    id: 'camp-11',
    category: 'Campanhas',
    title: 'Maio Dia das Mães — Dupla Mãe & Filha',
    context: 'Atendimento em dupla na semana das mães',
    template:
      'Olá, [NOME]! Que tal viver um momento especial de cuidado ao lado da sua mãe (ou filha)? Temos horários em dupla em [DATA] às [HORA] para [PROCEDIMENTO].',
  },
  {
    id: 'camp-12',
    category: 'Campanhas',
    title: 'Junho Namorados — Preparo Express',
    context: 'Procedimentos rápidos sem downtime antes do dia 12',
    template:
      'Oi, [NOME]! Ainda dá tempo de preparar a pele e os lábios para o Dia dos Namorados com [PROCEDIMENTO] sem marcas. Tenho horário em [DATA] às [HORA]. Vamos agendar?',
  },
  {
    id: 'camp-13',
    category: 'Campanhas',
    title: 'Junho Cartão no Carro — Boas-vindas QR',
    context: 'Resposta rápida para quem escaneou o cartão A6',
    template:
      'Que bom ter você por aqui, [NOME]! Vi que você recebeu nosso Cartão Mimo. Seu benefício especial para [PROCEDIMENTO] é válido até [DATA]. Qual período você prefere: manhã ou tarde?',
  },
  {
    id: 'camp-14',
    category: 'Campanhas',
    title: 'Junho Arraiá — Cartela de Bingo',
    context: 'Convite temático junino',
    template:
      'Oi, [NOME]! Nossa clínica entrou no clima do Arraiá da Beleza! Agendando [PROCEDIMENTO] até [DATA] você participa do nosso Bingo de Prêmios na recepção.',
  },
  {
    id: 'camp-15',
    category: 'Campanhas',
    title: 'Setembro Cliente — Clube do Botox',
    context: 'Lançamento do cartão fidelidade para recorrentes',
    template:
      'Olá, [NOME]! Na Semana do Cliente você já entra automaticamente no Clube do Botox ao agendar seu [PROCEDIMENTO] em [DATA] por [VALOR]. Posso confirmar seu horário às [HORA]?',
  },
  {
    id: 'camp-16',
    category: 'Campanhas',
    title: 'Setembro Cliente — Lista Antecipada',
    context: 'Convite para clientes antigas da base',
    template:
      'Oi, [NOME]! Como você já é paciente especial da clínica, liberei a agenda da Semana do Cliente antes para você. Quer escolher seu horário de [PROCEDIMENTO] em [DATA]?',
  },
];
