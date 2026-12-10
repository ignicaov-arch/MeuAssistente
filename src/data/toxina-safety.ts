export interface IntercurrenceProtocol {
  id: string;
  title: string;
  severity: 'emergencia' | 'moderada' | 'leve';
  signs: string;
  conduct: string;
}

export interface AnvisaAlert {
  id: string;
  year: string;
  title: string;
  summary: string;
  action: string;
}

export const INTERCURRENCE_PROTOCOLS: readonly IntercurrenceProtocol[] = [
  {
    id: 'botulismo-iatrogenico',
    title: 'Suspeita de Botulismo Iatrogênico / Toxicidade Sistêmica',
    severity: 'emergencia',
    signs: 'Disfagia progressiva, disartria, fraqueza muscular generalizada, dispneia ou diplopia grave.',
    conduct:
      'Encaminhar imediatamente ao pronto-socorro hospitalar, notificar no VigiMed (ANVISA) e reunir lote/validade do frasco utilizado.',
  },
  {
    id: 'ptose-palpebral',
    title: 'Ptose Palpebral',
    severity: 'moderada',
    signs: 'Queda da pálpebra superior por migração da toxina para o músculo levantador da pálpebra.',
    conduct:
      'Prescrever colírio de apraclonidina 0,5% ou oximetazolina 0,1% conforme avaliação clínica e acompanhar semanalmente até regressão.',
  },
  {
    id: 'ptose-supercilio',
    title: 'Ptose de Supercílio',
    severity: 'moderada',
    signs: 'Peso na sobrancelha e sensação de olhar fechado após relaxamento excessivo do músculo frontal.',
    conduct:
      'Avaliar pontos compensatórios em depressores laterais após 15 dias e orientar caráter temporário do quadro.',
  },
  {
    id: 'assimetria-facial',
    title: 'Assimetria de Expressão ou Efeito Mefisto',
    severity: 'leve',
    signs: 'Elevação excessiva da cauda da sobrancelha ou diferença de contração entre os lados.',
    conduct:
      'Aguardar 15 dias completos para estabilização e aplicar microdose corretiva (1U–2U) no ponto hiperativo.',
  },
  {
    id: 'hematoma-equimose',
    title: 'Hematoma ou Equimose Local',
    severity: 'leve',
    signs: 'Mancha arroxeada ou pequeno abaulamento imediato após punção vascular superficial.',
    conduct:
      'Compressão local imediata com gaze estéril por 3 minutos, bolsa fria protegida e orientação de fotoproteção rigorosa.',
  },
  {
    id: 'cefaleia-pos',
    title: 'Cefaleia Pós-Aplicação',
    severity: 'leve',
    signs: 'Dor de cabeça leve a moderada nas primeiras 24 a 72 horas após o procedimento.',
    conduct:
      'Hidratação adequada e analgésico simples habitual (evitando AAS se houver risco de sangramento).',
  },
  {
    id: 'reacao-alergica',
    title: 'Reação de Hipersensibilidade Local ou Urticária',
    severity: 'moderada',
    signs: 'Prurido intenso, eritema persistente, pápulas ou edema desproporcional fora do padrão esperado.',
    conduct:
      'Avaliar anti-histamínico/corticoide sob prescrição habilitada, monitorar sinais respiratórios e notificar farmacovigilância.',
  },
];

export const ANVISA_ALERTS: readonly AnvisaAlert[] = [
  {
    id: 'anvisa-2025-falsificados',
    year: '2025/2026',
    title: 'Alerta contra lotes falsificados e comercialização irregular',
    summary:
      'Reforço na verificação obrigatória de registro sanitário ativo, integridade do lacre, bula em português e procedência de distribuidoras autorizadas.',
    action: 'Sempre conferir o número do lote na embalagem secundária e primária antes da reconstituição.',
  },
  {
    id: 'anvisa-2025-cadeia-fria',
    year: '2025/2026',
    title: 'Rastreabilidade térmica (2 °C a 8 °C) e controle de geladeira',
    summary:
      'Fiscalizações sanitárias exigem registro diário de temperatura mínima, atual e máxima em refrigerador exclusivo para insumos.',
    action: 'Manter planilha/sistema diário atualizado e alarme para desvios fora da faixa de 2 °C a 8 °C.',
  },
  {
    id: 'anvisa-2026-vigimed',
    year: '2026',
    title: 'Notificação obrigatória de eventos adversos no VigiMed',
    summary:
      'Qualquer suspeita de evento adverso grave, ineficácia terapêutica ou desvio de qualidade deve ser notificada com lote e marca.',
    action: 'Registrar marca, lote e validade em todo prontuário e mapa de aplicação do paciente.',
  },
];
