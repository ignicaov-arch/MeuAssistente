import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, FileText, Plus, Search, ShieldAlert, Sparkles, Trash2 } from 'lucide-react';
import { apiFetch } from '../../../lib/api-client';
import { ToxinaHeader } from '../components/ToxinaHeader';

interface AnamnesisListItem {
  id: string;
  patient_name: string;
  payload_json: string;
  alerts_json: string;
  opportunities_json: string;
  image_social_authorized: number;
  created_at: string;
}

interface ParsedAlerts {
  redAlerts?: string[];
  yellowAlerts?: string[];
}

function parseAlerts(raw: string): { red: number; yellow: number } {
  try {
    const parsed = JSON.parse(raw) as ParsedAlerts | string[];
    if (Array.isArray(parsed)) return { red: parsed.length, yellow: 0 };
    return {
      red: parsed.redAlerts?.length ?? 0,
      yellow: parsed.yellowAlerts?.length ?? 0,
    };
  } catch {
    return { red: 0, yellow: 0 };
  }
}

export function AnamneseListPage() {
  const [items, setItems] = useState<AnamnesisListItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadList() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ anamneses: AnamnesisListItem[] }>('/api/toxina/anamneses');
      setItems(data.anamneses ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar anamneses.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadList();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Excluir a anamnese de ${name}?`)) return;
    try {
      await apiFetch(`/api/toxina/anamneses/${id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir anamnese.');
    }
  };

  const filtered = items.filter((item) =>
    item.patient_name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <ToxinaHeader
        title="Anamnese Clínica (11 Etapas)"
        subtitle="Triagem de contraindicações, termo LGPD e mapeamento de oportunidades"
        backTo="/app/toxina"
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar paciente por nome..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-base text-slate-800 focus:border-teal-500 focus:outline-none"
          />
        </div>
        <Link
          to="/app/toxina/anamnese/ficha"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" />
          + Nova anamnese
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Carregando anamneses salvas...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <FileText className="mx-auto mb-3 h-8 w-8 text-slate-400" />
          <p className="text-sm font-medium text-slate-700">Nenhuma anamnese encontrada.</p>
          <p className="mt-1 text-xs text-slate-500">
            Inicie uma nova ficha em 11 etapas para avaliar riscos e oportunidades.
          </p>
          <Link
            to="/app/toxina/anamnese/ficha"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            Nova anamnese
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const counts = parseAlerts(item.alerts_json);
            const dateLabel = new Date(item.created_at).toLocaleDateString('pt-BR');
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">{item.patient_name}</h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
                      {dateLabel}
                    </span>
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700">
                      {item.image_social_authorized ? 'Imagem social autorizada' : 'Somente prontuário'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {counts.red > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 font-medium text-red-700">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        {counts.red} alerta(s) vermelho(s)
                      </span>
                    )}
                    {counts.yellow > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-medium text-amber-800">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {counts.yellow} alerta(s) amarelo(s)
                      </span>
                    )}
                    {counts.red === 0 && counts.yellow === 0 && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-medium text-emerald-700">
                        Apta sem alertas
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/toxina/anamnese/oportunidades?anamneseId=${item.id}`}
                    state={{ anamnesis: item }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-100"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Oportunidades
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item.id, item.patient_name)}
                    aria-label={`Excluir anamnese de ${item.patient_name}`}
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
