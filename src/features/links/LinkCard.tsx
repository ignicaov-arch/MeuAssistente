import { AlertTriangle, ExternalLink, Link2, Pencil, Trash2 } from 'lucide-react';
import { sanitizeUrl } from '../../lib/safe-url';

export interface TrustedLink {
  id: string;
  category: string;
  title: string;
  badge: string;
  url: string;
  notes: string | null;
  is_broken: number;
  updated_at: string;
}

interface Props {
  item: TrustedLink;
  isEditing: boolean;
  editUrl: string;
  onEditUrlChange: (val: string) => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onDelete: () => void;
  onReportBroken: () => void;
}

export function LinkCard({
  item,
  isEditing,
  editUrl,
  onEditUrlChange,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onDelete,
  onReportBroken,
}: Props) {
  return (
    <div className="glass-card p-5 flex flex-col justify-between gap-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--blush)]">{item.category}</span>
          <span className="rounded-full bg-[var(--blush-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink)]">{item.badge}</span>
        </div>
        <h2 className="text-base font-semibold text-[var(--ink)] flex items-start gap-2">
          <Link2 width={16} height={16} className="mt-1 shrink-0 text-[var(--blush)]" />
          <span>{item.title}</span>
        </h2>
        {item.notes && <p className="text-xs text-[var(--muted)]">{item.notes}</p>}
      </div>

      {isEditing ? (
        <div className="flex gap-2">
          <input type="url" value={editUrl} onChange={(e) => onEditUrlChange(e.target.value)} className="ui-input text-base" placeholder="Nova URL Shopee" />
          <button type="button" onClick={onSaveEdit} className="btn-primary text-xs px-3 min-h-[36px]">Salvar</button>
          <button type="button" onClick={onCancelEdit} className="text-xs text-[var(--muted)] px-2 min-h-[36px]">Cancelar</button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--hairline)]">
          <a href={sanitizeUrl(item.url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--blush)] hover:underline">
            Abrir na Shopee <ExternalLink width={13} height={13} />
          </a>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onReportBroken} className="inline-flex items-center gap-1 text-xs text-amber-700 hover:underline min-h-[36px]">
              <AlertTriangle width={13} height={13} /> Reportar link quebrado
            </button>
            <button type="button" onClick={onStartEdit} aria-label="Editar URL" className="p-1.5 rounded-lg text-[var(--muted)] hover:bg-[var(--bg)]">
              <Pencil width={14} height={14} />
            </button>
            <button type="button" onClick={onDelete} aria-label="Excluir link" className="p-1.5 rounded-lg text-red-600 hover:bg-neutral-100">
              <Trash2 width={14} height={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
