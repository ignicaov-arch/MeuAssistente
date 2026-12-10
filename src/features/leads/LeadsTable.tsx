import { MessageCircle } from 'lucide-react';
import { sanitizeUrl } from '../../lib/safe-url';

export type FunnelStage = 'novo' | 'contato' | 'agendado' | 'convertido' | 'arquivado';

export interface LeadRow {
  id: string;
  lead_name: string;
  whatsapp: string;
  state_uf: string;
  profession: string;
  main_difficulty: string;
  desired_offer: string;
  funnel_stage: FunnelStage;
  answers_json: string;
  created_at: string;
}

const STAGES: Array<{ value: FunnelStage; label: string }> = [
  { value: 'novo', label: 'Novo' },
  { value: 'contato', label: 'Contatado' },
  { value: 'agendado', label: 'Agendado' },
  { value: 'convertido', label: 'Convertido' },
  { value: 'arquivado', label: 'Arquivado' },
];

interface Props {
  leads: LeadRow[];
  loading: boolean;
  publicUrl: string;
  onStageChange: (id: string, stage: FunnelStage) => void;
}

export function LeadsTable({ leads, loading, publicUrl, onStageChange }: Props) {
  if (loading) {
    return <div className="glass-card p-8 text-center text-sm text-[var(--muted)]">Carregando leads...</div>;
  }
  if (leads.length === 0) {
    return (
      <div className="glass-card p-8 text-center text-sm text-[var(--muted)]">
        Nenhum lead captado ainda. Compartilhe {publicUrl}
      </div>
    );
  }

  return (
    <div className="glass-card overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-[var(--hairline)] text-[var(--muted)]">
          <tr>
            <th className="p-3.5">Lead</th>
            <th className="p-3.5">Formação / UF</th>
            <th className="p-3.5">Maior Dificuldade</th>
            <th className="p-3.5">Oferta</th>
            <th className="p-3.5">Etapa</th>
            <th className="p-3.5 text-right">Ação</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--hairline)]">
          {leads.map((l) => {
            const digits = l.whatsapp.replace(/\D/g, '');
            const waUrl = `https://wa.me/${digits.startsWith('55') ? digits : `55${digits}`}`;
            return (
              <tr key={l.id} className="hover:bg-[var(--bg)]/50">
                <td className="p-3.5 font-medium text-[var(--ink)]">{l.lead_name}</td>
                <td className="p-3.5 text-[var(--muted)]">{l.profession} ({l.state_uf})</td>
                <td className="p-3.5 text-[var(--muted)]">{l.main_difficulty}</td>
                <td className="p-3.5 text-[var(--muted)]">{l.desired_offer}</td>
                <td className="p-3.5">
                  <select
                    value={l.funnel_stage}
                    onChange={(e) => onStageChange(l.id, e.target.value as FunnelStage)}
                    className="ui-input text-base py-1 min-h-[34px]"
                  >
                    {STAGES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3.5 text-right">
                  <a href={sanitizeUrl(waUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-3 py-1.5 font-medium hover:bg-emerald-700">
                    <MessageCircle width={13} height={13} /> WhatsApp
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
