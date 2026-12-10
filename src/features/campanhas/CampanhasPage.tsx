import { useMemo, useState } from 'react';
import { ArrowRight, Calendar, CalendarDays, Filter, Sparkles, Target, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CAMPAIGNS_H1 } from '../../data/campaigns-h1';
import { CAMPAIGNS_H2 } from '../../data/campaigns-h2';
import type { CampaignEntry } from '../../data/campaigns-types';
import { CampanhasIntroSection } from './CampanhasIntroSection';

const ALL_CAMPAIGNS: readonly CampaignEntry[] = [...CAMPAIGNS_H1, ...CAMPAIGNS_H2];

const MONTH_FILTERS = [
  { month: 0, label: 'Todos (11)' },
  { month: 1, label: 'Janeiro' },
  { month: 3, label: 'Março' },
  { month: 4, label: 'Abril' },
  { month: 5, label: 'Maio' },
  { month: 6, label: 'Junho' },
  { month: 9, label: 'Setembro' },
  { month: 10, label: 'Outubro' },
  { month: 11, label: 'Novembro' },
  { month: 12, label: 'Dezembro' },
] as const;

export function CampanhasPage() {
  const [selectedMonth, setSelectedMonth] = useState<number>(0);

  const filteredCampaigns = useMemo(
    () =>
      selectedMonth === 0
        ? ALL_CAMPAIGNS
        : ALL_CAMPAIGNS.filter((c) => c.month === selectedMonth),
    [selectedMonth],
  );

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-[var(--blush)]">
            <Sparkles className="h-3.5 w-3.5" />
            Planejamento Comercial Anual
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
            Campanhas do Ano
          </h1>
          <p className="text-sm text-[var(--muted)] max-w-2xl">
            11 campanhas sazonais estruturadas com aquecimento, oferta e repescagem para manter sua
            agenda previsível de janeiro a dezembro.
          </p>
        </div>

        <Link to="/app/agenda" className="btn-primary text-sm">
          <Calendar className="h-4 w-4" />
          Calendário Visual na Agenda
        </Link>
      </header>

      <CampanhasIntroSection />

      <section className="space-y-4">
        <div className="glass-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            <Filter className="h-3.5 w-3.5 text-[var(--blush)]" />
            Filtrar por mês
          </div>

          <div className="flex flex-wrap gap-2">
            {MONTH_FILTERS.map((item) => {
              const active = selectedMonth === item.month;
              return (
                <button
                  key={item.month}
                  type="button"
                  onClick={() => setSelectedMonth(item.month)}
                  className={
                    active
                      ? 'px-3.5 py-1.5 rounded-full text-xs font-medium bg-[var(--blush)] text-white transition-colors cursor-pointer'
                      : 'px-3.5 py-1.5 rounded-full text-xs font-medium bg-[var(--surface)] text-[var(--ink)] border border-[var(--hairline)] hover:bg-[var(--blush-soft)] transition-colors cursor-pointer'
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredCampaigns.map((campaign) => (
            <article
              key={campaign.id}
              className="glass-card p-5 flex flex-col justify-between gap-4 hover:border-[var(--blush)]/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--blush-soft)] px-3 py-1 text-xs font-semibold text-[var(--blush)]">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {campaign.monthLabel}
                  </span>
                  <span className="text-xs text-[var(--muted)]">
                    {campaign.phases.length} fases
                  </span>
                </div>

                <div className="space-y-1">
                  <h2 className="font-display text-xl font-semibold text-[var(--ink)] leading-snug">
                    {campaign.title}
                  </h2>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">{campaign.theme}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-[var(--hairline)] text-xs">
                  <div className="flex items-start gap-2">
                    <Target className="h-3.5 w-3.5 text-[var(--blush)] shrink-0 mt-0.5" />
                    <p className="text-[var(--ink)]">
                      <span className="font-semibold">Meta:</span> {campaign.objective}
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Users className="h-3.5 w-3.5 text-[var(--gold)] shrink-0 mt-0.5" />
                    <p className="text-[var(--muted)]">
                      <span className="font-semibold text-[var(--ink)]">Dor/Público:</span>{' '}
                      {campaign.targetAudience}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between gap-2 border-t border-[var(--hairline)]">
                <span className="text-[11px] font-medium text-[var(--sage)]">
                  {campaign.checklist.length} ações no protocolo
                </span>
                <Link
                  to={`/campanhas/${campaign.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--blush)] hover:underline"
                >
                  Abrir campanha
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
