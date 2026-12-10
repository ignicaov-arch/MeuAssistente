import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Layers } from 'lucide-react';
import type { CampaignEntry } from '../../data/campaigns-types';

interface CampanhaProtocolSectionProps {
  phases: CampaignEntry['phases'];
  checklist: CampaignEntry['checklist'];
}

export function CampanhaProtocolSection({
  phases,
  checklist,
}: CampanhaProtocolSectionProps) {
  const [protocolOpen, setProtocolOpen] = useState(true);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  return (
    <section className="glass-card p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
          <Layers className="h-4 w-4 text-[var(--blush)]" />
          Protocolo de Execução &amp; Ideias de Conteúdo
        </div>
        <button
          type="button"
          onClick={() => setProtocolOpen((prev) => !prev)}
          className="btn-secondary text-xs"
          aria-expanded={protocolOpen}
        >
          {protocolOpen ? (
            <>
              Recolher <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Expandir <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      {protocolOpen && (
        <div className="grid gap-4 lg:grid-cols-2 pt-2 border-t border-[var(--hairline)]">
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Fases &amp; Ideias de Conteúdo
            </h2>
            {phases.map((p) => (
              <div key={p.phase} className="rounded-xl bg-[var(--bg)] p-3 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink)]">
                  <span>{p.phase}</span>
                  <span className="text-[var(--blush)]">Dias {p.days}</span>
                </div>
                <p className="text-xs text-[var(--muted)]">{p.focus}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Checklist Operacional
            </h2>
            {checklist.map((item, idx) => {
              const done = Boolean(checkedItems[idx]);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  className="w-full text-left rounded-xl bg-[var(--bg)] p-3 flex items-start gap-2.5 cursor-pointer hover:bg-[var(--blush-soft)]/50 transition-colors"
                >
                  <span
                    className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center shrink-0 ${
                      done
                        ? 'bg-[var(--sage)] border-[var(--sage)] text-white'
                        : 'border-[var(--muted)]/40 bg-white'
                    }`}
                  >
                    {done && <Check className="h-3 w-3" />}
                  </span>
                  <span
                    className={`text-xs leading-relaxed ${
                      done ? 'line-through text-[var(--muted)]' : 'text-[var(--ink)]'
                    }`}
                  >
                    {item}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
