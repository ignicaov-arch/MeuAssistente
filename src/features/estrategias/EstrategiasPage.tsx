import { ArrowRight, Crown } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EstrategiasTabsView } from './EstrategiasTabsView';
import { STRATEGY_TABS, type StrategyTabSlug } from './estrategias-content';

const VALID_SLUGS = new Set<string>(STRATEGY_TABS.map((t) => t.slug));

export function EstrategiasPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const activeSlug: StrategyTabSlug =
    slug && VALID_SLUGS.has(slug) ? (slug as StrategyTabSlug) : 'calendario-estrategico';

  const handleSelectTab = (nextSlug: StrategyTabSlug) => {
    navigate(nextSlug === 'calendario-estrategico' ? '/estrategias' : `/estrategias/${nextSlug}`);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--muted)]">
            Crescimento & Conversão
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1 text-[var(--ink)]">
            Central de Estratégias Avançadas
          </h1>
        </div>

        <Link to="/app/estrategias/grupo-vip" className="btn-gold !min-h-[40px] text-xs sm:text-sm">
          <Crown className="w-4 h-4" />
          <span>Grupo VIP 70/30</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {STRATEGY_TABS.map((tab) => {
          const isActive = tab.slug === activeSlug;
          return (
            <button
              key={tab.slug}
              type="button"
              onClick={() => handleSelectTab(tab.slug)}
              className={`rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                isActive
                  ? 'border-[var(--blush)] bg-[var(--blush-soft)]/70 text-[var(--ink)]'
                  : 'border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--blush-soft)]/30'
              }`}
              aria-pressed={isActive}
            >
              <p className="text-xs font-semibold leading-snug">{tab.label}</p>
              <p className="text-[11px] text-[var(--muted)] mt-1 leading-tight">{tab.shortDesc}</p>
            </button>
          );
        })}
      </div>

      <EstrategiasTabsView activeSlug={activeSlug} />
    </div>
  );
}
