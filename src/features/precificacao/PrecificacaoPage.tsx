import { useMemo, useState } from 'react';
import { calculatePricing, type MaterialItem } from '../../domain/pricing-calc';
import { PricingConfigSection, type ProcConfigState } from './PricingConfigSection';
import { PricingResultSection, type SavedProcedureItem } from './PricingResultSection';
import { usePricingData } from './usePricingData';

const DEFAULT_CONFIG: ProcConfigState = {
  name: '',
  durationMin: 60,
  hoursPerDay: 8,
  daysPerMonth: 22,
  occupancyPct: 70,
};

const EMPTY_MATERIAL: MaterialItem = { name: '', boxPrice: 0, boxQty: 1, unitsUsed: 1 };

export function PrecificacaoPage() {
  const pricing = usePricingData();
  const [config, setConfig] = useState<ProcConfigState>(DEFAULT_CONFIG);
  const [profitMarginPct, setProfitMarginPct] = useState(100);
  const [materials, setMaterials] = useState<MaterialItem[]>([EMPTY_MATERIAL]);

  const totalFixedCosts = useMemo(
    () => pricing.fixedCosts.reduce((sum, item) => sum + item.amount_cents, 0) / 100,
    [pricing.fixedCosts],
  );

  const result = useMemo(
    () => calculatePricing({
      hoursPerDay: config.hoursPerDay,
      durationMin: config.durationMin,
      daysPerMonth: config.daysPerMonth,
      occupancyPct: config.occupancyPct,
      totalFixedCosts,
      materials,
      profitMarginPct,
    }),
    [config, totalFixedCosts, materials, profitMarginPct],
  );

  async function handleSaveProcedure() {
    if (!config.name.trim()) return;
    await pricing.saveProcedure({
      name: config.name.trim(),
      durationMin: Math.max(5, Math.round(config.durationMin)),
      hoursPerDay: config.hoursPerDay,
      daysPerMonth: Math.max(1, Math.round(config.daysPerMonth)),
      occupancyPct: config.occupancyPct,
      profitMarginPct,
      materialsJson: JSON.stringify(materials),
      totalCostCents: Math.round(result.totalCost * 100),
      suggestedPriceCents: Math.round(result.suggestedPrice * 100),
    });
  }

  function handleLoadProcedure(proc: SavedProcedureItem) {
    setConfig({
      name: proc.name,
      durationMin: proc.duration_min,
      hoursPerDay: proc.hours_per_day,
      daysPerMonth: proc.days_per_month,
      occupancyPct: proc.occupancy_pct,
    });
    setProfitMarginPct(proc.profit_margin_pct);
    try {
      const parsed = JSON.parse(proc.materials_json) as MaterialItem[];
      setMaterials(Array.isArray(parsed) && parsed.length > 0 ? parsed : [EMPTY_MATERIAL]);
    } catch {
      setMaterials([EMPTY_MATERIAL]);
    }
    pricing.setFeedback(`Procedimento "${proc.name}" carregado no editor.`);
  }

  if (pricing.loading) {
    return <p className="text-sm text-[var(--muted)]">Carregando precificação...</p>;
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Gestão Financeira</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">Precificação Estratégica</h1>
      </div>

      {pricing.error && <div className="rounded-xl border border-neutral-300 bg-neutral-100 px-4 py-2.5 text-xs text-neutral-900">{pricing.error}</div>}
      {pricing.feedback && <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">{pricing.feedback}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          <PricingConfigSection
            fixedCosts={pricing.fixedCosts}
            cardFees={pricing.cardFees}
            config={config}
            possibleAppointments={result.possibleAppointments}
            effectiveDisplay={result.effectiveDisplay}
            onConfigChange={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
            onAddFixedCost={pricing.addFixedCost}
            onDeleteFixedCost={pricing.deleteFixedCost}
            onUpsertCardFee={pricing.upsertCardFee}
            onDeleteCardFee={(inst) => pricing.upsertCardFee(inst, 0)}
          />
        </div>
        <div className="lg:col-span-7">
          <PricingResultSection
            materials={materials}
            profitMarginPct={profitMarginPct}
            result={result}
            cardFees={pricing.cardFees}
            procedures={pricing.procedures}
            saving={pricing.saving}
            canSave={config.name.trim().length > 0}
            onMaterialsChange={setMaterials}
            onMarginChange={setProfitMarginPct}
            onSaveProcedure={handleSaveProcedure}
            onLoadProcedure={handleLoadProcedure}
            onDeleteProcedure={pricing.deleteProcedure}
          />
        </div>
      </div>
    </div>
  );
}
