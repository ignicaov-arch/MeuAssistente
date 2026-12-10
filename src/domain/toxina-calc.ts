export type ToxinaBrand =
  | 'Botox'
  | 'Xeomin'
  | 'Botulift'
  | 'Botulim'
  | 'Prosigne'
  | 'Nabota'
  | 'Letybo'
  | 'Dysport';

export type DilutionMode = 'seca' | 'molhada';

export type SyringeType = '0.3mL' | '0.5mL' | '1mL_1by1' | '1mL_2by2';

export interface BrandConfig {
  brand: ToxinaBrand;
  vials: readonly number[];
  conversionRatio: number;
}

export interface SyringeSpec {
  type: SyringeType;
  label: string;
  maxVolumeMl: number;
  mlPerTick: number;
  totalTicks: number;
}

export interface SyringeDrawInput {
  brand: ToxinaBrand;
  vialUnits: number;
  dilution: DilutionMode;
  syringeType: SyringeType;
  desiredStandardUnits: number;
}

export interface SyringeDrawResult {
  standardYield: number;
  salineMl: number;
  concentrationStandardPerMl: number;
  volumeMl: number;
  ticks: number;
  dysportEquivalentUnits: number;
  syringesNeeded: number;
  capacityUnits: number;
  overflowWarning: boolean;
}

export const TOXINA_BRANDS: readonly BrandConfig[] = [
  { brand: 'Botox', vials: [50, 100, 200], conversionRatio: 1 },
  { brand: 'Xeomin', vials: [50, 100], conversionRatio: 1 },
  { brand: 'Botulift', vials: [50, 100, 200], conversionRatio: 1 },
  { brand: 'Botulim', vials: [50, 100, 200], conversionRatio: 1 },
  { brand: 'Prosigne', vials: [50, 100], conversionRatio: 1 },
  { brand: 'Nabota', vials: [50, 100, 200], conversionRatio: 1 },
  { brand: 'Letybo', vials: [50, 100], conversionRatio: 1 },
  { brand: 'Dysport', vials: [300, 500], conversionRatio: 2.5 },
] as const;

export const SYRINGE_SPECS: Record<SyringeType, SyringeSpec> = {
  '0.3mL': {
    type: '0.3mL',
    label: '0,3 mL (30 UI — 1 em 1)',
    maxVolumeMl: 0.3,
    mlPerTick: 0.01,
    totalTicks: 30,
  },
  '0.5mL': {
    type: '0.5mL',
    label: '0,5 mL (50 UI — 1 em 1)',
    maxVolumeMl: 0.5,
    mlPerTick: 0.01,
    totalTicks: 50,
  },
  '1mL_1by1': {
    type: '1mL_1by1',
    label: '1,0 mL (100 UI — 1 em 1)',
    maxVolumeMl: 1.0,
    mlPerTick: 0.01,
    totalTicks: 100,
  },
  '1mL_2by2': {
    type: '1mL_2by2',
    label: '1,0 mL (100 UI — 2 em 2)',
    maxVolumeMl: 1.0,
    mlPerTick: 0.02,
    totalTicks: 50,
  },
};

export function getBrandConfig(brand: ToxinaBrand): BrandConfig {
  const found = TOXINA_BRANDS.find((item) => item.brand === brand);
  if (!found) {
    throw new Error(`Marca de toxina desconhecida: ${brand}`);
  }
  return found;
}

export function getStandardYield(brand: ToxinaBrand, vialUnits: number): number {
  const config = getBrandConfig(brand);
  return Math.round((vialUnits / config.conversionRatio) * 100) / 100;
}

export function getSalineVolumeMl(
  brand: ToxinaBrand,
  vialUnits: number,
  dilution: DilutionMode,
): number {
  const standardYield = getStandardYield(brand, vialUnits);
  const concentration = dilution === 'seca' ? 100 : 50;
  return Math.round((standardYield / concentration) * 100) / 100;
}

export function calculateSyringeDraw(input: SyringeDrawInput): SyringeDrawResult {
  const config = getBrandConfig(input.brand);
  const syringe = SYRINGE_SPECS[input.syringeType];
  const desired = Math.max(0, input.desiredStandardUnits);

  const standardYield = getStandardYield(input.brand, input.vialUnits);
  const concentrationStandardPerMl = input.dilution === 'seca' ? 100 : 50;
  const salineMl = getSalineVolumeMl(input.brand, input.vialUnits, input.dilution);

  const volumeMl = Math.round((desired / concentrationStandardPerMl) * 1000) / 1000;
  const ticks = Math.round((volumeMl / syringe.mlPerTick) * 100) / 100;
  const dysportEquivalentUnits = Math.round(desired * config.conversionRatio * 100) / 100;
  const capacityUnits = Math.round(syringe.maxVolumeMl * concentrationStandardPerMl * 100) / 100;
  const syringesNeeded = desired > 0 && capacityUnits > 0 ? Math.ceil(desired / capacityUnits) : 0;
  const overflowWarning = desired > capacityUnits;

  return {
    standardYield,
    salineMl,
    concentrationStandardPerMl,
    volumeMl,
    ticks,
    dysportEquivalentUnits,
    syringesNeeded,
    capacityUnits,
    overflowWarning,
  };
}
