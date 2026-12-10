import { Calendar, Clock, Layers, Sparkles } from 'lucide-react';
import { CAMPAIGNS_CALENDAR } from '../../data/campaigns-calendar';
import {
  DAILY_COMMERCIAL_ROUTINE,
  SALES_FUNNEL_STANDARD,
  STRATEGY_INTRODUCTION,
} from '../../data/strategies-catalog';

const MONTH_NAMES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export function CalendarioEstrategicoView() {
  return (
    <div className="space-y-4">
      <div className="glass-card p-5 space-y-3">
        <div className="flex items-center gap-2 text-[var(--gold)]">
          <Sparkles className="w-4 h-4" />
          <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">Planejamento Anual</h2>
        </div>
        <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">{STRATEGY_INTRODUCTION.goldenTip}</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {STRATEGY_INTRODUCTION.threeSteps.map((item) => (
            <div key={item.step} className="rounded-xl bg-[var(--bg)] p-3 space-y-1">
              <p className="text-xs font-semibold text-[var(--blush)]">Etapa {item.step} - {item.title}</p>
              <p className="text-xs text-[var(--muted)]">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {CAMPAIGNS_CALENDAR.map((item) => (
          <div key={item.id} className="glass-card p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--blush)]">
                <Calendar className="w-3.5 h-3.5" />
                {MONTH_NAMES[item.month - 1]} ({String(item.startDay).padStart(2, '0')}–{String(item.endDay).padStart(2, '0')})
              </span>
              <span className="text-xs font-medium text-[var(--muted)]">{item.phaseLabel}</span>
            </div>
            <ul className="space-y-1.5">
              {item.contentByDay.map((d) => (
                <li key={`${item.id}-${d.dayLabel}`} className="text-xs text-[var(--ink)]">
                  <span className="font-semibold">{d.dayLabel} ({d.channel}):</span> {d.action}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RotinaEFunilView() {
  return (
    <div className="space-y-4">
      <div className="glass-card p-5 space-y-3">
        <div className="flex items-center gap-2 text-[var(--blush)]">
          <Layers className="w-4 h-4" />
          <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">Rotina Comercial Diária (Prioridade 0–5)</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {DAILY_COMMERCIAL_ROUTINE.map((step) => (
            <div key={step.order} className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-3.5 space-y-1">
              <p className="text-xs font-semibold text-[var(--ink)]">{step.title}</p>
              <p className="text-xs text-[var(--muted)]">{step.action}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[var(--sage)]">
            <Clock className="w-4 h-4" />
            <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">Funil de Vendas & Janelas</h2>
          </div>
          <span className="rounded-full bg-[var(--sage-soft)] px-3 py-1 text-xs font-semibold text-[var(--sage)]">
            SLA: até {SALES_FUNNEL_STANDARD.slaMinutes} min
          </span>
        </div>
        <p className="text-xs sm:text-sm text-[var(--muted)]">{SALES_FUNNEL_STANDARD.slaNote}</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {SALES_FUNNEL_STANDARD.bestWindows.map((w) => (
            <div key={w.window} className="rounded-xl bg-[var(--bg)] p-3 space-y-1">
              <p className="text-xs font-semibold text-[var(--blush)]">{w.window}</p>
              <p className="text-xs text-[var(--ink)]">{w.usage}</p>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          {SALES_FUNNEL_STANDARD.stages.map((st) => (
            <div key={st.stage} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 rounded-xl border border-[var(--hairline)] px-3.5 py-2.5">
              <span className="text-xs font-semibold text-[var(--ink)]">{st.stage}</span>
              <span className="text-xs text-[var(--muted)]">{st.goal}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
