import { useState } from 'react';
import { ArrowLeft, ChevronDown, Crown, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CAMPAIGN_SCRIPTS } from '../../data/scripts-campaigns';
import { SALES_SCRIPTS } from '../../data/scripts-sales';
import { VIP_GROUP_GUIDE } from '../../data/strategies-catalog';
import { ScriptCopyCard } from './ScriptCopyCard';

interface ExpandableGuide {
  id: string;
  title: string;
  subtitle: string;
  bullets: readonly string[];
}

const VIP_EXPANDABLE_GUIDES: readonly ExpandableGuide[] = [
  {
    id: 'iniciar',
    title: 'Como iniciar o Grupo VIP',
    subtitle: VIP_GROUP_GUIDE.threeGuides[0]?.description ?? '',
    bullets: [
      'Crie um grupo silenciado (somente admins enviam mensagens) para manter elegância e zero ruído.',
      'Defina nome claro com posicionamento clínico e foto de perfil alinhada à identidade da clínica.',
      'Convide primeiro suas pacientes recorrentes e aniversariantes com mensagem 1-a-1 explicando os benefícios.',
      'Fixe a mensagem de boas-vindas com regras simples: frequência semanal e atendimento de dúvidas no privado.',
    ],
  },
  {
    id: 'manter',
    title: 'Como manter ativo sem cansar',
    subtitle: VIP_GROUP_GUIDE.threeGuides[1]?.description ?? '',
    bullets: [
      'Respeite a proporção 70/30: a cada 3 mensagens, pelo menos 2 devem ser conteúdo educativo ou bastidores.',
      'Segunda-feira: dica rápida de skincare ou preparo pré-procedimento.',
      'Quarta-feira: bastidor de atendimento, curiosidade clínica ou enquete de interesse.',
      'Sexta-feira: abertura de oportunidade relâmpago ou lembrete de horários da semana seguinte.',
    ],
  },
  {
    id: 'vender',
    title: 'Como vender sem parecer insistente',
    subtitle: VIP_GROUP_GUIDE.threeGuides[2]?.description ?? '',
    bullets: [
      'Entregue contexto clínico antes do preço: explique para quem o protocolo é indicado e qual dor resolve.',
      'Libere vagas com 24h de antecedência em relação ao Instagram aberto para gerar exclusividade real.',
      'Use chamada para o privado ("Me chame no privado para avaliarmos seu caso") em vez de preço seco.',
      'Feche o ciclo com escassez verdadeira de horários e agradeça no grupo quando as vagas preencherem.',
    ],
  },
];

export function GrupoVipPage() {
  const [openGuideId, setOpenGuideId] = useState<string>('iniciar');

  const vipScripts = CAMPAIGN_SCRIPTS.filter((s) => s.category === 'Grupo VIP');
  const birthdayGroupScript = SALES_SCRIPTS.find((s) => s.id === 'aniv-02');
  const allVipScripts = birthdayGroupScript ? [...vipScripts, birthdayGroupScript] : vipScripts;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="space-y-2">
        <Link
          to="/app/estrategias"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar para Estratégias
        </Link>
        <p className="text-xs uppercase tracking-widest text-[var(--muted)]">
          Comunidade & Recorrência
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Grupo VIP - Método 70/30
        </h1>
      </div>

      <section className="glass-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold)]">
              <Crown className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
                {VIP_GROUP_GUIDE.ratioRule}
              </h2>
              <p className="text-xs text-[var(--muted)]">Equilíbrio entre valor clínico e oferta exclusiva</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sage-soft)] px-3 py-1 text-xs font-medium text-[var(--sage)]">
            <ShieldCheck className="w-3.5 h-3.5" />
            70% Valor / 30% Oferta
          </span>
        </div>

        <p className="text-sm text-[var(--ink)] leading-relaxed">{VIP_GROUP_GUIDE.explanation}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="rounded-2xl bg-[var(--sage-soft)]/70 p-4 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sage)]">70% Conteúdo de Valor</p>
            <p className="text-xs text-[var(--ink)] leading-relaxed">
              Dicas de cuidados, mitos e verdades, bastidores da clínica, enquetes e orientações sazonais.
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--blush-soft)]/70 p-4 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--blush)]">30% Oferta Estruturada</p>
            <p className="text-xs text-[var(--ink)] leading-relaxed">
              Abertura antecipada de campanhas, vagas remanescentes da semana e combos exclusivos de retorno.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--blush)]" />
          <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
            3 Guias Práticos de Execução
          </h2>
        </div>

        <div className="space-y-2.5">
          {VIP_EXPANDABLE_GUIDES.map((guide) => {
            const isOpen = openGuideId === guide.id;
            return (
              <div key={guide.id} className="glass-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenGuideId(isOpen ? '' : guide.id)}
                  className="w-full flex items-center justify-between gap-4 p-4 sm:p-5 text-left cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <div>
                    <h3 className="text-sm sm:text-base font-semibold text-[var(--ink)]">{guide.title}</h3>
                    <p className="text-xs text-[var(--muted)] mt-0.5">{guide.subtitle}</p>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-[var(--muted)] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[var(--hairline)] px-4 sm:px-5 py-4 bg-[var(--surface)]/60">
                    <ul className="space-y-2">
                      {guide.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--ink)]">
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--blush)] shrink-0" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
          Scripts Prontos para o Grupo VIP
        </h2>
        <div className="grid grid-cols-1 gap-3">
          {allVipScripts.map((script) => (
            <ScriptCopyCard
              key={script.id}
              title={script.title}
              context={script.context}
              template={script.template}
              badge={script.id === 'aniv-02' ? 'Aniversariantes' : 'Grupo VIP'}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
