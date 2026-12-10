import { useState } from 'react';
import { Check, Copy, MessageSquare, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CommercialScript } from '../../data/scripts-campaigns';
import type { StudioCategory } from '../../data/studio-templates';

interface CampanhaScriptsSectionProps {
  scripts: readonly CommercialScript[];
  studioCategories: readonly StudioCategory[];
}

export function CampanhaScriptsSection({
  scripts,
  studioCategories,
}: CampanhaScriptsSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
  };

  return (
    <>
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
            <Palette className="h-4 w-4 text-[var(--gold)]" />
            Materiais no Estúdio Interno
          </div>
          <div className="flex flex-wrap gap-2">
            {studioCategories.map((cat) => (
              <Link
                key={cat}
                to={`/biblioteca?tab=estudio&categoria=${encodeURIComponent(cat)}`}
                className="btn-gold text-xs"
              >
                <Palette className="h-3.5 w-3.5" />
                Abrir {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="glass-card p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
          <MessageSquare className="h-4 w-4 text-[var(--blush)]" />
          Scripts Prontos para Copiar
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {scripts.map((script) => {
            const isCopied = copiedId === script.id;
            return (
              <div
                key={script.id}
                className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[var(--ink)]">{script.title}</p>
                    <p className="text-[11px] text-[var(--muted)]">{script.context}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy(script.id, script.template)}
                    className="btn-secondary text-xs shrink-0 min-h-8 px-3"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--sage)]" /> Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copiar
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-[var(--ink)] bg-[var(--bg)] rounded-xl p-3 leading-relaxed">
                  {script.template}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
