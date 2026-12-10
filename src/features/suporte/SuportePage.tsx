import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link2, Plus } from 'lucide-react';
import { apiFetch } from '../../lib/api-client';
import { NewTicketForm, type NewTicketFormState } from './NewTicketForm';
import {
  TicketDetailPanel,
  type SupportTicket,
  type ThreadMessage,
  type TicketStatus,
} from './TicketDetailPanel';

const STATUS_LABEL: Record<TicketStatus, string> = {
  open: 'Aberto',
  in_progress: 'Em atendimento',
  resolved: 'Resolvido',
};

export function SuportePage() {
  const [searchParams] = useSearchParams();
  const brokenLinkId = searchParams.get('brokenLinkId');
  const brokenTitle = searchParams.get('title');

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [filter, setFilter] = useState<'all' | TicketStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messagesMap, setMessagesMap] = useState<Record<string, ThreadMessage[]>>({});
  const [replyBody, setReplyBody] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showNew, setShowNew] = useState(Boolean(brokenLinkId));
  const [form, setForm] = useState<NewTicketFormState>({
    category: brokenLinkId ? 'link_quebrado' : 'geral',
    subject: brokenTitle ? `Link quebrado: ${brokenTitle}` : '',
    description: brokenLinkId ? `O link do produto "${brokenTitle ?? brokenLinkId}" está indisponível ou quebrado.` : '',
    priority: 'normal',
    trustedLinkId: brokenLinkId,
  });

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch<{ tickets: SupportTicket[] }>('/api/support/tickets');
      setTickets(data.tickets);
      setSelectedId((prev) => prev ?? (data.tickets[0]?.id ?? null));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar chamados.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  async function handleCreateTicket(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const res = await apiFetch<{ id: string }>('/api/support/tickets', {
        method: 'POST',
        body: JSON.stringify({
          category: form.category, subject: form.subject.trim(), description: form.description.trim(),
          priority: form.priority, trustedLinkId: form.trustedLinkId || null,
        }),
      });
      setShowNew(false);
      setForm({ category: 'geral', subject: '', description: '', priority: 'normal', trustedLinkId: null });
      await loadTickets();
      setSelectedId(res.id);
    } catch (err) { setError(err instanceof Error ? err.message : 'Erro ao abrir chamado.'); }
  }

  async function handleStatusChange(id: string, status: TicketStatus) {
    setError('');
    try {
      await apiFetch(`/api/support/tickets/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    } catch (err) { setError(err instanceof Error ? err.message : 'Falha ao atualizar status.'); }
  }

  async function handleUpdateBrokenLink(e: FormEvent, ticket: SupportTicket) {
    e.preventDefault();
    if (!ticket.trusted_link_id || !newUrl.trim()) return;
    setError('');
    try {
      const cleanUrl = newUrl.trim();
      await apiFetch(`/api/trusted-links/${ticket.trusted_link_id}`, { method: 'PUT', body: JSON.stringify({ url: cleanUrl }) });
      await apiFetch(`/api/support/tickets/${ticket.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'resolved', updatedLinkUrl: cleanUrl }) });
      setNewUrl('');
      await loadTickets();
    } catch (err) { setError(err instanceof Error ? err.message : 'Falha ao atualizar URL do produto.'); }
  }

  async function handleReply(e: FormEvent, ticketId: string) {
    e.preventDefault();
    if (!replyBody.trim()) return;
    setError('');
    try {
      const body = replyBody.trim();
      await apiFetch(`/api/support/tickets/${ticketId}/messages`, { method: 'POST', body: JSON.stringify({ body, senderRole: 'user' }) });
      const msg: ThreadMessage = { id: crypto.randomUUID(), sender_role: 'user', body, created_at: new Date().toISOString() };
      setMessagesMap((prev) => ({ ...prev, [ticketId]: [...(prev[ticketId] ?? []), msg] }));
      setReplyBody('');
    } catch (err) { setError(err instanceof Error ? err.message : 'Falha ao enviar resposta.'); }
  }

  const visible = filter === 'all' ? tickets : tickets.filter((t) => t.status === filter);
  const active = tickets.find((t) => t.id === selectedId) ?? visible[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Central de Atendimento</p>
          <h1 className="font-display text-3xl font-semibold text-[var(--ink)]">Suporte & Links</h1>
        </div>
        <button type="button" onClick={() => setShowNew((v) => !v)} className="btn-primary text-sm">
          <Plus width={16} height={16} />
          {showNew ? 'Fechar chamado' : 'Novo chamado'}
        </button>
      </div>

      {error && <div className="rounded-xl border border-neutral-200 bg-neutral-100 px-4 py-3 text-sm text-neutral-900">{error}</div>}
      {showNew && <NewTicketForm form={form} onChange={setForm} onSubmit={handleCreateTicket} />}

      <div className="flex flex-wrap gap-2">
        {(['all', 'open', 'in_progress', 'resolved'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium ${
              filter === st ? 'bg-[var(--blush)] text-white' : 'bg-white border border-[var(--hairline)] text-[var(--muted)]'
            }`}
          >
            {st === 'all' ? 'Todos' : STATUS_LABEL[st]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="glass-card p-8 text-center text-sm text-[var(--muted)]">Carregando chamados...</div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-2.5">
            {visible.length === 0 ? (
              <div className="glass-card p-6 text-sm text-[var(--muted)]">Nenhum chamado nesta fila.</div>
            ) : (
              visible.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedId(t.id)}
                  className={`w-full text-left glass-card p-4 transition ${active?.id === t.id ? 'ring-2 ring-[var(--blush)]' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[var(--blush)]">{STATUS_LABEL[t.status]}</span>
                    {t.trusted_link_id && <Link2 width={13} height={13} className="text-amber-600" />}
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[var(--ink)] line-clamp-1">{t.subject}</p>
                  <p className="mt-0.5 text-xs text-[var(--muted)] line-clamp-2">{t.description}</p>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-3">
            {active ? (
              <TicketDetailPanel
                ticket={active}
                messages={messagesMap[active.id] ?? []}
                newUrl={newUrl}
                replyBody={replyBody}
                onNewUrlChange={setNewUrl}
                onReplyBodyChange={setReplyBody}
                onStatusChange={(s) => void handleStatusChange(active.id, s)}
                onUpdateBrokenLink={(e) => void handleUpdateBrokenLink(e, active)}
                onReply={(e) => void handleReply(e, active.id)}
              />
            ) : (
              <div className="glass-card p-8 text-center text-sm text-[var(--muted)]">Selecione um chamado para visualizar.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
