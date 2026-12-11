export interface LandingChapter {
  num: string;
  tag: string;
  title: string;
  summary: string;
  highlights: string[];
  to: string;
  cta: string;
}

export interface LandingProblem {
  num: string;
  tag: string;
  title: string;
  detail: string;
}

export interface ComparisonRow {
  area: string;
  before: string;
  after: string;
}

export interface ProofStat {
  value: string;
  label: string;
}

export interface LandingFaq {
  q: string;
  a: string;
}

export const FOUNDER_PROFILE = {
  handle: 'UNIK · MARCA & POSICIONAMENTO',
  name: 'Unik',
  experience: 'Identidade, Método Clínico & Gestão Estética',
  location: 'Plataforma Digital · Brasil',
  quote: 'Posicionamento forte começa na organização invisível que sustenta cada atendimento.',
  ethics: 'Clareza clínica na execução, margem protegida no caixa e constância na experiência da paciente.',
  storyLead:
    'A Unik reuniu em um único ambiente o que realmente sustenta uma clínica estética posicionada: precisão técnica, margem saudável e presença comercial consistente.',
  storyBody:
    'Em vez de alternar entre planilhas soltas, aplicativos desconexos e peças espalhadas em links externos, a Unik concentra aplicação de toxina com foto, precificação real, agenda espelhada, campanhas anuais, estúdio interno editável e captação de leads com LGPD em uma rotina limpa que você abre e usa todos os dias.',
};

export const LANDING_PROBLEMS: LandingProblem[] = [
  {
    num: '01',
    tag: 'Aplicação & Segurança',
    title: 'Anotação solta de unidades, diluição e pontos no papel',
    detail: 'Sem mapa visual com a foto do paciente e controle de frasco aberto, sobra risco de desperdício e retrabalho no retorno.',
  },
  {
    num: '02',
    tag: 'Margem & Caixa',
    title: 'Preço copiado do mercado sem calcular ocupação e taxas',
    detail: 'Quando custos fixos, tempo de sala e taxa de maquininha não entram na conta, a agenda enche mas o lucro encolhe.',
  },
  {
    num: '03',
    tag: 'Comercial & Leads',
    title: 'Campanhas de última hora e leads perdidos no WhatsApp',
    detail: 'Sem calendário anual, roteiros prontos dentro do sistema e funil de diagnóstico, cada mês vira improviso.',
  },
];

export const PROOF_STATS: ProofStat[] = [
  { value: '18', label: 'Módulos clínicos e de gestão integrados' },
  { value: '6', label: 'Protocolos anatômicos com régua 1 mL' },
  { value: '12', label: 'Campanhas mensais no calendário anual' },
  { value: '100%', label: 'Scripts e estúdio internos sem Canva' },
];

export const BEFORE_AFTER_ROWS: ComparisonRow[] = [
  {
    area: 'Toxina & Mapa Facial',
    before: 'Anotação manual sem referência visual',
    after: 'Upload de foto, 6 protocolos, régua 1 mL e PDF/PNG',
  },
  {
    area: 'Precificação Clínica',
    before: 'Valor no achismo sem taxa nem hora clínica',
    after: 'Custo fixo, ocupação real, maquininha e margem líquida',
  },
  {
    area: 'Agenda & Pacientes',
    before: 'Horários soltos e retorno esquecido',
    after: 'Espelhamento Google Calendar e histórico clínico',
  },
  {
    area: 'Campanhas & Estúdio',
    before: 'Links quebrados e peças externas no Canva',
    after: 'Calendário anual, Grupo VIP e estúdio editável interno',
  },
  {
    area: 'Captação & Suporte',
    before: 'Formulário genérico sem métrica nem SLA',
    after: 'Diagnóstico LGPD com painel de leads e suporte interno',
  },
];

