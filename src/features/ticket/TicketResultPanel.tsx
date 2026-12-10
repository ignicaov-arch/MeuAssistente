import { useState } from 'react';
import { BookmarkPlus, Check, Copy, Sparkles } from 'lucide-react';
import type { TicketComboResult } from '../../domain/ticket-combos';

interface TicketResultPanelProps {
  mainProcedure: string;
  patientProfile: string;
  goal: string;
  combo: TicketComboResult;
  refinedPitch: string | null;
  refining: boolean;
  saving: boolean;
  onRefineWithAi: () => void;
  onSaveCombo: () => void;
}

export function TicketResultPanel({
  mainProcedure,
  patientProfile,
  goal,
  combo,
  refinedPitch,
  refining,
  saving,
  onRefineWithAi,
  onSaveCombo,
}: TicketResultPanelProps) {
  const [copied, setCopied] = useState(false);
  const activePitch = refinedPitch ?? combo.pitchScript;

  async function handleCopyPitch() {
    try {
      await navigator.clipboard.writeText(activePitch);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="glass-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--gold)] font-semibold">
            Sugestão Estratégica
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink)] mt-0.5">
            {combo.premiumComboName}
          </h2>
          <p className="text-xs text-[var(--muted)] mt-1">
            {mainProcedure} · {patientProfile} · {goal}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onRefineWithAi}
            disabled={refining}
            className="btn-gold !min-h-[40px] text-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{refining ? 'Refinando...' : 'Refinar com IA'}</span>
          </button>
          <button
            type="button"
            onClick={onSaveCombo}
            disabled={saving}
            className="btn-primary !min-h-[40px] text-xs"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            <span>{saving ? 'Salvando...' : 'Salvar combinação'}</span>
          </button>
        </div>
      </div>

      <p className="text-sm text-[var(--ink)] leading-relaxed">{combo.premiumComboDesc}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[var(--bg)] p-4 space-y-2">
          <h3 className="text-sm font-semibold text-[var(--blush)]">
            Procedimentos Complementares
          </h3>
          <ul className="space-y-1.5">
            {combo.complementary.map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs sm:text-sm text-[var(--ink)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--blush)] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-[var(--bg)] p-4 space-y-2">
          <h3 className="text-sm font-semibold text-[var(--sage)]">
            Kit Home Care Sugerido
          </h3>
          <ul className="space-y-1.5">
            {combo.homeCareKit.map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs sm:text-sm text-[var(--ink)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--sage)] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--ink)]">
            {refinedPitch ? 'Script Refinado com IA' : 'Script de Apresentação na Consulta'}
          </h3>
          <button
            type="button"
            onClick={handleCopyPitch}
            className="btn-secondary !min-h-[34px] !px-3 text-xs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[var(--sage)]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copiado' : 'Copiar'}</span>
          </button>
        </div>
        <p className="text-xs sm:text-sm leading-relaxed text-[var(--ink)]">{activePitch}</p>
      </div>
    </section>
  );
}
