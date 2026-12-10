import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Save } from 'lucide-react';
import { CLINIC_PROCEDURES_CATALOG } from '../../../data/toxina-catalog';
import { apiFetch } from '../../../lib/api-client';
import { ToxinaHeader } from '../components/ToxinaHeader';

interface SavedProcRow {
  id: string;
  category: string;
  name: string;
  enabled: number;
  price_cents: number;
  is_custom: number;
}

interface ProcState {
  id: string;
  category: string;
  name: string;
  enabled: boolean;
  priceReais: string;
  isCustom: boolean;
  hint?: string;
}

const CATEGORIES = [
  'Toxina Botulínica',
  'Preenchimentos',
  'Bioestimuladores & Fios',
  'Pele & Tecnologias',
  'Corporal & Capilar',
] as const;

function parseMinPrice(range: string): string {
  const m = range.replace(/\./g, '').match(/\d+/);
  return m ? m[0] : '0';
}

export function ProcedimentosPage() {
  const [items, setItems] = useState<ProcState[]>([]);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<string>(CATEGORIES[0]);
  const [newPrice, setNewPrice] = useState('800');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadProcedures = async () => {
    const res = await apiFetch<{ procedures: SavedProcRow[] }>('/api/toxina/procedures');
    const savedMap = new Map(res.procedures.map((p) => [p.id, p]));
    const base: ProcState[] = CLINIC_PROCEDURES_CATALOG.map((cat) => {
      const saved = savedMap.get(cat.id);
      return {
        id: cat.id,
        category: cat.category,
        name: cat.name,
        enabled: saved ? saved.enabled === 1 : true,
        priceReais: saved ? (saved.price_cents / 100).toFixed(0) : parseMinPrice(cat.suggestedPriceRange),
        isCustom: false,
        hint: cat.suggestedPriceRange,
      };
    });
    const custom = res.procedures
      .filter((p) => p.is_custom === 1 && !CLINIC_PROCEDURES_CATALOG.some((c) => c.id === p.id))
      .map((p) => ({
        id: p.id, category: p.category, name: p.name, enabled: p.enabled === 1,
        priceReais: (p.price_cents / 100).toFixed(0), isCustom: true,
      }));
    setItems([...base, ...custom]);
  };

  useEffect(() => {
    void loadProcedures().catch(() => setFeedback('Erro ao carregar catálogo de procedimentos.'));
  }, []);

  const saveItem = async (item: ProcState) => {
    const priceCents = Math.max(0, Math.round((Number(item.priceReais) || 0) * 100));
    await apiFetch(`/api/toxina/procedures/${item.id}`, {
      method: 'PUT',
      body: JSON.stringify({ category: item.category, name: item.name, enabled: item.enabled, priceCents, isCustom: item.isCustom }),
    });
    setFeedback(`Salvo: ${item.name}`);
  };

  const handleToggle = (item: ProcState) => {
    const updated = { ...item, enabled: !item.enabled };
    setItems((prev) => prev.map((x) => (x.id === item.id ? updated : x)));
    void saveItem(updated);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const priceCents = Math.max(0, Math.round((Number(newPrice) || 0) * 100));
    await apiFetch('/api/toxina/procedures', {
      method: 'POST',
      body: JSON.stringify({ category: newCategory, name: newName.trim(), enabled: true, priceCents, isCustom: true }),
    });
    setNewName('');
    setFeedback('Procedimento personalizado adicionado.');
    await loadProcedures();
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      <ToxinaHeader title="Catálogo de Procedimentos da Clínica" subtitle="26 procedimentos em 5 categorias para cruzar oportunidades e precificação." />
      {feedback ? <p className="mb-4 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-sm text-stone-800">{feedback}</p> : null}

      <form onSubmit={handleCreate} className="mb-6 grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-[1fr_220px_130px_auto]">
        <input type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Novo procedimento personalizado" className="rounded-xl border border-stone-300 px-3 py-2 text-base" />
        <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="rounded-xl border border-stone-300 px-3 py-2 text-base">
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input type="number" min="0" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="R$" className="rounded-xl border border-stone-300 px-3 py-2 text-base" />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800">
          <Plus className="h-4 w-4" aria-hidden="true" /> Adicionar
        </button>
      </form>

      <div className="space-y-5">
        {CATEGORIES.map((category) => {
          const group = items.filter((i) => i.category === category);
          if (group.length === 0) return null;
          return (
            <div key={category} className="rounded-2xl border border-stone-200 bg-white p-4">
              <h2 className="mb-3 font-serif text-lg font-semibold text-stone-900">{category}</h2>
              <div className="divide-y divide-stone-100">
                {group.map((item) => (
                  <div key={item.id} className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-medium text-stone-900">{item.name}</p>
                      {item.hint ? <p className="text-xs text-stone-500">Faixa sugerida: {item.hint}</p> : null}
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-stone-700">
                        <input type="checkbox" checked={item.enabled} onChange={() => handleToggle(item)} className="h-4 w-4 rounded border-stone-300 text-rose-700" />
                        <span>Eu ofereço</span>
                      </label>
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-stone-500">R$</span>
                        <input
                          type="number"
                          min="0"
                          value={item.priceReais}
                          onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, priceReais: e.target.value } : x)))}
                          className="w-24 rounded-lg border border-stone-300 px-2 py-1 text-base"
                        />
                        <button type="button" onClick={() => void saveItem(item)} aria-label={`Salvar ${item.name}`} className="rounded-lg border border-stone-300 p-1.5 text-stone-700 hover:bg-stone-100">
                          <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
