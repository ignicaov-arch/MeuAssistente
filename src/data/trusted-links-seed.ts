export type TrustedLinkCategory =
  | 'Insumos Clínicos'
  | 'Mimos & Embalagens'
  | 'Organização & Biossegurança'
  | 'Gravação & Conteúdo';

export interface TrustedLinkSeed {
  id: string;
  category: TrustedLinkCategory;
  title: string;
  description: string;
  url: string;
}

export const TRUSTED_LINKS_SEED: readonly TrustedLinkSeed[] = [
  {
    id: 'link-01',
    category: 'Insumos Clínicos',
    title: 'Seringas Insulina 0,3 mL / 0,5 mL com Agulha Fina',
    description: 'Pacote estéril para aplicação precisa de toxina com menor desconforto.',
    url: 'https://shopee.com.br/search?keyword=seringa+insulina+0.3ml+agulha',
  },
  {
    id: 'link-02',
    category: 'Insumos Clínicos',
    title: 'Termômetro Digital Máxima e Mínima para Geladeira',
    description: 'Monitoramento contínuo de temperatura entre 2 °C e 8 °C com visor externo.',
    url: 'https://shopee.com.br/search?keyword=termometro+digital+maxima+minima+geladeira',
  },
  {
    id: 'link-03',
    category: 'Insumos Clínicos',
    title: 'Lápis Dermatográfico Branco para Marcação Facial',
    description: 'Marcação anatômica precisa dos pontos de aplicação antes da assepsia final.',
    url: 'https://shopee.com.br/search?keyword=lapis+dermatografico+branco',
  },
  {
    id: 'link-04',
    category: 'Organização & Biossegurança',
    title: 'Caixa Coletora Descarpack Rígida',
    description: 'Descarte seguro de seringas e agulhas conforme normas sanitárias.',
    url: 'https://shopee.com.br/search?keyword=caixa+coletora+perfurocortante',
  },
  {
    id: 'link-05',
    category: 'Organização & Biossegurança',
    title: 'Organizador Acrílico para Bancada Clínica',
    description: 'Mantém gazes, clorexidina, álcool e luvas organizados com fácil higienização.',
    url: 'https://shopee.com.br/search?keyword=organizador+acrilico+bancada+estetica',
  },
  {
    id: 'link-06',
    category: 'Mimos & Embalagens',
    title: 'Sacolas Kraft Personalizáveis para Kit Pós-Atendimento',
    description: 'Acabamento elegante para entregar orientações, amostras e tags de mimo.',
    url: 'https://shopee.com.br/search?keyword=sacola+kraft+pequena+personalizada',
  },
  {
    id: 'link-07',
    category: 'Mimos & Embalagens',
    title: 'Envelopes Coloridos Premium para Dinâmica Premiada',
    description: 'Kit de envelopes resistentes para campanhas de Páscoa e ações presenciais.',
    url: 'https://shopee.com.br/search?keyword=envelope+colorido+grosso+convite',
  },
  {
    id: 'link-08',
    category: 'Mimos & Embalagens',
    title: 'Urna Acrílica Transparente para Recepção',
    description: 'Ideal para sorteios mensais, Outubro Rosa e coleta de indicações.',
    url: 'https://shopee.com.br/search?keyword=urna+acrilico+transparente+sorteio',
  },
  {
    id: 'link-09',
    category: 'Gravação & Conteúdo',
    title: 'Ring Light / Bastão LED Portátil para Antes e Depois',
    description: 'Iluminação neutra e uniforme para padronizar fotos clínicas.',
    url: 'https://shopee.com.br/search?keyword=bastao+led+fotografia+estetica',
  },
  {
    id: 'link-10',
    category: 'Gravação & Conteúdo',
    title: 'Tripé Articulado de Mesa e Chão para Celular',
    description: 'Estabilidade para gravação de Reels educativos e bastidores do consultório.',
    url: 'https://shopee.com.br/search?keyword=tripe+celular+profissional',
  },
];
