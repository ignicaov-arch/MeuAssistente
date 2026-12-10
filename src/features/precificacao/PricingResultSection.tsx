import { useState } from 'react';
import { FolderOpen, Plus, Save, Trash2 } from 'lucide-react';
import { formatBrl, formatBrlFromCents } from '../../domain/csv-safe';
import { simulateInstallment, type MaterialItem, type PricingResult } from '../../domain/pricing-calc';
import type { CardFeeItem } from './PricingConfigSection';

export interface SavedProcedureItem {
  id: string;
  name: string;
  duration_min: number;
  hours_per_day: number;
  days_per_month: number;
  occupancy_pct: number;
  profit_margin_pct: number;
  materials_json: string;
  total_cost_cents: number;
  suggested_price_cents: number;
}

interface PricingResultSectionProps {
  materials: MaterialItem[];
  profitMarginPct: number;
  result: PricingResult;
  cardFees: CardFeeItem[];
  procedures: SavedProcedureItem[];
  saving: boolean;
  canSave: boolean;
  onMaterialsChange: (items: MaterialItem[]) => void;
  onMarginChange: (pct: number) => void;
  onSaveProcedure: () => Promise<void>;
  onLoadProcedure: (proc: SavedProcedureItem) => void;
  onDeleteProcedure: (id: string) => Promise<void>;
}

