export interface LandingChapter {
  num: string;
  tag: string;
  title: string;
  summary: string;
  to: string;
  cta: string;
  highlights: readonly string[];
}

export const FOUNDER_PROFILE = {
  name: 'Dra. Clara Ribeiro',
  handle: '@draclaraemiliaribeiro',
  location: 'Belo Horizonte · MG',
  experience: '15 anos em Harmonização Facial',
  quote: 'Você não precisa de um rosto novo. Precisa olhar no espelho e gostar do que vê.',
  ethics: 'Nem tudo o que é possível fazer em um rosto deveria ser feito.',
  storyLead:
    'Este aplicativo não nasceu em uma sala de tecnologia. Ele foi desenvolvido sob medida para a bancada clínica da Dra. Clara Ribeiro, depois de anos testando planilhas soltas, fichas de papel e sistemas pesados.',
  storyBody:
    'Depois de sofrer para separar o que realmente funciona entre um atendimento e outro, ela enxugou tudo ao essencial: apenas as ferramentas que sustentam sua rotina diária de aplicação, precificação, agenda e campanhas. Hoje, você entra direto no que já foi validado em consultório, sem complexidade.',
} as const;

export const LANDING_CHAPTERS: readonly LandingChapter[] = [
  {
    num: '01',
    tag: 'Suíte Clínica · 18 fluxos',
    title: 'Toxina Botulínica da diluição ao PDF assinado',
    summary:
      'Calculadora com 8 marcas e conversão Dysport 2,5:1, preparo seco/molhado, controle de frasco aberto 24h, geladeira 2°C a 8°C, anamnese em 11 etapas e Mapa Facial com foto real do paciente.',
    to: '/app/toxina/mapa',
    cta: 'Abrir Mapa Facial',
    highlights: [
      'Suba a foto do paciente, aplique protocolos ou ajuste pontos arrastáveis',
      'Régua visual de seringa 1 mL (2 em 2 ou 1 em 1) com cálculo em mL e risquinhos',
      'Exportação em Foto PNG e PDF clínico completo com assinaturas',
    ],
  },
  {
    num: '02',
    tag: 'Gestão & Margem',
    title: 'Agenda espelhada, Pacientes, Precificação e Caixa',
    summary:
      'Descubra seu custo real por hora e margem líquida descontando taxas da maquininha, confirme atendimentos com lançamento automático no fluxo de caixa e espelhe sua rotina com o Google Agenda.',
    to: '/app/precificacao',
    cta: 'Abrir Precificação',
    highlights: [
      'Precificação com custos fixos, insumos por unidade e simulador de parcelas',
      'Agenda integrada ao calendário visual de campanhas e feed .ics do Google',
      'Prontuário de pacientes, aniversariantes do mês e exportação CSV protegida',
    ],
  },
  {
    num: '03',
    tag: 'Crescimento & Estúdio Interno',
    title: 'Campanhas do ano, Grupo VIP 70/30 e Estúdio sem Canva',
    summary:
      'Planejamento comercial mês a mês, régua de Grupo VIP, estratégias avançadas de reativação, aumento de ticket com IA e gerador interno de artes PNG/PDF e roleta interativa sem sair do app.',
    to: '/app/campanhas',
    cta: 'Ver Campanhas',
    highlights: [
      '11 campanhas anuais com roteiro de aquecimento, oferta e pós-venda',
      'Biblioteca com 45+ scripts personalizáveis em 1 clique',
      'Estúdio interno em Canvas (vouchers, tags, cartões) substituindo links do Canva',
    ],
  },
  {
    num: '04',
    tag: 'Captação & Operação',
    title: 'Formulário LGPD de Leads, Links Shopee e Suporte',
    summary:
      'Receba diagnósticos estruturados em página pública própria com painel de funil, consulte insumos confiáveis da Shopee e acione suporte imediato se algum link sair do ar.',
    to: '/app/leads',
    cta: 'Abrir Painel de Leads',
    highlights: [
      'Formulário público polido em 4 etapas com consentimento LGPD explícito',
      'Painel de funil com taxa de conversão e envio direto para WhatsApp',
      'Curadoria de links confiáveis com abertura de ticket em 1 clique',
    ],
  },
] as const;
