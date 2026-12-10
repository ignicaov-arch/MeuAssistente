import { CAMPAIGNS_H1 } from '../../data/campaigns-h1';
import { CAMPAIGNS_H2 } from '../../data/campaigns-h2';
import type { CampaignEntry } from '../../data/campaigns-types';
import { CAMPAIGN_SCRIPTS, type CommercialScript } from '../../data/scripts-campaigns';
import type { StudioCategory } from '../../data/studio-templates';

export const ALL_CAMPAIGNS: readonly CampaignEntry[] = [...CAMPAIGNS_H1, ...CAMPAIGNS_H2];

const SCRIPT_KEYWORDS: Record<string, string> = {
  'jan-verao': 'Janeiro',
  'mar-mulher': 'Março',
  'abr-pascoa': 'Páscoa',
  'mai-maes': 'Mães',
  'jun-namorados': 'Namorados',
  'jun-cartao-carro': 'Cartão',
  'jun-arraia': 'Arraiá',
  'set-cliente': 'Cliente',
  'out-rosa': 'Outubro',
  'nov-black-friday': 'Black Week',
  'dez-natal': 'Dezembro',
};

const STUDIO_LINKS_BY_CAMPAIGN: Record<string, readonly StudioCategory[]> = {
  'jan-verao': ['Vouchers', 'Checklist'],
  'mar-mulher': ['Arte Roleta', 'Tags/Caixa/Sacola Mimo'],
  'abr-pascoa': ['Vouchers', 'Tags/Caixa/Sacola Mimo'],
  'mai-maes': ['Vouchers', 'Tags/Caixa/Sacola Mimo'],
  'jun-namorados': ['Vouchers', 'Tags/Caixa/Sacola Mimo'],
  'jun-cartao-carro': ['Cartão Mimo no Carro A6', 'Checklist'],
  'jun-arraia': ['Cartela de Bingo', 'Tags/Caixa/Sacola Mimo'],
  'set-cliente': ['Cartão Fidelidade Clube do Botox', 'Checklist'],
  'out-rosa': ['Arte Urna', 'Checklist'],
  'nov-black-friday': ['Vouchers', 'Checklist'],
  'dez-natal': ['Vouchers', 'Tags/Caixa/Sacola Mimo'],
};

export function getCampaignScripts(campaign: CampaignEntry): readonly CommercialScript[] {
  const keyword = SCRIPT_KEYWORDS[campaign.id] ?? campaign.monthLabel.split(' ')[0];
  const direct = CAMPAIGN_SCRIPTS.filter((s) =>
    s.title.toLowerCase().includes(keyword.toLowerCase()),
  );
  const vip = CAMPAIGN_SCRIPTS.filter((s) => s.category === 'Grupo VIP').slice(0, 2);
  return direct.length > 0 ? [...direct, ...vip].slice(0, 4) : CAMPAIGN_SCRIPTS.slice(0, 3);
}

export function getCampaignStudioCategories(campaignId: string): readonly StudioCategory[] {
  return STUDIO_LINKS_BY_CAMPAIGN[campaignId] ?? ['Vouchers', 'Checklist'];
}
