import { ArrowRight, Gift, Ticket, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CAMPAIGN_SCRIPTS } from '../../data/scripts-campaigns';
import { SALES_SCRIPTS } from '../../data/scripts-sales';
import { CalendarioEstrategicoView, RotinaEFunilView } from './CalendarioAndRotinaViews';
import { ScriptCopyCard } from './ScriptCopyCard';
import {
  ENVELOPES_STEPS,
  MICRO_INFLUENCERS_STEPS,
  REATIVACAO_STEPS,
  URNA_EXTRA_SCRIPTS,
  URNA_STEPS,
  type StrategyTabSlug,
} from './estrategias-content';

function StepList({ title, steps }: { title: string; steps: readonly string[] }) {
  return (
    <div className="glass-card p-5 space-y-3">
      <h3 className="font-display text-xl font-semibold text-[var(--ink)]">{title}</h3>
      <ol className="space-y-2.5">
        {steps.map((step, idx) => (
          <li key={step} className="flex items-start gap-3 text-xs sm:text-sm text-[var(--ink)]">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--blush-soft)] text-xs font-semibold text-[var(--blush)]">
              {idx + 1}
            </span>
            <span className="pt-0.5 leading-relaxed">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function EstrategiasTabsView({ activeSlug }: { activeSlug: StrategyTabSlug }) {
  if (activeSlug === 'calendario-estrategico') return <CalendarioEstrategicoView />;
  if (activeSlug === 'rotina-funil') return <RotinaEFunilView />;

  if (activeSlug === 'urna') {
    const urnaCatalog = CAMPAIGN_SCRIPTS.filter((s) => s.id === 'camp-17' || s.id === 'camp-18');
    const urnaScripts = [...urnaCatalog, ...URNA_EXTRA_SCRIPTS];
    return (
      <div className="space-y-4">
        <div className="glass-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Ticket className="w-5 h-5 text-[var(--blush)]" />
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">Arte de Cupom & Urna no Estúdio Interno</h2>
              <p className="text-xs text-[var(--muted)]">Personalize seu cupom e arte da urna diretamente na Biblioteca & Estúdio.</p>
            </div>
          </div>
          <Link to="/app/biblioteca" className="btn-primary !min-h-[38px] text-xs">
            Abrir Estúdio de Cupom
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <StepList title="Estratégia da Urna em 7 Passos" steps={URNA_STEPS} />
        <div className="space-y-3">
          <h3 className="font-display text-xl font-semibold text-[var(--ink)]">4 Scripts Prontos da Urna</h3>
          {urnaScripts.map((s) => (
            <ScriptCopyCard key={s.id} title={s.title} context={s.context} template={s.template} badge="Urna" />
          ))}
        </div>
      </div>
    );
  }

  if (activeSlug === 'reativacao') {
    const recontIds = new Set(['recont-24h', 'recont-48h', 'recont-72h']);
    const recontScripts = SALES_SCRIPTS.filter((s) => recontIds.has(s.id));
    return (
      <div className="space-y-4">
        <StepList title="Reativação Estruturada em 5 Passos" steps={REATIVACAO_STEPS} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="glass-card p-4 space-y-1">
            <p className="text-xs font-semibold text-[var(--blush)]">Recontato 24h</p>
            <p className="text-xs text-[var(--muted)]">Tirar dúvida aberta com acolhimento logo após o orçamento.</p>
          </div>
          <div className="glass-card p-4 space-y-1">
            <p className="text-xs font-semibold text-[var(--gold)]">Recontato 48h</p>
            <p className="text-xs text-[var(--muted)]">Ofertar horário estratégico aberto na semana sem pressão.</p>
          </div>
          <div className="glass-card p-4 space-y-1">
            <p className="text-xs font-semibold text-[var(--sage)]">Recontato 72h</p>
            <p className="text-xs text-[var(--muted)]">Encerramento elegante deixando a porta aberta para retorno.</p>
          </div>
        </div>
        <div className="space-y-3">
          <h3 className="font-display text-xl font-semibold text-[var(--ink)]">3 Scripts de Recontato (24h / 48h / 72h)</h3>
          {recontScripts.map((s) => (
            <ScriptCopyCard key={s.id} title={s.title} context={s.context} template={s.template} badge="Recontato" />
          ))}
        </div>
      </div>
    );
  }

  if (activeSlug === 'micro-influencers') {
    const script = CAMPAIGN_SCRIPTS.find((s) => s.id === 'camp-28');
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-[var(--blush)]">
          <Users className="w-4 h-4" />
          <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">Parcerias com Micro-Influencers Locais</h2>
        </div>
        <StepList title="Execução em 6 Passos" steps={MICRO_INFLUENCERS_STEPS} />
        {script && <ScriptCopyCard title={script.title} context={script.context} template={script.template} badge="Micro-Influencer" />}
      </div>
    );
  }

  const script = CAMPAIGN_SCRIPTS.find((s) => s.id === 'camp-08');
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-[var(--gold)]">
        <Gift className="w-4 h-4" />
        <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">Dinâmica dos Envelopes Surpresa</h2>
      </div>
      <StepList title="Execução em 6 Passos" steps={ENVELOPES_STEPS} />
      {script && <ScriptCopyCard title={script.title} context={script.context} template={script.template} badge="Envelopes" />}
    </div>
  );
}
