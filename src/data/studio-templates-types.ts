export type StudioCategory =
  | 'Vouchers'
  | 'Cartão Fidelidade Clube do Botox'
  | 'Cartela de Bingo'
  | 'Arte Roleta'
  | 'Arte Urna'
  | 'Cartão Mimo no Carro A6'
  | 'Calendário Desafio 21 Dias'
  | 'Tags/Caixa/Sacola Mimo'
  | 'Checklist';

export interface StudioTemplatePreset {
  id: string;
  category: StudioCategory;
  name: string;
  widthPx: number;
  heightPx: number;
  aspectLabel: string;
  palette: {
    bg: string;
    accent: string;
    text: string;
  };
  defaultTitle: string;
  defaultSubtitle: string;
  defaultFooter: string;
  defaultCta: string;
}

export const STUDIO_CATEGORIES: readonly StudioCategory[] = [
  'Vouchers',
  'Cartão Fidelidade Clube do Botox',
  'Cartela de Bingo',
  'Arte Roleta',
  'Arte Urna',
  'Cartão Mimo no Carro A6',
  'Calendário Desafio 21 Dias',
  'Tags/Caixa/Sacola Mimo',
  'Checklist',
];
