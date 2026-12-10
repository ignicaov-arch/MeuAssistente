import { useState, type FormEvent } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { formatBrlFromCents } from '../../domain/csv-safe';

export interface FixedCostItem {
  id: string;
  name: string;
  amount_cents: number;
}

export interface CardFeeItem {
  installments: number;
  feePct: number;
}

export interface ProcConfigState {
  name: string;
  durationMin: number;
  hoursPerDay: number;
  daysPerMonth: number;
  occupancyPct: number;
}

interface PricingConfigSectionProps {
  fixedCosts: FixedCostItem[];
  cardFees: CardFeeItem[];
  config: ProcConfigState;
  possibleAppointments: number;
  effectiveDisplay: number;
  onConfigChange: (patch: Partial<ProcConfigState>) => void;
  onAddFixedCost: (name: string, amountCents: number) => Promise<void>;
  onDeleteFixedCost: (id: string) => Promise<void>;
  onUpsertCardFee: (installments: number, feePct: number) => Promise<void>;
  onDeleteCardFee: (installments: number) => Promise<void>;
}

export function PricingConfigSection({
  fixedCosts, cardFees, config, possibleAppointments, effectiveDisplay,
  onConfigChange, onAddFixedCost, onDeleteFixedCost, onUpsertCardFee, onDeleteCardFee,
}: PricingConfigSectionProps) {
  const [openFixed, setOpenFixed] = useState(false);
  const [openFees, setOpenFees] = useState(false);
  const [costName, setCostName] = useState('');
  const [costValue, setCostValue] = useState('');
  const [feeInstallments, setFeeInstallments] = useState('1');
  const [feePctInput, setFeePctInput] = useState('');

  const totalFixedCents = fixedCosts.reduce((sum, item) => sum + item.amount_cents, 0);

  async function handleFixedSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = Number(costValue.replace(',', '.'));
    if (!costName.trim() || !Number.isFinite(parsed) || parsed < 0) return;
    await onAddFixedCost(costName.trim(), Math.round(parsed * 100));
    setCostName('');
    setCostValue('');
  }

  async function handleFeeSubmit(e: FormEvent) {
    e.preventDefault();
    const inst = Math.min(24, Math.max(1, Math.floor(Number(feeInstallments) || 1)));
    const pct = Number(feePctInput.replace(',', '.'));
    if (!Number.isFinite(pct) || pct < 0 || pct >= 100) return;
    await onUpsertCardFee(inst, pct);
    setFeePctInput('');
  }

  return (
    <div className="space-y-4">
      <section className="glass-card p-5 space-y-3">
        <button type="button" onClick={() => setOpenFixed((v) => !v)} className="w-full flex items-center justify-between text-left">
          <div>
            <h2 className="font-semibold text-sm text-[var(--ink)]">Custos Fixos Mensais</h2>
            <p className="text-xs text-[var(--muted)]">Total: {formatBrlFromCents(totalFixedCents)}</p>
          </div>
          {openFixed ? <ChevronUp className="h-4 w-4 text-[var(--muted)]" /> : <ChevronDown className="h-4 w-4 text-[var(--muted)]" />}
        </button>
        {openFixed && (
          <div className="pt-2 border-t border-[var(--hairline)] space-y-3">
            <form onSubmit={handleFixedSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input className="ui-input sm:col-span-6 text-base" placeholder="Ex: Aluguel, Luz, Secretária" value={costName} onChange={(e) => setCostName(e.target.value)} required />
              <input className="ui-input sm:col-span-4 text-base" placeholder="Valor (R$)" inputMode="decimal" value={costValue} onChange={(e) => setCostValue(e.target.value)} required />
              <button type="submit" className="btn-primary sm:col-span-2 flex items-center justify-center gap-1 text-xs min-h-[36px]">
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </form>
            {fixedCosts.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">Nenhum custo fixo cadastrado.</p>
            ) : (
              <ul className="divide-y divide-[var(--hairline)] max-h-48 overflow-y-auto">
                {fixedCosts.map((item) => (
                  <li key={item.id} className="py-2 flex items-center justify-between text-sm">
                    <span className="truncate pr-2">{item.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-medium">{formatBrlFromCents(item.amount_cents)}</span>
                      <button type="button" onClick={() => void onDeleteFixedCost(item.id)} aria-label="Excluir custo fixo" className="text-[var(--muted)] hover:text-rose-600">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      <section className="glass-card p-5 space-y-3">
        <button type="button" onClick={() => setOpenFees((v) => !v)} className="w-full flex items-center justify-between text-left">
          <div>
            <h2 className="font-semibold text-sm text-[var(--ink)]">Taxas da Maquininha</h2>
            <p className="text-xs text-[var(--muted)]">{cardFees.length} parcela(s) configurada(s)</p>
          </div>
          {openFees ? <ChevronUp className="h-4 w-4 text-[var(--muted)]" /> : <ChevronDown className="h-4 w-4 text-[var(--muted)]" />}
        </button>
        {openFees && (
          <div className="pt-2 border-t border-[var(--hairline)] space-y-3">
            <form onSubmit={handleFeeSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input type="number" min={1} max={24} className="ui-input sm:col-span-4 text-base" placeholder="Parcelas (1-24)" value={feeInstallments} onChange={(e) => setFeeInstallments(e.target.value)} required />
              <input className="ui-input sm:col-span-5 text-base" placeholder="Taxa (%)" inputMode="decimal" value={feePctInput} onChange={(e) => setFeePctInput(e.target.value)} required />
              <button type="submit" className="btn-primary sm:col-span-3 flex items-center justify-center gap-1 text-xs min-h-[36px]">
                <Plus className="h-3.5 w-3.5" /> Salvar
              </button>
            </form>
            {cardFees.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">Nenhuma taxa cadastrada.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {cardFees.map((fee) => (
                  <div key={fee.installments} className="flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--bg)] px-3 py-1 text-xs">
                    <span className="font-semibold">{fee.installments}x</span>
                    <span className="text-[var(--muted)]">{fee.feePct.toFixed(2)}%</span>
                    <button type="button" onClick={() => void onDeleteCardFee(fee.installments)} aria-label={`Remover taxa ${fee.installments}x`} className="text-[var(--muted)] hover:text-rose-600">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      <section className="glass-card p-5 space-y-4">
        <h2 className="font-semibold text-sm text-[var(--ink)]">Configuração do Procedimento</h2>
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">Nome do procedimento</label>
          <input className="ui-input text-base" placeholder="Ex: Toxina Botulínica Full Face" value={config.name} onChange={(e) => onConfigChange({ name: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">Duração (min)</label>
            <input type="number" min={5} max={600} className="ui-input text-base" value={config.durationMin} onChange={(e) => onConfigChange({ durationMin: Math.max(1, Number(e.target.value) || 0) })} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">Horas/dia</label>
            <input type="number" min={1} max={24} step={0.5} className="ui-input text-base" value={config.hoursPerDay} onChange={(e) => onConfigChange({ hoursPerDay: Math.max(0.5, Number(e.target.value) || 0) })} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">Dias/mês</label>
            <input type="number" min={1} max={31} className="ui-input text-base" value={config.daysPerMonth} onChange={(e) => onConfigChange({ daysPerMonth: Math.max(1, Number(e.target.value) || 0) })} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">Ocupação (%)</label>
            <input type="number" min={1} max={100} className="ui-input text-base" value={config.occupancyPct} onChange={(e) => onConfigChange({ occupancyPct: Math.min(100, Math.max(1, Number(e.target.value) || 0)) })} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--hairline)]">
          <div className="rounded-xl bg-[var(--bg)] p-3 border border-[var(--hairline)]">
            <p className="text-[11px] text-[var(--muted)]">Atendimentos possíveis/mês</p>
            <p className="text-lg font-semibold text-[var(--ink)]">{possibleAppointments}</p>
          </div>
          <div className="rounded-xl bg-[var(--bg)] p-3 border border-[var(--hairline)]">
            <p className="text-[11px] text-[var(--muted)]">Atendimentos com sua ocupação</p>
            <p className="text-lg font-semibold text-[var(--ink)]">{effectiveDisplay}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
