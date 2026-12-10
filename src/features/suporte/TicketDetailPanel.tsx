import { type FormEvent } from 'react';
import { CheckCircle2, LifeBuoy, MessageSquare, Send } from 'lucide-react';
import { AppleSelect } from '../../components/AppleSelect';

export type TicketStatus = 'open' | 'in_progress' | 'resolved';

export interface SupportTicket {
  id: string;
  category: string;
  subject: string;
  description: string;
  priority: 'low' | 'normal' | 'high';
  status: TicketStatus;
  trusted_link_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ThreadMessage {
  id: string;
  sender_role: 'user' | 'support';
  body: string;
  created_at: string;
}

interface Props {
  ticket: SupportTicket;
  messages: ThreadMessage[];
  newUrl: string;
  replyBody: string;
  onNewUrlChange: (val: string) => void;
  onReplyBodyChange: (val: string) => void;
  onStatusChange: (status: TicketStatus) => void;
  onUpdateBrokenLink: (e: FormEvent) => void;
  onReply: (e: FormEvent) => void;
}

export function TicketDetailPanel({
  ticket,
  messages,
  newUrl,
  replyBody,
  onNewUrlChange,
  onReplyBodyChange,
  onStatusChange,
  onUpdateBrokenLink,
  onReply,
}: Props) {
  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--hairline)] pb-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--ink)] flex items-center gap-2">
            <LifeBuoy width={18} height={18} className="text-[var(--blush)]" />
            {ticket.subject}
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">{ticket.description}</p>
        </div>
        <AppleSelect
          value={ticket.status}
          onChange={(v) => onStatusChange(v as TicketStatus)}
          size="compact"
          className="min-w-[160px]"
          options={[
            { value: 'open', label: 'Aberto' },
            { value: 'in_progress', label: 'Em atendimento' },
            { value: 'resolved', label: 'Resolvido' },
          ]}
        />
      </div>

      {ticket.trusted_link_id && ticket.status !== 'resolved' && (
        <form onSubmit={onUpdateBrokenLink} className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2">
          <p className="text-xs font-semibold text-amber-900">Atualizar URL do produto vinculado</p>
          <div className="flex flex-wrap gap-2">
            <input type="url" required placeholder="https://shopee.com.br/..." value={newUrl} onChange={(e) => onNewUrlChange(e.target.value)} className="ui-input text-base flex-1" />
            <button type="submit" className="btn-primary text-xs min-h-[36px]">
              <CheckCircle2 width={14} height={14} /> Atualizar URL e resolver
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2 max-h-60 overflow-y-auto">
        {messages.map((m) => (
          <div key={m.id} className="rounded-xl bg-[var(--bg)] p-3 text-xs">
            <span className="font-semibold text-[var(--ink)]">{m.sender_role === 'user' ? 'Você' : 'Suporte'}: </span>
            <span className="text-[var(--muted)]">{m.body}</span>
          </div>
        ))}
        {messages.length === 0 && (
          <p className="text-xs text-[var(--muted)] flex items-center gap-1.5">
            <MessageSquare width={13} height={13} /> Nenhuma resposta adicional registrada nesta sessão.
          </p>
        )}
      </div>

      <form onSubmit={onReply} className="flex gap-2">
        <input placeholder="Escrever resposta no chamado..." value={replyBody} onChange={(e) => onReplyBodyChange(e.target.value)} className="ui-input text-base flex-1" />
        <button type="submit" className="btn-primary text-xs min-h-[36px]">
          <Send width={14} height={14} /> Enviar
        </button>
      </form>
    </div>
  );
}
