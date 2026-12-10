import { formatBrlFromCents } from '../../domain/csv-safe';

export interface CashFlowEntry {
  id: string;
  entry_type: 'income' | 'expense';
  description: string;
  category: string;
  payment_method: string;
  amount_cents: number;
  entry_date: string;
  appointment_id: string | null;
  created_at: string;
}

interface Props {
  entries: CashFlowEntry[];
}

interface CategoryTotals {
  category: string;
  income: number;
  expense: number;
}

const CHART_W = 640;
const CHART_H = 220;
const PAD_X = 36;
const PAD_TOP = 24;
const PLOT_H = 148;

export function CashFlowChart({ entries }: Props) {
  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg)]/60 p-8 text-center">
        <p className="text-sm font-medium text-[var(--ink)]">Sem dados para o gráfico neste mês</p>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Adicione entradas ou saídas para visualizar o comparativo por categoria.
        </p>
      </div>
    );
  }

  const byCategory = new Map<string, CategoryTotals>();
  for (const item of entries) {
    const key = item.category.trim() || 'Outros';
    const current = byCategory.get(key) ?? { category: key, income: 0, expense: 0 };
    if (item.entry_type === 'income') current.income += item.amount_cents;
    else current.expense += item.amount_cents;
    byCategory.set(key, current);
  }

  const groups = Array.from(byCategory.values())
    .sort((a, b) => b.income + b.expense - (a.income + a.expense))
    .slice(0, 6);

  const maxCents = Math.max(1, ...groups.flatMap((g) => [g.income, g.expense]));
  const slotW = (CHART_W - PAD_X * 2) / groups.length;
  const barW = Math.min(28, Math.max(12, slotW * 0.28));
  const baselineY = PAD_TOP + PLOT_H;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[var(--ink)]">Entradas vs Saídas por categoria</h2>
        <div className="flex items-center gap-4 text-xs text-[var(--muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#B86B80]" /> Entradas
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#E2C8D0]" /> Saídas
          </span>
        </div>
      </div>

      <svg
        width={CHART_W}
        height={CHART_H}
        viewBox={`0 0 ${CHART_W} ${CHART_H}`}
        role="img"
        aria-label="Gráfico de barras comparando entradas e saídas por categoria no mês"
        className="w-full h-auto overflow-visible"
      >
        <line x1={PAD_X} y1={baselineY} x2={CHART_W - PAD_X} y2={baselineY} stroke="rgba(35,26,30,0.14)" />
        {groups.map((g, idx) => {
          const cx = PAD_X + slotW * idx + slotW / 2;
          const inH = Math.max(g.income > 0 ? 4 : 0, (g.income / maxCents) * PLOT_H);
          const outH = Math.max(g.expense > 0 ? 4 : 0, (g.expense / maxCents) * PLOT_H);
          const label = g.category.length > 13 ? `${g.category.slice(0, 12)}…` : g.category;

          return (
            <g key={g.category}>
              <rect
                x={cx - barW - 3}
                y={baselineY - inH}
                width={barW}
                height={inH}
                rx={4}
                fill="#B86B80"
              >
                <title>{`${g.category} - Entradas: ${formatBrlFromCents(g.income)}`}</title>
              </rect>
              <rect
                x={cx + 3}
                y={baselineY - outH}
                width={barW}
                height={outH}
                rx={4}
                fill="#E2C8D0"
              >
                <title>{`${g.category} - Saídas: ${formatBrlFromCents(g.expense)}`}</title>
              </rect>
              <text
                x={cx}
                y={baselineY + 18}
                textAnchor="middle"
                fontSize="11"
                fill="#6E5D63"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
