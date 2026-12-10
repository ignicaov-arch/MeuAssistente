import type { CommercialScript } from './scripts-types';

export const CAMPAIGN_SCRIPTS_PART_B: readonly CommercialScript[] = [
  {
    id: 'camp-17',
    category: 'Campanhas',
    title: 'Outubro Rosa — Urna Premiada',
    context: 'Convite com participação na urna do mês',
    template:
      'Oi, [NOME]! Neste Outubro Rosa, cada atendimento de [PROCEDIMENTO] até [DATA] garante um cupom na nossa Urna Premiada. Vamos cuidar de você às [HORA]?',
  },
  {
    id: 'camp-18',
    category: 'Campanhas',
    title: 'Outubro Rosa — Lembrete de Sorteio',
    context: 'Última semana de outubro para preencher agenda',
    template:
      'Olá, [NOME]! O sorteio da nossa Urna do Outubro Rosa acontece em [DATA]. Ainda temos 2 horários disponíveis para [PROCEDIMENTO] nesta semana.',
  },
  {
    id: 'camp-19',
    category: 'Campanhas',
    title: 'Novembro Black Week — Lista de Espera VIP',
    context: 'Captação para o grupo antes da abertura',
    template:
      'Oi, [NOME]! Nossa Black Week VIP acontece em breve com condições únicas em [PROCEDIMENTO]. Quer entrar na lista prioritária antes que as vagas acabem?',
  },
  {
    id: 'camp-20',
    category: 'Campanhas',
    title: 'Novembro Black Week — Abertura Oficial',
    context: 'Disparo de abertura para combos anuais',
    template:
      'Chegou a hora, [NOME]! Liberamos os combos da Black Week: [PROCEDIMENTO] por [VALOR] válido para compras até [DATA]. Posso reservar o seu agora?',
  },
  {
    id: 'camp-21',
    category: 'Campanhas',
    title: 'Novembro Black Week — Últimas Horas',
    context: 'Fechamento com escassez real no último dia',
    template:
      'Oi, [NOME]! Passando para avisar que hoje, às [HORA], encerramos oficialmente as condições da Black Week para [PROCEDIMENTO] por [VALOR]. Ainda dá tempo de garantir!',
  },
  {
    id: 'camp-22',
    category: 'Campanhas',
    title: 'Dezembro Natal — Janela Ideal da Toxina',
    context: 'Alerta de prazo de 15 dias antes do Natal',
    template:
      'Oi, [NOME]! Para sua toxina estar com resultado pleno nas festas de fim de ano, o ideal é aplicar até [DATA]. Tenho vaga às [HORA] para [PROCEDIMENTO]. Vamos reservar?',
  },
  {
    id: 'camp-23',
    category: 'Campanhas',
    title: 'Dezembro Natal — Glow Express Festas',
    context: 'Protocolos rápidos na segunda quinzena de dezembro',
    template:
      'Olá, [NOME]! Quer chegar às confraternizações com a pele iluminada e sem tempo de recuperação? Nosso Glow Express com [PROCEDIMENTO] está disponível em [DATA] por [VALOR].',
  },
  {
    id: 'camp-24',
    category: 'Campanhas',
    title: 'Dezembro Natal — Gift Card de Fim de Ano',
    context: 'Venda de vale-presente natalino',
    template:
      'Oi, [NOME]! Ainda procurando um presente especial de Natal? Nossos Gift Cards de [PROCEDIMENTO] no valor de [VALOR] podem ser emitidos na hora em versão digital ou impressa.',
  },
  {
    id: 'camp-25',
    category: 'Campanhas',
    title: 'Dezembro — Mensagem de Boas Festas & Janeiro',
    context: 'Agradecimento de fim de ano e pré-agenda de janeiro',
    template:
      'Obrigada por confiar no meu trabalho ao longo deste ano, [NOME]! Desejo festas incríveis e já deixo o convite para garantirmos seu [PROCEDIMENTO] na abertura de janeiro em [DATA].',
  },
  {
    id: 'camp-26',
    category: 'Grupo VIP',
    title: 'Enquete de Interação no Grupo VIP',
    context: 'Engajamento para mapear demanda da próxima campanha',
    template:
      'Enquete rápida no Grupo VIP: qual protocolo vocês mais querem ver na condição especial de [DATA]? Respondam no privado com [PROCEDIMENTO] ou sua preferência!',
  },
  {
    id: 'camp-27',
    category: 'Campanhas',
    title: 'Roleta de Benefícios na Recepção',
    context: 'Convite presencial pós-atendimento',
    template:
      'Oi, [NOME]! Hoje quem confirmar o próximo [PROCEDIMENTO] ou indicar uma amiga gira nossa Roleta de Benefícios na recepção. Vamos aproveitar?',
  },
  {
    id: 'camp-28',
    category: 'Campanhas',
    title: 'Parceria Micro-Influenciadora Local',
    context: 'Abordagem profissional para parceria de bairro',
    template:
      'Olá, [NOME]! Admiro seu conteúdo local e gostaria de te convidar para viver uma experiência de [PROCEDIMENTO] na nossa clínica em [DATA] às [HORA]. Faz sentido conversarmos?',
  },
  {
    id: 'camp-29',
    category: 'Campanhas',
    title: 'Pesquisa de Satisfação Pós-Campanha',
    context: 'Coleta de feedback e depoimento autorizado',
    template:
      'Oi, [NOME]! Como foi sua experiência com o [PROCEDIMENTO] realizado em [DATA]? Sua opinião nos ajuda muito a melhorar cada detalhe do atendimento.',
  },
  {
    id: 'camp-30',
    category: 'Campanhas',
    title: 'Conversão de Lead do Formulário Público',
    context: 'Contato imediato após preenchimento de /f/:slug',
    template:
      'Olá, [NOME]! Recebi suas respostas do diagnóstico de interesse em [PROCEDIMENTO]. Pelo seu perfil, já tenho uma recomendação sob medida. Podemos conversar rapidinho?',
  },
  {
    id: 'camp-31',
    category: 'Campanhas',
    title: 'Resgate de Lista de Espera',
    context: 'Quando surge desistência na agenda da semana',
    template:
      'Oi, [NOME]! Acabou de surgir uma desistência para [PROCEDIMENTO] em [DATA] às [HORA] por [VALOR]. Como você estava na lista de espera, te avisei primeiro. Quer ficar com a vaga?',
  },
];
