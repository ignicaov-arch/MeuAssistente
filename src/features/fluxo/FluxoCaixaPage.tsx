import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Download, Plus, Trash2 } from 'lucide-react';
import { buildSafeCsv, formatBrlFromCents } from '../../domain/csv-safe';
import { apiFetch, ApiError } from '../../lib/api-client';
import { CashFlowChart, type CashFlowEntry } from './CashFlowChart';
import { CashFlowEntryForm, parseBrlToCents } from './CashFlowEntryForm';

interface CashFlowResponse {
  monthKey: string;
  goalCents: number;
  entries: CashFlowEntry[];
}

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function FluxoCaixaPage() {
  const [monthKey, setMonthKey] = useState(() => new Date().toISOString().slice(0, 7));
  const [entries, setEntries] = useState<CashFlowEntry[]>([]);
  const [goalInput, setGoalInput] = useState('');
  const [goalCents, setGoalCents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [savingGoal, setSavingGoal] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMonth = useCallback(async (targetMonth: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<CashFlowResponse>(`/api/cash-flow?month=${encodeURIComponent(targetMonth)}`);
      setEntries(data.entries);
      setGoalCents(data.goalCents);
      setGoalInput(data.goalCents > 0 ? (data.goalCents / 100).toFixed(2).replace('.', ',') : '');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Falha ao carregar fluxo de caixa.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadMonth(monthKey); }, [monthKey, loadMonth]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const e of entries) {
      if (e.entry_type === 'income') income += e.amount_cents;
      else expense += e.amount_cents;
    }
    return { income, expense, balance: income - expense };
  }, [entries]);

  const goalPct = goalCents > 0 ? Math.min(100, Math.round((totals.income / goalCents) * 100)) : 0;
  const [yearNum, monthNum] = monthKey.split('-').map(Number);
  const monthLabel = `${MONTHS[(monthNum - 1) % 12]} ${yearNum}`;

  async function handleSaveGoal(e: FormEvent) {
    e.preventDefault();
    setSavingGoal(true);
    setError(null);
    try {
      const nextGoalCents = parseBrlToCents(goalInput);
      await apiFetch('/api/cash-flow/goal', { method: 'PUT', body: JSON.stringify({ monthKey, goalCents: nextGoalCents }) });
      setGoalCents(nextGoalCents);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao salvar meta.');
    } finally {
      setSavingGoal(false);
    }
  }

  async function handleDeleteEntry(id: string) {
    setError(null);
    try {
      await apiFetch(`/api/cash-flow/entries/${encodeURIComponent(id)}`, { method: 'DELETE' });
      setEntries((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao remover lançamento.');
    }
  }

  const handleExportCsv = () => {
    const headers = ['Data', 'Tipo', 'Descrição', 'Categoria', 'Forma de Pagamento', 'Valor (R$)'];
    const rows = entries.map((e) => [
      e.entry_date, e.entry_type === 'income' ? 'Entrada' : 'Saída',
      e.description, e.category, e.payment_method, formatBrlFromCents(e.amount_cents),
    ]);
    const blob = new Blob([buildSafeCsv(headers, rows)], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fluxo-caixa-${monthKey}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const kpis = [
    { label: 'Entradas', value: formatBrlFromCents(totals.income), tone: 'text-[var(--sage)]' },
    { label: 'Saídas', value: formatBrlFromCents(totals.expense), tone: 'text-[var(--blush)]' },
    { label: 'Saldo', value: formatBrlFromCents(totals.balance), tone: totals.balance >= 0 ? 'text-[var(--ink)]' : 'text-[var(--blush)]' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Financeiro</p>
          <h1 className="font-display text-3xl font-semibold text-[var(--ink)]">Fluxo de Caixa</h1>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] px-2 py-1">
          <button type="button" onClick={() => setMonthKey((m) => shiftMonth(m, -1))} aria-label="Mês anterior" className="p-2 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"><ChevronLeft className="h-4 w-4" /></button>
          <span className="min-w-[130px] text-center text-sm font-medium text-[var(--ink)]">{monthLabel}</span>
          <button type="button" onClick={() => setMonthKey((m) => shiftMonth(m, 1))} aria-label="Próximo mês" className="p-2 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>

      {error && <div className="rounded-xl border border-[var(--blush)] bg-[var(--blush-soft)] px-4 py-3 text-sm text-[var(--ink)]">{error}</div>}

      <form onSubmit={handleSaveGoal} className="glass-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">Meta do Mês</h2>
            <p className="text-xs text-[var(--muted)]">{goalCents > 0 ? `${goalPct}% atingido (${formatBrlFromCents(totals.income)} de ${formatBrlFromCents(goalCents)})` : 'Defina uma meta de entradas para acompanhar o progresso.'}</p>
          </div>
          <div className="flex items-center gap-2">
            <input type="text" inputMode="decimal" value={goalInput} onChange={(e) => setGoalInput(e.target.value)} placeholder="Ex: 15000,00" className="ui-input max-w-[160px]" aria-label="Valor da meta em reais" />
            <button type="submit" disabled={savingGoal} className="btn-primary text-sm">{savingGoal ? 'Salvando...' : 'Salvar'}</button>
          </div>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--blush-soft)]">
          <div className="h-full rounded-full bg-[var(--blush)] transition-all duration-300" style={{ width: `${goalPct}%` }} />
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {kpis.map((k) => (
          <div key={k.label} className="glass-card p-5">
            <p className="text-xs uppercase tracking-wider text-[var(--muted)]">{k.label}</p>
            <p className={`mt-1 text-2xl font-semibold ${k.tone}`}>{k.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => setShowForm((v) => !v)} className="btn-primary text-sm"><Plus className="h-4 w-4" /> + Novo lançamento</button>
        <button type="button" onClick={handleExportCsv} disabled={entries.length === 0} className="inline-flex items-center gap-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] hover:bg-[var(--bg)] disabled:opacity-50 cursor-pointer"><Download className="h-4 w-4" /> Exportar CSV</button>
      </div>

      {showForm && <CashFlowEntryForm onSuccess={async () => { setShowForm(false); await loadMonth(monthKey); }} onCancel={() => setShowForm(false)} onError={setError} />}

      <div className="glass-card p-5"><CashFlowChart entries={entries} /></div>

      <div className="glass-card p-5 space-y-3">
        <h2 className="text-sm font-semibold text-[var(--ink)]">Lançamentos ({entries.length})</h2>
        {loading ? <p className="text-sm text-[var(--muted)]">Carregando lançamentos...</p> : entries.length === 0 ? <p className="text-sm text-[var(--muted)]">Nenhum lançamento registrado neste mês.</p> : (
          <div className="divide-y divide-[var(--hairline)]">
            {entries.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--ink)]">{e.description}</p>
                  <p className="text-xs text-[var(--muted)]">{e.entry_date} · {e.category} · {e.payment_method}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-sm font-semibold ${e.entry_type === 'income' ? 'text-[var(--sage)]' : 'text-[var(--blush)]'}`}>{e.entry_type === 'income' ? '+' : '-'} {formatBrlFromCents(e.amount_cents)}</span>
                  <button type="button" onClick={() => void handleDeleteEntry(e.id)} aria-label={`Excluir ${e.description}`} className="p-1.5 text-[var(--muted)] hover:text-[var(--blush)] cursor-pointer"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
