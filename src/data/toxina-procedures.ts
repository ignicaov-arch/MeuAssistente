import type { ToxinaBrand } from '../domain/toxina-calc';

export interface BrandMetadata {
  brand: ToxinaBrand;
  laboratory: string;
  vialsLabel: string;
  storage: string;
  notes: string;
}

export interface ClinicProcedureItem {
  id: string;
  name: string;
  category:
    | 'Toxina Botulínica'
    | 'Preenchimentos'
    | 'Bioestimuladores & Fios'
    | 'Pele & Tecnologias'
    | 'Corporal & Capilar';
  defaultDurationMin: number;
  suggestedPriceRange: string;
}

export const BRANDS_METADATA: readonly BrandMetadata[] = [
  {
    brand: 'Botox',
    laboratory: 'Allergan Aesthetics / AbbVie',
    vialsLabel: '50U, 100U e 200U',
    storage: 'Geladeira 2 °C a 8 °C',
    notes: 'Padrão ouro de referência clínica; halo de difusão previsível e alta precisão.',
  },
  {
    brand: 'Xeomin',
    laboratory: 'Merz Aesthetics',
    vialsLabel: '50U e 100U',
    storage: 'Temperatura ambiente antes de diluir; 2 °C a 8 °C após',
    notes: 'Livre de proteínas complexantes (incobotulinumtoxinA); menor risco de imunogenicidade.',
  },
  {
    brand: 'Botulift',
    laboratory: 'Medytox / Bergamo',
    vialsLabel: '50U, 100U e 200U',
    storage: 'Geladeira 2 °C a 8 °C',
    notes: 'Excelente custo-benefício clínico com equivalência 1:1 em unidades padrão.',
  },
  {
    brand: 'Botulim',
    laboratory: 'Hugel / Blau Farmacêutica',
    vialsLabel: '50U, 100U e 200U',
    storage: 'Geladeira 2 °C a 8 °C',
    notes: 'Início de ação rápido e boa estabilidade após reconstituição cuidadosa.',
  },
  {
    brand: 'Prosigne',
    laboratory: 'Lanzhou / Cristália',
    vialsLabel: '50U e 100U',
    storage: 'Geladeira 2 °C a 8 °C',
    notes: 'Apresentação tradicional no mercado brasileiro com equivalência 1:1.',
  },
  {
    brand: 'Nabota',
    laboratory: 'Daewoong / Moksha8',
    vialsLabel: '50U, 100U e 200U',
    storage: 'Geladeira 2 °C a 8 °C',
    notes: 'Alta pureza molecular (tecnologia HI-PURE) com início de efeito ágil.',
  },
  {
    brand: 'Letybo',
    laboratory: 'Hugel / Galderma',
    vialsLabel: '50U e 100U',
    storage: 'Geladeira 2 °C a 8 °C',
    notes: 'Aprovada internacionalmente com perfil de difusão uniforme e previsível.',
  },
  {
    brand: 'Dysport',
    laboratory: 'Ipsen / Galderma',
    vialsLabel: '300U e 500U',
    storage: 'Geladeira 2 °C a 8 °C',
    notes: 'Conversão 2,5:1 para unidades padrão (300U = 120U padrão; 500U = 200U padrão); maior halo.',
  },
];

