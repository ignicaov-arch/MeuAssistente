import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { AppleSelect } from '../../components/AppleSelect';
import { apiFetch } from '../../lib/api-client';
import { TRUSTED_LINKS_SEED } from '../../data/trusted-links-seed';
import { LinkCard, type TrustedLink } from './LinkCard';

const CATEGORIES = [
  'Seringas',
  'Agulhas',
  'Cadeia Fria',
  'Insumos',
  'Biossegurança',
  'Mimos & Embalagens',
  'Gravação & Conteúdo',
];

export function LinksConfiaveisPage() {
  const navigate = useNavigate();
  const [links, setLinks] = useState<TrustedLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCat, setActiveCat] = useState('Todas');
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editUrl, setEditUrl] = useState('');
  const [form, setForm] = useState({ category: CATEGORIES[0], title: '', badge: 'Shopee Indicado', url: '', notes: '' });

  async function loadLinks() {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch<{ links: TrustedLink[] }>('/api/trusted-links');
      setLinks(data.links);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar links.');
      setLinks(
        TRUSTED_LINKS_SEED.map((s) => ({
          id: s.id, category: s.category, title: s.title, badge: 'Shopee Indicado',
          url: s.url, notes: s.description, is_broken: 0, updated_at: '',
        })),
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadLinks();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/api/trusted-links', {
        method: 'POST',
        body: JSON.stringify({
          category: form.category, title: form.title.trim(),
          badge: form.badge.trim() || 'Indicado', url: form.url.trim(), notes: form.notes.trim() || null,
        }),
      });
      setForm({ category: CATEGORIES[0], title: '', badge: 'Shopee Indicado', url: '', notes: '' });
      setShowAdd(false);
      await loadLinks();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao salvar link.');
    }
  }

  async function handleSaveEdit(id: string) {
    if (!editUrl.trim()) return;
    setError('');
    try {
      await apiFetch(`/api/trusted-links/${id}`, { method: 'PUT', body: JSON.stringify({ url: editUrl.trim() }) });
      setEditingId(null);
      setEditUrl('');
      await loadLinks();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao atualizar URL.');
    }
  }

  const handleDelete = async (id: string) => {
    setError('');
    try {
      await apiFetch(`/api/trusted-links/${id}`, { method: 'DELETE' });
      setLinks((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao excluir link.');
    }
  };

  const categories = ['Todas', ...Array.from(new Set(links.map((l) => l.category)))];
  const visible = activeCat === 'Todas' ? links : links.filter((l) => l.category === activeCat);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Curadoria Clínica</p>
          <h1 className="font-display text-3xl font-semibold text-[var(--ink)]">Links Confiáveis Shopee</h1>
        </div>
        <button type="button" onClick={() => setShowAdd((v) => !v)} className="btn-primary text-sm">
          <Plus width={16} height={16} />
          {showAdd ? 'Fechar formulário' : 'Adicionar link'}
        </button>
      </div>

      {error && <div className="rounded-xl border border-neutral-200 bg-neutral-100 px-4 py-3 text-sm text-neutral-900">{error}</div>}

      {showAdd && (
        <form onSubmit={handleCreate} className="glass-card p-5 grid gap-3 sm:grid-cols-2">
          <AppleSelect
            value={form.category}
            onChange={(v) => setForm({ ...form, category: v })}
            options={CATEGORIES.map((cat) => ({ value: cat, label: cat }))}
          />
          <input required placeholder="Nome do produto ou insumo" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="ui-input text-base" />
          <input required type="url" placeholder="https://shopee.com.br/..." value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="ui-input text-base" />
          <input placeholder="Selo (ex: Shopee Oficial)" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} className="ui-input text-base" />
          <input placeholder="Observação clínica (opcional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="ui-input text-base sm:col-span-2" />
          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" className="btn-primary text-sm">Salvar link confiável</button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCat(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
              activeCat === cat ? 'bg-[var(--blush)] text-white' : 'bg-white border border-[var(--hairline)] text-[var(--muted)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="glass-card p-8 text-center text-sm text-[var(--muted)]">Carregando curadoria de links...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((item) => (
            <LinkCard
              key={item.id}
              item={item}
              isEditing={editingId === item.id}
              editUrl={editUrl}
              onEditUrlChange={setEditUrl}
              onStartEdit={() => { setEditingId(item.id); setEditUrl(item.url); }}
              onCancelEdit={() => setEditingId(null)}
              onSaveEdit={() => void handleSaveEdit(item.id)}
              onDelete={() => void handleDelete(item.id)}
              onReportBroken={() => navigate(`/app/suporte?${new URLSearchParams({ brokenLinkId: item.id, title: item.title }).toString()}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
