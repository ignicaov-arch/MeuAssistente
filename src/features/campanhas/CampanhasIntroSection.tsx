import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Layers,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { STRATEGY_INTRODUCTION } from '../../data/strategies-catalog';

const THREE_FUNCTIONS = [
  {
    key: 'Captação',
    detail: STRATEGY_INTRODUCTION.threeFunctions[0],
  },
  {
    key: 'Conversão',
    detail: STRATEGY_INTRODUCTION.threeFunctions[2],
  },
  {
    key: 'Reativação',
    detail: STRATEGY_INTRODUCTION.threeFunctions[1],
  },
] as const;

const PREP_STEPS = [
  'Defina meta clara de atendimentos e teto de vagas para preservar sua margem.',
  'Gere vouchers, tags e cartões no Estúdio Interno antes de abrir a agenda.',
  'Segmente a lista de retorno (4–6 meses) e alinhe a cadência 70/30 no Grupo VIP.',
] as const;

export function CampanhasIntroSection() {
  const [expanded, setExpanded] = useState(true);

  return (
    <section className="glass-card p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-[var(--blush)]">
            <Sparkles className="h-3.5 w-3.5" />
            Metodologia de Campanhas Clínicas
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
            Estratégia antes da oferta
          </h2>
          <p className="text-sm text-[var(--muted)] leading-relaxed">
            Toda campanha bem feita ajuda a atrair novas clientes, reativar pacientes antigas e
            elevar o ticket médio sem depender de guerra de preços.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="btn-secondary text-xs sm:text-sm shrink-0"
          aria-expanded={expanded}
        >
          {expanded ? (
            <>
              Recolher guia <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              Ver metodologia completa <ChevronDown className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="space-y-5 pt-2 border-t border-[var(--hairline)]">
          <div className="grid gap-3 md:grid-cols-3">
            {THREE_FUNCTIONS.map((item) => (
              <div
                key={item.key}
                className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-4 space-y-1.5"
              >
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--blush)]">
                  <Target className="h-3.5 w-3.5" />
                  {item.key}
                </div>
                <p className="text-sm text-[var(--ink)] leading-snug">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
                <Layers className="h-4 w-4 text-[var(--gold)]" />
                Promoção vs. Campanha
              </div>
              <div className="space-y-2.5">
                {STRATEGY_INTRODUCTION.promoVsCampaign.map((row) => (
                  <div
                    key={row.aspect}
                    className="rounded-xl bg-[var(--bg)] p-3 text-xs space-y-1"
                  >
                    <p className="font-semibold text-[var(--ink)]">{row.aspect}</p>
                    <p className="text-[var(--muted)]">
                      <span className="font-medium text-[var(--ink)]">Promoção:</span>{' '}
                      {row.promotion}
                    </p>
                    <p className="text-[var(--sage)]">
                      <span className="font-medium">Campanha:</span> {row.campaign}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
                  <ShieldCheck className="h-4 w-4 text-[var(--sage)]" />
                  Importância do Posicionamento &amp; Como Preparar
                </div>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  Posicionamento sólido protege sua autoridade clínica: a paciente escolhe pelo
                  cuidado, segurança e resultado natural - não apenas pelo menor valor.
                </p>
                <ul className="space-y-1.5 pt-1">
                  {PREP_STEPS.map((step) => (
                    <li key={step} className="text-xs text-[var(--ink)] flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--blush)] shrink-0" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[var(--gold)]/30 bg-[var(--gold-soft)] p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
                  <Lightbulb className="h-4 w-4" />
                  Dica de Ouro (7 a 15 dias)
                </div>
                <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
                  {STRATEGY_INTRODUCTION.goldenTip}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
              <Compass className="h-4 w-4 text-[var(--blush)]" />
              3 Passos para uma Campanha de Sucesso
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {STRATEGY_INTRODUCTION.threeSteps.map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-4 space-y-1"
                >
                  <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-[var(--blush-soft)] text-xs font-semibold text-[var(--blush)]">
                    {s.step}
                  </span>
                  <h3 className="text-sm font-semibold text-[var(--ink)] pt-1">{s.title}</h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
