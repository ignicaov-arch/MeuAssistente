export interface DilutionStep {
  step: number;
  title: string;
  description: string;
}

export interface FormulaPreset {
  id: string;
  name: string;
  subtitle: string;
  composition: string;
  posology: string;
  indication: string;
}

export const DILUTION_PROTOCOL_STEPS: readonly DilutionStep[] = [
  {
    step: 1,
    title: 'Higienização e conferência',
    description:
      'Conferir lote, validade, integridade do lacre e armazenar em geladeira entre 2 °C e 8 °C até o preparo. Higienizar a tampa de borracha com álcool 70%.',
  },
  {
    step: 2,
    title: 'Escolha do diluente estéril',
    description:
      'Utilizar exclusivamente cloreto de sódio 0,9% estéril, sem conservantes, em temperatura ambiente ou levemente refrigerado.',
  },
  {
    step: 3,
    title: 'Alívio suave do vácuo',
    description:
      'Inserir a seringa com soro na tampa em ângulo de 45 graus, deixando o vácuo puxar lentamente o diluente pela parede do frasco.',
  },
  {
    step: 4,
    title: 'Homogeneização sem agitação',
    description:
      'Nunca chacoalhar o frasco. Realizar movimentos circulares suaves sobre a bancada para preservar a estrutura proteica da neurotoxina.',
  },
  {
    step: 5,
    title: 'Identificação imediata do frasco',
    description:
      'Registrar data, hora exata da reconstituição, volume de soro utilizado e responsável técnico no rótulo e no controle de 24 horas.',
  },
  {
    step: 6,
    title: 'Aspiração e descarte seguro',
    description:
      'Aspirar com agulha de transferência ou seringa dedicada, trocar a agulha para aplicação (30G–32G) e descartar perfurocortantes em caixa rígida.',
  },
];

export const POST_CARE_INSTRUCTIONS: readonly string[] = [
  'Permanecer em posição ereta (sem deitar ou abaixar a cabeça) nas primeiras 4 horas após a aplicação.',
  'Evitar massagear, esfregar ou pressionar as áreas tratadas por pelo menos 24 horas.',
  'Não realizar atividades físicas intensas no dia do procedimento para evitar dispersão indesejada.',
  'Evitar exposição solar intensa, sauna, banhos muito quentes e ambientes com calor excessivo nas primeiras 48 horas.',
  'Evitar consumo de bebidas alcoólicas e uso de anti-inflamatórios sem orientação nas primeiras 24 horas.',
  'Não utilizar capacetes apertados, óculos de natação ou faixas que comprimam a região tratada por 48 horas.',
  'Movimentar suavemente a musculatura da mímica facial nas primeiras horas apenas se orientado pela profissional.',
  'Retornar para reavaliação em 15 dias para conferência de simetria e eventual ajuste fino.',
];

export const FORMULA_PRESETS: readonly FormulaPreset[] = [
  {
    id: 'zinco-fitase',
    name: 'Zinco + Fitase (Pré-Toxina)',
    subtitle: 'Suplementação oral para otimização de duração',
    composition: 'Zinco Quelado 50 mg + Fitase 3.000 UI por cápsula',
    posology: 'Tomar 1 cápsula ao dia, 4 dias antes e no dia da aplicação (total 5 dias).',
    indication:
      'Indicado para pacientes com metabolismo acelerado ou histórico de menor durabilidade da toxina botulínica.',
  },
  {
    id: 'munapsys-tensine',
    name: 'Sérum Efeito Tensor (Munapsys + Tensine)',
    subtitle: 'Home care tópico potencializador pós-toxina',
    composition: 'Munapsys 3% + Tensine 5% + Ácido Hialurônico 2% em sérum oil-free qsp 30 g',
    posology: 'Aplicar 3 gotas sobre a pele limpa pela manhã e à noite antes do protetor solar.',
    indication:
      'Auxilia na manutenção do relaxamento superficial da pele e prolonga a percepção de viço e firmeza.',
  },
];
