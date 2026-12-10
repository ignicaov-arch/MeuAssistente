import { useEffect, useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { CalendarDays, CheckSquare, FileDown, Sparkles } from 'lucide-react';
import { CLINIC_PROCEDURES_CATALOG } from '../../../data/toxina-catalog';
import { formatBrlFromCents as formatBrl } from '../../../domain/csv-safe';
import { apiFetch } from '../../../lib/api-client';
import { generateClinicalPdf } from '../../../lib/pdf-export';
import { ToxinaHeader } from '../components/ToxinaHeader';

interface AnamnesisRecord {
  id: string;
  patient_name: string;
  payload_json: string;
  opportunities_json: string;
  created_at: string;
}

interface ProcedureOption {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  priceLabel: string;
  weekSlot: string;
}

function parsePriceRangeCents(range: string): number {
  const match = range.replace(/\./g, '').match(/\d+/);
  return match ? Number(match[0]) * 100 : 85000;
}

function assignWeekSlot(category: string): string {
  if (category.includes('Toxina')) return 'Semana 1 (Dia 1)';
  if (category.includes('Pele')) return 'Semana 2 (Dia 10)';
  if (category.includes('Bioestimuladores')) return 'Semana 3 (Dia 15 - Retorno)';
  return 'Semana 4 (Dia 25–30)';
}

export function OportunidadesPage() {
  const location = useLocation();
  const [params] = useSearchParams();
  const stateItem = (location.state as { anamnesis?: AnamnesisRecord } | null)?.anamnesis ?? null;
  const [anamneses, setAnamneses] = useState<AnamnesisRecord[]>(stateItem ? [stateItem] : []);
  const [selectedId, setSelectedId] = useState<string>(params.get('anamneseId') ?? stateItem?.id ?? '');
  const [procedures, setProcedures] = useState<ProcedureOption[]>([]);
  const [chosenIds, setChosenIds] = useState<string[]>([]);

  useEffect(() => {
    void apiFetch<{ anamneses: AnamnesisRecord[] }>('/api/toxina/anamneses')
      .then((res) => {
        const list = res.anamneses ?? [];
        setAnamneses(list);
        if (!selectedId && list.length > 0) setSelectedId(list[0].id);
      })
      .catch(() => {});

    void apiFetch<{ procedures: Array<{ id: string; category: string; name: string; enabled: number; price_cents: number }> }>('/api/toxina/procedures')
      .then((res) => {
        const rows = (res.procedures ?? []).filter((p) => p.enabled !== 0);
        if (rows.length > 0) {
          setProcedures(rows.map((r) => ({ id: r.id, name: r.name, category: r.category, priceCents: r.price_cents, priceLabel: formatBrl(r.price_cents), weekSlot: assignWeekSlot(r.category) })));
          return;
        }
        throw new Error('empty');
      })
      .catch(() => {
        setProcedures(
          CLINIC_PROCEDURES_CATALOG.map((c) => {
            const priceCents = parsePriceRangeCents(c.suggestedPriceRange);
            return { id: c.id, name: c.name, category: c.category, priceCents, priceLabel: c.suggestedPriceRange, weekSlot: assignWeekSlot(c.category) };
          }),
        );
      });
  }, [selectedId]);

  const current = anamneses.find((a) => a.id === selectedId) ?? anamneses[0] ?? null;

  const { complaints, opportunities } = useMemo(() => {
    if (!current) return { complaints: [] as string[], opportunities: [] as string[] };
    try {
      const payload = JSON.parse(current.payload_json) as { complaints?: string[] };
      const opps = JSON.parse(current.opportunities_json || '[]') as string[];
      return { complaints: payload.complaints ?? [], opportunities: opps };
    } catch {
      return { complaints: [], opportunities: [] };
    }
  }, [current]);

  const matchedProcedures = useMemo(() => {
    const bag = [...complaints, ...opportunities].join(' ').toLowerCase();
    if (!bag) return procedures.slice(0, 6);
    const hits = procedures.filter((p) => {
      const words = `${p.name} ${p.category}`.toLowerCase().split(/\s+/);
      return words.some((w) => w.length > 4 && bag.includes(w)) || p.category.includes('Toxina');
    });
    return hits.length > 0 ? hits.slice(0, 8) : procedures.slice(0, 6);
  }, [complaints, opportunities, procedures]);

  useEffect(() => {
    setChosenIds(matchedProcedures.slice(0, 3).map((p) => p.id));
  }, [matchedProcedures]);

  function toggleProcedure(id: string) {
    setChosenIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const selectedList = matchedProcedures.filter((p) => chosenIds.includes(p.id));
  const totalCents = selectedList.reduce((sum, p) => sum + p.priceCents, 0);

  function handleExportPdf() {
    generateClinicalPdf({
      title: 'Proposta de Tratamento - Plano 30 Dias',
      patientName: current?.patient_name ?? 'Paciente',
      fileName: `proposta-30-dias-${current?.patient_name ?? 'paciente'}`,
      sections: [
        { heading: 'Queixas e Oportunidades', lines: [...complaints, ...opportunities] },
        { heading: 'Cronograma Sugerido (30 Dias)', lines: selectedList.map((p) => `${p.weekSlot}: ${p.name} - ${p.priceLabel}`) },
        { heading: 'Investimento Estimado', lines: [`Total estimado da proposta: ${formatBrl(totalCents)}`] },
      ],
    });
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <ToxinaHeader
        title="Oportunidades & Proposta de 30 Dias"
        subtitle="Cruzamento automático entre queixas da anamnese e procedimentos da clínica"
        backTo="/toxina/anamnese"
      />
      <div className="flex justify-end">
        <button type="button" onClick={handleExportPdf} className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">
          <FileDown className="h-4 w-4" />
          Exportar Proposta PDF
        </button>
      </div>

      {anamneses.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <label className="mb-1 block text-xs font-semibold text-slate-700">Paciente / Anamnese selecionada</label>
          <select value={current?.id ?? ''} onChange={(e) => setSelectedId(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base">
            {anamneses.map((a) => (
              <option key={a.id} value={a.id}>{a.patient_name} - {new Date(a.created_at).toLocaleDateString('pt-BR')}</option>
            ))}
          </select>
        </div>
      )}

      {opportunities.length > 0 && (
        <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-teal-900">
            <Sparkles className="h-4 w-4" />
            Oportunidades Clínicas Identificadas
          </h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-teal-900">
            {opportunities.map((opp) => <li key={opp}>{opp}</li>)}
          </ul>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CalendarDays className="h-5 w-5 text-teal-600" />
            Plano Terapêutico de 30 Dias
          </h3>
          <span className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-bold text-white">
            Total estimado: {formatBrl(totalCents)}
          </span>
        </div>

        <div className="space-y-2.5">
          {matchedProcedures.map((proc) => {
            const checked = chosenIds.includes(proc.id);
            return (
              <button key={proc.id} type="button" onClick={() => toggleProcedure(proc.id)} className={`flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition ${checked ? 'border-teal-500 bg-teal-50/50' : 'border-slate-200 hover:bg-slate-50'}`}>
                <div className="flex items-start gap-3">
                  <CheckSquare className={`mt-0.5 h-4 w-4 shrink-0 ${checked ? 'text-teal-600' : 'text-slate-300'}`} />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{proc.name}</p>
                    <p className="text-xs text-slate-500">{proc.weekSlot} · {proc.category}</p>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-semibold text-slate-800">{proc.priceLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
