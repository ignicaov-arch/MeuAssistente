import { CAMPAIGN_SCRIPTS_PART_A } from './scripts-campaigns-a';
import { CAMPAIGN_SCRIPTS_PART_B } from './scripts-campaigns-b';
import type { CommercialScript } from './scripts-types';

export const CAMPAIGN_SCRIPTS: readonly CommercialScript[] = [
  ...CAMPAIGN_SCRIPTS_PART_A,
  ...CAMPAIGN_SCRIPTS_PART_B,
];

export type { CommercialScript } from './scripts-types';