export function PricingResultSection({
  materials, profitMarginPct, result, cardFees, procedures, saving, canSave,
  onMaterialsChange, onMarginChange, onSaveProcedure, onLoadProcedure, onDeleteProcedure,
}: PricingResultSectionProps) {
  const [selectedInstallment, setSelectedInstallment] = useState<number | null>(null);

  const activeFee = cardFees.find((f) => f.installments === selectedInstallment) ?? cardFees[0] ?? null;
  const simulation = activeFee ? simulateInstallment(result.suggestedPrice, activeFee.installments, activeFee.feePct) : null;

  function updateMaterial(index: number, patch: Partial<MaterialItem>) {
    onMaterialsChange(materials.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function addMaterial() {
    onMaterialsChange([...materials, { name: '', boxPrice: 0, boxQty: 1, unitsUsed: 1 }]);
  }

  function removeMaterial(index: number) {
    onMaterialsChange(materials.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-4">
      <section className="glass-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-sm text-[var(--ink)]">Materiais / Insumos</h2>
            <p className="text-xs text-[var(--muted)]">Total de insumos: {formatBrl(result.materialsCost)}</p>
          </div>
          <button type="button" onClick={addMaterial} className="btn-secondary text-xs flex items-center gap-1 min-h-[36px]">
            <Plus className="h-3.5 w-3.5" /> Adicionar
          </button>
        </div>
        <div className="space-y-2">
          {materials.map((item, idx) => {
            const unitCost = item.boxQty > 0 ? Math.max(0, item.boxPrice) / item.boxQty : 0;
            const rowTotal = unitCost * Math.max(0, item.unitsUsed);
            return (
              <div key={idx} className="rounded-xl border border-[var(--hairline)] bg-[var(--bg)] p-3 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input className="ui-input sm:col-span-4 text-base" placeholder="Nome do insumo" value={item.name} onChange={(e) => updateMaterial(idx, { name: e.target.value })} />
                  <input type="number" min={0} step={0.01} className="ui-input sm:col-span-3 text-base" placeholder="R$ caixa" value={item.boxPrice || ''} onChange={(e) => updateMaterial(idx, { boxPrice: Math.max(0, Number(e.target.value) || 0) })} />
                  <input type="number" min={1} className="ui-input sm:col-span-2 text-base" placeholder="Qtd caixa" value={item.boxQty || ''} onChange={(e) => updateMaterial(idx, { boxQty: Math.max(1, Number(e.target.value) || 1) })} />
                  <input type="number" min={0} step={0.1} className="ui-input sm:col-span-2 text-base" placeholder="Un. usadas" value={item.unitsUsed || ''} onChange={(e) => updateMaterial(idx, { unitsUsed: Math.max(0, Number(e.target.value) || 0) })} />
                  <button type="button" onClick={() => removeMaterial(idx)} aria-label="Remover insumo" className="sm:col-span-1 text-[var(--muted)] hover:text-rose-600 flex justify-center">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex justify-between text-[11px] text-[var(--muted)]">
                  <span>Custo unitário: {formatBrl(unitCost)}</span>
                  <span className="font-medium text-[var(--ink)]">Subtotal: {formatBrl(rowTotal)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="glass-card p-5 space-y-2">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold text-sm text-[var(--ink)]">Margem de Lucro (Markup %)</h2>
            <p className="text-xs text-[var(--muted)]">Percentual aplicado sobre o custo total (fixo + insumos).</p>
          </div>
          <input type="number" min={0} max={1000} className="ui-input w-28 text-base text-right" value={profitMarginPct} onChange={(e) => onMarginChange(Math.max(0, Number(e.target.value) || 0))} />
        </div>
      </section>

      <section className="glass-card p-5 space-y-4">
        <h2 className="font-semibold text-sm text-[var(--ink)]">Resultado</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-xl bg-[var(--bg)] p-3 border border-[var(--hairline)]">
            <p className="text-[var(--muted)]">Custo fixo/proc.</p>
            <p className="font-semibold text-sm mt-0.5">{formatBrl(result.fixedCostPerProc)}</p>
          </div>
          <div className="rounded-xl bg-[var(--bg)] p-3 border border-[var(--hairline)]">
            <p className="text-[var(--muted)]">Insumos</p>
            <p className="font-semibold text-sm mt-0.5">{formatBrl(result.materialsCost)}</p>
          </div>
          <div className="rounded-xl bg-[var(--bg)] p-3 border border-[var(--hairline)]">
            <p className="text-[var(--muted)]">Custo total</p>
            <p className="font-semibold text-sm mt-0.5">{formatBrl(result.totalCost)}</p>
          </div>
          <div className="rounded-xl bg-[var(--bg)] p-3 border border-[var(--hairline)]">
            <p className="text-[var(--muted)]">Lucro ({profitMarginPct}%)</p>
            <p className="font-semibold text-sm mt-0.5 text-emerald-700">{formatBrl(result.profitAmount)}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg)] p-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-[var(--muted)]">Preço sugerido à vista / Pix</p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink)]">{formatBrl(result.suggestedPrice)}</p>
          </div>
          <button type="button" disabled={saving || !canSave} onClick={() => void onSaveProcedure()} className="btn-primary flex items-center gap-1.5 text-xs">
            <Save className="h-3.5 w-3.5" /> {saving ? 'Salvando...' : 'Salvar este procedimento'}
          </button>
        </div>

        {cardFees.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-[var(--hairline)]">
            <p className="text-xs font-medium text-[var(--muted)]">Simulação no cartão (repasse de taxa):</p>
            <div className="flex flex-wrap gap-1.5">
              {cardFees.map((fee) => {
                const isSelected = activeFee?.installments === fee.installments;
                return (
                  <button
                    key={fee.installments}
                    type="button"
                    onClick={() => setSelectedInstallment(fee.installments)}
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition ${isSelected ? 'bg-[var(--ink)] text-white border-[var(--ink)]' : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--hairline)]'}`}
                  >
                    {fee.installments}x
                  </button>
                );
              })}
            </div>
            {simulation && (
              <div className="rounded-xl border border-[var(--hairline)] bg-[var(--bg)] p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Valor no cartão ({simulation.installments}x com taxa {simulation.feePct.toFixed(2)}%):</span>
                  <span className="font-semibold">{formatBrl(simulation.cardPrice)} ({simulation.installments}x de {formatBrl(simulation.installmentValue)})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Taxa da maquininha / Líquido recebido:</span>
                  <span>-{formatBrl(simulation.feeAmount)} / <strong>{formatBrl(simulation.cardPrice - simulation.feeAmount)}</strong></span>
                </div>
                <p className="text-[11px] text-amber-800 pt-1">
                  Se cobrar o preço à vista no cartão, você recebe {formatBrl(simulation.netIfChargedCashPrice)}.
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      <section className="glass-card p-5 space-y-3">
        <h2 className="font-semibold text-sm text-[var(--ink)]">Biblioteca de Procedimentos</h2>
        {procedures.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">Nenhum procedimento salvo ainda.</p>
        ) : (
          <ul className="divide-y divide-[var(--hairline)]">
            {procedures.map((proc) => (
              <li key={proc.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-semibold text-sm text-[var(--ink)]">{proc.name}</p>
                  <p className="text-[var(--muted)]">{proc.duration_min} min • Custo {formatBrlFromCents(proc.total_cost_cents)} • Sugerido {formatBrlFromCents(proc.suggested_price_cents)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => onLoadProcedure(proc)} className="btn-secondary text-xs flex items-center gap-1">
                    <FolderOpen className="h-3.5 w-3.5" /> Abrir
                  </button>
                  <button type="button" onClick={() => void onDeleteProcedure(proc.id)} aria-label="Excluir procedimento" className="text-[var(--muted)] hover:text-rose-600 p-1">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