export const LANDING_CHAPTERS: LandingChapter[] = [
  {
    num: '01',
    tag: 'Suíte Clínica',
    title: 'Toxina & Mapa Facial com Foto',
    summary:
      'Suba a foto clínica da paciente, marque os pontos de aplicação por cor em 6 protocolos anatômicos, calcule a régua de seringa de 1 mL em segundos e controle frasco aberto com rastreabilidade.',
    highlights: [
      'Calculadora de diluição e equivalência clínica entre marcas',
      'Mapa interativo com foto da paciente e exportação PNG/PDF',
      'Protocolo de anamnese, alertas de intercorrência e estudo guiado',
    ],
    to: '/app/toxina/mapa',
    cta: 'Abrir Mapa de Toxina',
  },
  {
    num: '02',
    tag: 'Gestão & Margem',
    title: 'Precificação, Fluxo de Caixa & Agenda',
    summary:
      'Calcule o valor real da sua hora clínica com custos fixos, taxas de maquininha e ocupação de agenda, acompanhe entradas e saídas e espelhe seus atendimentos com o Google Calendar.',
    highlights: [
      'Precificação com margem líquida real por procedimento',
      'Fluxo de caixa mensal com metas e histórico categorizado',
      'Agenda visual conectada ao Google Calendar e prontuário de pacientes',
    ],
    to: '/app/precificacao',
    cta: 'Abrir Gestão Clínica',
  },
  {
    num: '03',
    tag: 'Crescimento & Estúdio Interno',
    title: 'Campanhas, Grupo VIP & Biblioteca Própria',
    summary:
      'Planejamento anual de campanhas de 7 a 15 dias, estratégias de aumento de ticket, Grupo VIP e um estúdio interno para editar scripts e peças sem depender de links externos do Canva.',
    highlights: [
      'Calendário anual com 12 campanhas de alta percepção de valor',
      'Estratégias avançadas: Urna Premiada, Reativação 24h/48h/72h e VIP',
      'Biblioteca de scripts e estúdio interno editável dentro do app',
    ],
    to: '/app/campanhas',
    cta: 'Abrir Campanhas & Estúdio',
  },
  {
    num: '04',
    tag: 'Captação & Operação',
    title: 'Formulário de Leads, Curadoria & Suporte',
    summary:
      'Receba diagnósticos com consentimento LGPD em um formulário polido com painel de performance, acesse fornecedores confiáveis e abra tickets de suporte direto no sistema.',
    highlights: [
      'Formulário público polido com análise de conversão em tempo real',
      'Curadoria de insumos confiáveis com atualização por ticket',
      'Central de suporte integrada para manter toda a clínica operando',
    ],
    to: '/app/leads',
    cta: 'Abrir Leads & Operação',
  },
];

export const LANDING_FAQS: LandingFaq[] = [
  {
    q: 'O que a plataforma Unik resolve na rotina clínica?',
    a: 'Unifica cálculo e mapa facial de toxina com foto, precificação, fluxo de caixa, agenda integrada ao Google Calendar, campanhas e captação de leads em um único sistema.',
  },
  {
    q: 'Como funciona o mapa facial com foto do paciente?',
    a: 'Você sobe a foto clínica da paciente, escolhe entre 6 protocolos anatômicos, marca os pontos por cor e acompanha a régua de seringa de 1 mL com exportação em PNG ou PDF.',
  },
  {
    q: 'A precificação considera taxas e ocupação de agenda?',
    a: 'Sim. O módulo cruza custos fixos mensais, horas trabalhadas, taxa real da maquininha por parcela e margem líquida desejada antes de sugerir o valor final.',
  },
  {
    q: 'Os materiais de campanha dependem de links externos?',
    a: 'Não. Scripts, calendário anual, estratégias de Grupo VIP e peças editáveis ficam hospedados internamente na biblioteca e estúdio do próprio sistema.',
  },
  {
    q: 'Como funciona o acesso atual para conferência?',
    a: 'Durante a fase de revisão, o acesso em /app está liberado diretamente sem tela de login, permitindo testar todos os módulos imediatamente.',
  },
  {
    q: 'Os dados de pacientes e leads respeitam a LGPD?',
    a: 'Sim. O formulário público de diagnóstico coleta consentimento granular e os registros seguem isolamento por usuário e políticas de privacidade e DPO.',
  },
];
