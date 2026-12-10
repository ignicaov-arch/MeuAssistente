export interface MaterialItem {
  name: string;
  boxPrice: number;
  boxQty: number;
  unitsUsed: number;
}

export interface PricingInput {
  hoursPerDay: number;
  durationMin: number;
  daysPerMonth: number;
  occupancyPct: number;
  totalFixedCosts: number;
  materials: readonly MaterialItem[];
  profitMarginPct: number;
}

export interface PricingResult {
  possibleAppointments: number;
  effectiveDisplay: number;
  effectiveExact: number;
  fixedCostPerProc: number;
  materialsCost: number;
  totalCost: number;
  suggestedPrice: number;
  profitAmount: number;
}

export interface InstallmentSimulation {
  installments: number;
  feePct: number;
  cardPrice: number;
  installmentValue: number;
  feeAmount: number;
  netIfChargedCashPrice: number;
}

export function calculatePricing(input: PricingInput): PricingResult {
  const safeDuration = input.durationMin > 0 ? input.durationMin : 1;
  const safeHours = Math.max(0, input.hoursPerDay);
  const safeDays = Math.max(0, input.daysPerMonth);
  const safeOccupancy = Math.max(0, Math.min(100, input.occupancyPct));
  const safeFixed = Math.max(0, input.totalFixedCosts);
  const safeMargin = Math.max(0, input.profitMarginPct);

  const possibleAppointments = Math.floor(((safeHours * 60) / safeDuration) * safeDays);
  const effectiveExact = possibleAppointments * (safeOccupancy / 100);
  const effectiveDisplay = Math.floor(effectiveExact);

  const fixedCostPerProc = effectiveExact > 0 ? safeFixed / effectiveExact : 0;

  const materialsCost = input.materials.reduce((acc, item) => {
    if (item.boxQty <= 0) return acc;
    const unitCost = Math.max(0, item.boxPrice) / item.boxQty;
    return acc + unitCost * Math.max(0, item.unitsUsed);
  }, 0);

  const totalCost = fixedCostPerProc + materialsCost;
  const suggestedPrice = totalCost * (1 + safeMargin / 100);
  const profitAmount = suggestedPrice - totalCost;

  return {
    possibleAppointments,
    effectiveDisplay,
    effectiveExact,
    fixedCostPerProc,
    materialsCost,
    totalCost,
    suggestedPrice,
    profitAmount,
  };
}

export function simulateInstallment(
  suggestedPrice: number,
  installments: number,
  feePct: number,
): InstallmentSimulation {
  const safeInstallments = Math.max(1, Math.floor(installments));
  const safeFee = Math.max(0, Math.min(99.9, feePct));
  const safePrice = Math.max(0, suggestedPrice);

  const cardPrice = safePrice / (1 - safeFee / 100);
  const installmentValue = cardPrice / safeInstallments;
  const feeAmount = cardPrice * (safeFee / 100);
  const netIfChargedCashPrice = safePrice * (1 - safeFee / 100);

  return {
    installments: safeInstallments,
    feePct: safeFee,
    cardPrice,
    installmentValue,
    feeAmount,
    netIfChargedCashPrice,
  };
}
