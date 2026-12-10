import { useMemo } from 'react';
import { ArrowLeft, Calendar, Gift, Sparkles, Target, Users } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CampanhaProtocolSection } from './CampanhaProtocolSection';
import { CampanhaScriptsSection } from './CampanhaScriptsSection';
import {
  ALL_CAMPAIGNS,
  getCampaignScripts,
  getCampaignStudioCategories,
} from './campanha-detail-data';

export function CampanhaDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const campaign = ALL_CAMPAIGNS.find((c) => c.id === slug) ?? null;

  const scripts = useMemo(
    () => (campaign ? getCampaignScripts(campaign) : []),
    [campaign],
  );

  if (!campaign) {
    return (
      <div className="glass-card p-6 max-w-xl space-y-4">
        <h1 className="font-display text-2xl font-semibold text-[var(--ink)]">
          Campanha não encontrada
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Verifique o endereço ou retorne para a lista completa das 11 campanhas do ano.
        </p>
        <Link to="/app/campanhas" className="btn-primary text-sm">
          <ArrowLeft className="h-4 w-4" />
          Voltar para Campanhas
        </Link>
      </div>
    );
  }

  const studioCategories = getCampaignStudioCategories(campaign.id);
  const strategicBlocks = [
    { label: 'Captação', text: `Atrair ${campaign.targetAudience}` },
    { label: 'Conversão', text: campaign.offerIdea },
    {
      label: 'Reativação',
      text:
        campaign.phases[campaign.phases.length - 1]?.focus ??
        'Recontato 24h/48h/72h para leads e pacientes sem retorno recente.',
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/app/campanhas" className="btn-secondary text-xs sm:text-sm">
          <ArrowLeft className="h-4 w-4" />
          Todas as Campanhas
        </Link>
        <Link to="/app/agenda" className="btn-primary text-xs sm:text-sm">
          <Calendar className="h-4 w-4" />
          Abrir na Agenda
        </Link>
      </div>

      <header className="glass-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--blush-soft)] px-3 py-1 text-xs font-semibold text-[var(--blush)]">
            {campaign.monthLabel}
          </span>
          <span className="text-xs text-[var(--muted)]">{campaign.theme}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          {campaign.title}
        </h1>
        <div className="grid gap-3 md:grid-cols-3 pt-2">
          <div className="rounded-2xl bg-[var(--bg)] p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--blush)]">
              <Target className="h-3.5 w-3.5" /> Objetivo
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink)]">{campaign.objective}</p>
          </div>
          <div className="rounded-2xl bg-[var(--bg)] p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--gold)]">
              <Users className="h-3.5 w-3.5" /> Dor / Público-alvo
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink)]">{campaign.targetAudience}</p>
          </div>
          <div className="rounded-2xl bg-[var(--bg)] p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--sage)]">
              <Gift className="h-3.5 w-3.5" /> Oferta Estratégica
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink)]">{campaign.offerIdea}</p>
          </div>
        </div>
      </header>

      <section className="grid gap-3 md:grid-cols-3">
        {strategicBlocks.map((block) => (
          <div key={block.label} className="glass-card p-4 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--blush)]">
              <Sparkles className="h-3.5 w-3.5" />
              {block.label}
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">{block.text}</p>
          </div>
        ))}
      </section>

      <CampanhaProtocolSection phases={campaign.phases} checklist={campaign.checklist} />
      <CampanhaScriptsSection scripts={scripts} studioCategories={studioCategories} />
    </div>
  );
}