export const CLINIC_PROCEDURES_CATALOG: readonly ClinicProcedureItem[] = [
  { id: 'proc-01', name: 'Toxina Botulínica Full Face', category: 'Toxina Botulínica', defaultDurationMin: 45, suggestedPriceRange: 'R$ 1.100 – R$ 1.800' },
  { id: 'proc-02', name: 'Toxina Botulínica Terço Superior', category: 'Toxina Botulínica', defaultDurationMin: 30, suggestedPriceRange: 'R$ 850 – R$ 1.350' },
  { id: 'proc-03', name: 'Toxina para Sorriso Gengival', category: 'Toxina Botulínica', defaultDurationMin: 20, suggestedPriceRange: 'R$ 450 – R$ 700' },
  { id: 'proc-04', name: 'Toxina para Bruxismo / Masseter', category: 'Toxina Botulínica', defaultDurationMin: 30, suggestedPriceRange: 'R$ 1.200 – R$ 1.900' },
  { id: 'proc-05', name: 'Toxina para Hiperidrose Axilar', category: 'Toxina Botulínica', defaultDurationMin: 45, suggestedPriceRange: 'R$ 1.800 – R$ 2.600' },
  { id: 'proc-06', name: 'Nefertiti Lift (Pescoço e Contorno)', category: 'Toxina Botulínica', defaultDurationMin: 40, suggestedPriceRange: 'R$ 1.300 – R$ 2.000' },
  { id: 'proc-07', name: 'Preenchimento Labial', category: 'Preenchimentos', defaultDurationMin: 50, suggestedPriceRange: 'R$ 1.200 – R$ 1.900' },
  { id: 'proc-08', name: 'Preenchimento de Olheiras', category: 'Preenchimentos', defaultDurationMin: 45, suggestedPriceRange: 'R$ 1.300 – R$ 2.000' },
  { id: 'proc-09', name: 'Preenchimento Malar / Zigomático', category: 'Preenchimentos', defaultDurationMin: 45, suggestedPriceRange: 'R$ 1.400 – R$ 2.200' },
  { id: 'proc-10', name: 'Preenchimento de Mento e Mandíbula', category: 'Preenchimentos', defaultDurationMin: 60, suggestedPriceRange: 'R$ 1.800 – R$ 3.200' },
  { id: 'proc-11', name: 'Rinomodelação com Ácido Hialurônico', category: 'Preenchimentos', defaultDurationMin: 45, suggestedPriceRange: 'R$ 1.500 – R$ 2.400' },
  { id: 'proc-12', name: 'Bioestimulador de Colágeno Facial', category: 'Bioestimuladores & Fios', defaultDurationMin: 50, suggestedPriceRange: 'R$ 1.800 – R$ 2.800' },
  { id: 'proc-13', name: 'Bioestimulador de Pescoço / Colo', category: 'Bioestimuladores & Fios', defaultDurationMin: 50, suggestedPriceRange: 'R$ 1.700 – R$ 2.600' },
  { id: 'proc-14', name: 'Fios de PDO Lisos (Estímulo)', category: 'Bioestimuladores & Fios', defaultDurationMin: 45, suggestedPriceRange: 'R$ 900 – R$ 1.600' },
  { id: 'proc-15', name: 'Fios de PDO Espiculados (Tração)', category: 'Bioestimuladores & Fios', defaultDurationMin: 60, suggestedPriceRange: 'R$ 2.200 – R$ 3.800' },
  { id: 'proc-16', name: 'Skinbooster Hidratação Profunda', category: 'Pele & Tecnologias', defaultDurationMin: 40, suggestedPriceRange: 'R$ 850 – R$ 1.400' },
  { id: 'proc-17', name: 'Microagulhamento com Drug Delivery', category: 'Pele & Tecnologias', defaultDurationMin: 50, suggestedPriceRange: 'R$ 450 – R$ 800' },
  { id: 'proc-18', name: 'Peeling Químico Renovador', category: 'Pele & Tecnologias', defaultDurationMin: 35, suggestedPriceRange: 'R$ 320 – R$ 650' },
  { id: 'proc-19', name: 'Limpeza de Pele Profunda', category: 'Pele & Tecnologias', defaultDurationMin: 60, suggestedPriceRange: 'R$ 220 – R$ 380' },
  { id: 'proc-20', name: 'Lavieen / Laser Fracionado', category: 'Pele & Tecnologias', defaultDurationMin: 40, suggestedPriceRange: 'R$ 750 – R$ 1.300' },
  { id: 'proc-21', name: 'Ultraformer / HIFU Facial', category: 'Pele & Tecnologias', defaultDurationMin: 60, suggestedPriceRange: 'R$ 1.900 – R$ 3.500' },
  { id: 'proc-22', name: 'Hidragloss Labial', category: 'Pele & Tecnologias', defaultDurationMin: 35, suggestedPriceRange: 'R$ 280 – R$ 480' },
  { id: 'proc-23', name: 'Lipo de Papada Enzimática', category: 'Corporal & Capilar', defaultDurationMin: 35, suggestedPriceRange: 'R$ 450 – R$ 850' },
  { id: 'proc-24', name: 'Intradermoterapia Capilar', category: 'Corporal & Capilar', defaultDurationMin: 35, suggestedPriceRange: 'R$ 380 – R$ 650' },
  { id: 'proc-25', name: 'Bioestimulador Corporal (Glúteos/Abdômen)', category: 'Corporal & Capilar', defaultDurationMin: 60, suggestedPriceRange: 'R$ 2.400 – R$ 4.200' },
  { id: 'proc-26', name: 'Intradermoterapia Corporal Localizada', category: 'Corporal & Capilar', defaultDurationMin: 40, suggestedPriceRange: 'R$ 350 – R$ 600' },
];
