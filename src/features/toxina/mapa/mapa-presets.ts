export interface DoseOption {
  units: number;
  label: string;
  color: string;
}

export const DOSE_PALETTE: readonly DoseOption[] = [
  { units: 1, label: 'Amarelo', color: '#eab308' },
  { units: 2, label: 'Vermelho', color: '#ef4444' },
  { units: 3, label: 'Verde', color: '#22c55e' },
  { units: 4, label: 'Azul', color: '#3b82f6' },
  { units: 5, label: 'Roxo', color: '#a855f7' },
  { units: 6, label: 'Laranja', color: '#f97316' },
  { units: 7, label: 'Preto', color: '#1c1917' },
] as const;

export interface MapPoint {
  id: string;
  xPct: number;
  yPct: number;
  units: number;
  muscle?: string;
}

export interface AnatomicalPreset {
  id: string;
  label: string;
  totalUnits: number;
  summary: string;
  points: ReadonlyArray<{ xPct: number; yPct: number; units: number; muscle: string }>;
}

const GLABELA_POINTS = [
  { xPct: 50, yPct: 33, units: 4, muscle: 'Prócero' },
  { xPct: 43, yPct: 31, units: 4, muscle: 'Corrugador medial E' },
  { xPct: 57, yPct: 31, units: 4, muscle: 'Corrugador medial D' },
  { xPct: 37, yPct: 30, units: 4, muscle: 'Corrugador lateral E' },
  { xPct: 63, yPct: 30, units: 4, muscle: 'Corrugador lateral D' },
] as const;

const FRONTAL_POINTS = [
  { xPct: 36, yPct: 20, units: 2, muscle: 'Frontal lateral E' },
  { xPct: 45, yPct: 19, units: 2, muscle: 'Frontal medial E' },
  { xPct: 55, yPct: 19, units: 2, muscle: 'Frontal medial D' },
  { xPct: 64, yPct: 20, units: 2, muscle: 'Frontal lateral D' },
  { xPct: 33, yPct: 24, units: 2, muscle: 'Frontal inferior E' },
  { xPct: 45, yPct: 24, units: 2, muscle: 'Frontal central E' },
  { xPct: 55, yPct: 24, units: 2, muscle: 'Frontal central D' },
  { xPct: 67, yPct: 24, units: 2, muscle: 'Frontal inferior D' },
] as const;

const PERIORBITAL_POINTS = [
  { xPct: 27, yPct: 38, units: 2, muscle: 'Orbicular superior E' },
  { xPct: 25, yPct: 41, units: 2, muscle: 'Orbicular médio E' },
  { xPct: 27, yPct: 44, units: 2, muscle: 'Orbicular inferior E' },
  { xPct: 73, yPct: 38, units: 2, muscle: 'Orbicular superior D' },
  { xPct: 75, yPct: 41, units: 2, muscle: 'Orbicular médio D' },
  { xPct: 73, yPct: 44, units: 2, muscle: 'Orbicular inferior D' },
] as const;

export const ANATOMICAL_PRESETS: readonly AnatomicalPreset[] = [
  {
    id: 'glabela',
    label: 'Glabela (20U)',
    totalUnits: 20,
    summary: '5 pontos: Prócero e Corrugadores bilaterais',
    points: GLABELA_POINTS,
  },
  {
    id: 'frontal',
    label: 'Frontal (16U)',
    totalUnits: 16,
    summary: '8 pontos acima da linha de segurança de 2 cm',
    points: FRONTAL_POINTS,
  },
  {
    id: 'periorbital',
    label: 'Pés de Galinha (12U)',
    totalUnits: 12,
    summary: '6 pontos laterais no músculo orbicular dos olhos',
    points: PERIORBITAL_POINTS,
  },
  {
    id: 'terco-superior',
    label: 'Terço Superior (48U)',
    totalUnits: 48,
    summary: '19 pontos: Glabela + Frontal + Periorbital completo',
    points: [...GLABELA_POINTS, ...FRONTAL_POINTS, ...PERIORBITAL_POINTS],
  },
  {
    id: 'masseter',
    label: 'Masseter (30U)',
    totalUnits: 30,
    summary: '6 pontos profundos na zona de segurança inferior',
    points: [
      { xPct: 30, yPct: 61, units: 5, muscle: 'Masseter superior E' },
      { xPct: 29, yPct: 66, units: 5, muscle: 'Masseter anterior E' },
      { xPct: 34, yPct: 68, units: 5, muscle: 'Masseter posterior E' },
      { xPct: 70, yPct: 61, units: 5, muscle: 'Masseter superior D' },
      { xPct: 71, yPct: 66, units: 5, muscle: 'Masseter anterior D' },
      { xPct: 66, yPct: 68, units: 5, muscle: 'Masseter posterior D' },
    ],
  },
  {
    id: 'nefertiti',
    label: 'Nefertiti / Pescoço (16U)',
    totalUnits: 16,
    summary: '8 pontos em linha mandibular e bandas platismais',
    points: [
      { xPct: 34, yPct: 75, units: 2, muscle: 'Borda mandibular E1' },
      { xPct: 40, yPct: 77, units: 2, muscle: 'Borda mandibular E2' },
      { xPct: 60, yPct: 77, units: 2, muscle: 'Borda mandibular D2' },
      { xPct: 66, yPct: 75, units: 2, muscle: 'Borda mandibular D1' },
      { xPct: 41, yPct: 84, units: 2, muscle: 'Banda platismal E1' },
      { xPct: 43, yPct: 90, units: 2, muscle: 'Banda platismal E2' },
      { xPct: 59, yPct: 84, units: 2, muscle: 'Banda platismal D1' },
      { xPct: 57, yPct: 90, units: 2, muscle: 'Banda platismal D2' },
    ],
  },
];

export function getDoseColor(units: number): string {
  return DOSE_PALETTE.find((item) => item.units === units)?.color ?? '#1c1917';
}

export function buildPresetPoints(presetId: string): MapPoint[] {
  const preset = ANATOMICAL_PRESETS.find((item) => item.id === presetId);
  if (!preset) return [];
  const seed = Date.now();
  return preset.points.map((pt, idx) => ({
    id: `preset-${presetId}-${seed}-${idx}`,
    xPct: pt.xPct,
    yPct: pt.yPct,
    units: pt.units,
    muscle: pt.muscle,
  }));
}
