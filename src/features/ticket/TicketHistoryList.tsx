import { Trash2 } from 'lucide-react';
import type { TicketComboResult } from '../../domain/ticket-combos';

export interface SavedTicketCombo {
  id: string;
  main_procedure: string;
  patient_profile: string;
  goal: string;
  result_json: string;
  created_at: string;
}

interface ParsedSavedPayload extends Partial<TicketComboResult> {
  refinedPitch?: string | null;
}

interface TicketHistoryListProps {
  items: readonly SavedTicketCombo[];
  loading: boolean;
  deletingId: string | null;
  onSelect: (item: SavedTicketCombo) => void;
  onDelete: (id: string) => void;
}

function parseComboMeta(resultJson: string): ParsedSavedPayload {
  try {
    return JSON.parse(resultJson) as ParsedSavedPayload;
  } catch {
    return {};
  }
}

export function TicketHistoryList({
  items,
  loading,
  deletingId,
  onSelect,
  onDelete,
}: TicketHistoryListProps) {
  return (
    <section className="glass-card p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
          Histórico de Combinações Salvas
        </h2>
        <span className="text-xs text-[var(--muted)]">{items.length} salvo(s)</span>
      </div>

      {loading ? (
        <p className="text-xs text-[var(--muted)]">Carregando histórico...</p>
      ) : items.length === 0 ? (
        <p className="text-xs text-[var(--muted)]">
          Nenhuma combinação salva ainda. Monte um protocolo acima e clique em "Salvar combinação".
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => {
            const meta = parseComboMeta(item.result_json);
            const dateStr = new Date(item.created_at).toLocaleDateString('pt-BR');
            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-3.5"
              >
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="text-left flex-1 min-w-[200px] cursor-pointer"
                >
                  <p className="text-sm font-semibold text-[var(--ink)]">
                    {meta.premiumComboName || item.main_procedure}
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-0.5">
                    {item.main_procedure} · {item.patient_profile} · {item.goal} · {dateStr}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  disabled={deletingId === item.id}
                  className="btn-secondary !min-h-[36px] !px-3 text-xs text-neutral-900"
                  aria-label={`Excluir combinação ${item.main_procedure}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{deletingId === item.id ? 'Excluindo...' : 'Excluir'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
