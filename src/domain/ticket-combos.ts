export interface TicketComboResult {
  complementary: string[];
  premiumComboName: string;
  premiumComboDesc: string;
  homeCareKit: string[];
  pitchScript: string;
}

export const TICKET_PROCEDURES = [
  'Toxina Botulínica',
  'Preenchimento Labial',
  'Preenchimento de Olheiras',
  'Preenchimento Malar / Zigomático',
  'Preenchimento de Mento / Mandíbula',
  'Bioestimulador de Colágeno',
  'Skinbooster',
  'Fios de PDO',
  'Peeling Químico',
  'Microagulhamento',
  'Limpeza de Pele Profunda',
  'Lipo de Papada Enzimática',
  'Intradermoterapia Capilar',
  'Lavieen / Laser Fracionado',
  'Ultraformer / HIFU',
  'Rinomodelação',
  'Hidragloss',
  'Jato de Plasma',
  'Drenagem / Pós-Operatório Facial',
] as const;

export const PATIENT_PROFILES = [
  'Primeira vez na estética',
  'Paciente recorrente de toxina',
  'Foco em prevenção (25–35 anos)',
  'Rejuvenescimento global (35–50 anos)',
  'Pele madura (50+ anos)',
  'Noiva / Evento próximo',
  'Público masculino',
] as const;

export const TICKET_GOALS = [
  'Suavizar rugas dinâmicas',
  'Ganhar firmeza e colágeno',
  'Hidratação profunda e viço',
  'Contorno facial definido',
  'Volume e simetria labial',
  'Descansar o olhar',
  'Reduzir manchas e melasma',
  'Melhorar poros e cicatrizes',
  'Definir papada e pescoço',
  'Rejuvenescimento natural sem exageros',
  'Preparação express para evento',
  'Fortalecimento capilar',
  'Manutenção trimestral inteligente',
] as const;

const COMPLEMENT_MAP: Record<string, string[]> = {
  'Toxina Botulínica': ['Skinbooster', 'Peeling Químico', 'Bioestimulador de Colágeno'],
  'Preenchimento Labial': ['Hidragloss', 'Toxina Botulínica (terço inferior)', 'Skinbooster'],
  'Preenchimento de Olheiras': ['Toxina Botulínica', 'Skinbooster periocular', 'Peeling suave'],
  'Preenchimento Malar / Zigomático': ['Bioestimulador de Colágeno', 'Toxina Botulínica'],
  'Preenchimento de Mento / Mandíbula': ['Lipo de Papada Enzimática', 'Ultraformer / HIFU'],
  'Bioestimulador de Colágeno': ['Toxina Botulínica', 'Skinbooster', 'Ultraformer / HIFU'],
  Skinbooster: ['Toxina Botulínica', 'Peeling Químico', 'Limpeza de Pele Profunda'],
  'Fios de PDO': ['Bioestimulador de Colágeno', 'Toxina Botulínica'],
  'Peeling Químico': ['Limpeza de Pele Profunda', 'Microagulhamento', 'Skinbooster'],
  Microagulhamento: ['Peeling Químico', 'Skinbooster', 'Lavieen / Laser Fracionado'],
  'Limpeza de Pele Profunda': ['Peeling Químico', 'Hidragloss', 'Skinbooster'],
  'Lipo de Papada Enzimática': ['Ultraformer / HIFU', 'Preenchimento de Mento / Mandíbula'],
  'Intradermoterapia Capilar': ['Microagulhamento Capilar', 'Suplementação Nutricional'],
  'Lavieen / Laser Fracionado': ['Skinbooster', 'Peeling Químico'],
  'Ultraformer / HIFU': ['Bioestimulador de Colágeno', 'Toxina Botulínica'],
  Rinomodelação: ['Preenchimento Labial', 'Preenchimento de Mento / Mandíbula'],
  Hidragloss: ['Limpeza de Pele Profunda', 'Peeling de Diamante'],
  'Jato de Plasma': ['Skinbooster', 'Peeling Regenerador'],
  'Drenagem / Pós-Operatório Facial': ['LEDterapia Regeneradora', 'Hidratação Calmante'],
};

const HOME_CARE_BY_GOAL: Record<string, string[]> = {
  'Suavizar rugas dinâmicas': ['Sérum com peptídeos biomiméticos', 'Protetor solar FPS 50+'],
  'Ganhar firmeza e colágeno': ['Creme firmador com retinol ou bakuchiol', 'Vitamina C 15%'],
  'Hidratação profunda e viço': ['Sérum de ácido hialurônico multimolecular', 'Bruma calmante'],
  'Reduzir manchas e melasma': ['Despigmentante noturno suave', 'Protetor solar com cor'],
  'Preparação express para evento': ['Máscara biocelulose hidratante', 'Balm labial reparador'],
};

export function generateTicketCombo(
  mainProcedure: string,
  patientProfile: string,
  goal: string,
): TicketComboResult {
  const complementary = COMPLEMENT_MAP[mainProcedure] ?? [
    'Skinbooster',
    'Limpeza de Pele Profunda',
    'Peeling Químico',
  ];

  const homeCareKit = HOME_CARE_BY_GOAL[goal] ?? [
    'Sabonete facial suave',
    'Sérum antioxidante diurno',
    'Protetor solar FPS 50+ com proteção UVA/UVB',
  ];

  const firstComplement = complementary[0] ?? 'Skinbooster';
  const premiumComboName = `Protocolo ${mainProcedure.split(' ')[0]} + ${firstComplement.split(' ')[0]}`;
  const premiumComboDesc =
    `Associação estratégica indicada para ${patientProfile.toLowerCase()} com foco em ${goal.toLowerCase()}, ` +
    `unindo ${mainProcedure} e ${firstComplement} para potencializar resultado e durabilidade.`;

  const pitchScript =
    `Para potencializar o seu resultado em ${mainProcedure} e alcançar seu objetivo de ${goal.toLowerCase()}, ` +
    `podemos associar ${firstComplement} no mesmo planejamento. Assim você trata a causa e a qualidade da pele ` +
    `ao mesmo tempo, com condições especiais no combo e manutenção com kit home care.`;

  return {
    complementary,
    premiumComboName,
    premiumComboDesc,
    homeCareKit,
    pitchScript,
  };
}
