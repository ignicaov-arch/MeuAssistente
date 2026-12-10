import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Clock, FlaskConical, Plus, Trash2 } from 'lucide-react';
import { TOXINA_BRANDS, getBrandConfig, getSalineVolumeMl, getStandardYield, type DilutionMode, type ToxinaBrand } from '../../../domain/toxina-calc';
import { ToxinaHeader } from '../components/ToxinaHeader';

interface UsageEntry { patientName: string; units: number; at: string; }

interface OpenVialRow {
  id: string; brand: string; vial_units: number; standard_units: number; remaining_units: number;
  dilution_mode: string; saline_ml: number; batch_code: string | null; expiry_label: string | null;
  expires_at: string; usage_json: string;
}

function formatCountdown(expiresAt: string, nowMs: number): string {
  const diff = new Date(expiresAt).getTime() - nowMs;
  if (diff <= 0) return 'Expirado (24h concluídas)';
  const h = String(Math.floor(diff / 3_600_000)).padStart(2, '0');
  const m = String(Math.floor((diff % 3_600_000) / 60_000)).padStart(2, '0');
  const s = String(Math.floor((diff % 60_000) / 1000)).padStart(2, '0');
  return `${h}h ${m}m ${s}s`;
}

export function FrascoAbertoPage() {
  const prefill = (useLocation().state as { brand?: ToxinaBrand; vialUnits?: number; dilution?: DilutionMode } | null) ?? null;
  const [brand, setBrand] = useState<ToxinaBrand>(prefill?.brand ?? 'Botox');
  const [vialUnits, setVialUnits] = useState<number>(prefill?.vialUnits ?? 100);
  const [dilution, setDilution] = useState<DilutionMode>(prefill?.dilution ?? 'seca');
  const [batchCode, setBatchCode] = useState('');
  const [expiryLabel, setExpiryLabel] = useState('');
  const [vials, setVials] = useState<OpenVialRow[]>([]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [usageInputs, setUsageInputs] = useState<Record<string, { patient: string; units: string }>>({});
  const [error, setError] = useState<string | null>(null);
  const brandConfig = useMemo(() => getBrandConfig(brand), [brand]);

  const loadVials = useCallback(async () => {
    try {
      const res = await fetch('/api/toxina/vials', { credentials: 'include' });
      if (!res.ok) return;
      const data = (await res.json()) as { vials?: OpenVialRow[] };
      setVials(data.vials ?? []);
    } catch { setError('Erro ao carregar frascos abertos.'); }
  }, []);

  useEffect(() => {
    void loadVials();
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [loadVials]);

  const handleOpenVial = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const now = new Date();
    const expires = new Date(now.getTime() + 24 * 3_600_000);
    const res = await fetch('/api/toxina/vials', {
      method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brand, vialUnits, standardUnits: getStandardYield(brand, vialUnits), dilutionMode: dilution,
        salineMl: getSalineVolumeMl(brand, vialUnits, dilution), batchCode: batchCode.trim() || null,
        expiryLabel: expiryLabel.trim() || null, openedAt: now.toISOString(), expiresAt: expires.toISOString(),
      }),
    });
    if (!res.ok) { setError('Não foi possível abrir o frasco.'); return; }
    setBatchCode(''); setExpiryLabel('');
    await loadVials();
  };

  const handleRecordUsage = async (vialId: string) => {
    const entry = usageInputs[vialId];
    const units = Number(entry?.units ?? 0);
    if (!units || units <= 0) return;
    const res = await fetch(`/api/toxina/vials/${vialId}`, {
      method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ unitsUsed: units, patientName: entry?.patient?.trim() || 'Paciente' }),
    });
    if (!res.ok) { setError('Unidades inválidas ou saldo insuficiente no frasco.'); return; }
    setUsageInputs((prev) => ({ ...prev, [vialId]: { patient: '', units: '' } }));
    await loadVials();
  };

  const handleDiscard = async (vialId: string) => {
    const res = await fetch(`/api/toxina/vials/${vialId}`, { method: 'DELETE', credentials: 'include' });
    if (res.ok) setVials((prev) => prev.filter((v) => v.id !== vialId));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <ToxinaHeader title="Controle de Frasco Aberto (24h)" subtitle="Contagem regressiva pós-diluição, saldo de unidades e histórico por paciente." />
      {error ? <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs text-red-800">{error}</p> : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleOpenVial} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-4">
          <div className="flex items-center gap-2 text-rose-900"><FlaskConical className="h-5 w-5" /><h2 className="font-serif text-lg font-semibold">Abrir Novo Frasco</h2></div>
          <select value={brand} onChange={(e) => { const next = e.target.value as ToxinaBrand; setBrand(next); setVialUnits(getBrandConfig(next).vials[0]); }} className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base">
            {TOXINA_BRANDS.map((b) => <option key={b.brand} value={b.brand}>{b.brand}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <select value={vialUnits} onChange={(e) => setVialUnits(Number(e.target.value))} className="rounded-xl border border-stone-300 px-3 py-2 text-base">
              {brandConfig.vials.map((v) => <option key={v} value={v}>{v}U</option>)}
            </select>
            <select value={dilution} onChange={(e) => setDilution(e.target.value as DilutionMode)} className="rounded-xl border border-stone-300 px-3 py-2 text-base">
              <option value="seca">Seca (100U/mL)</option><option value="molhada">Molhada (50U/mL)</option>
            </select>
          </div>
          <input type="text" placeholder="Lote (opcional)" value={batchCode} onChange={(e) => setBatchCode(e.target.value)} className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base" />
          <input type="text" placeholder="Validade (opcional)" value={expiryLabel} onChange={(e) => setExpiryLabel(e.target.value)} className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base" />
          <button type="submit" className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-800"><Plus className="h-4 w-4" /> Iniciar contagem de 24h</button>
        </form>

        <section className="space-y-4 lg:col-span-8">
          {vials.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">Nenhum frasco aberto registrado no momento.</div>
          ) : vials.map((v) => {
            const pct = v.standard_units > 0 ? Math.max(0, Math.min(100, (v.remaining_units / v.standard_units) * 100)) : 0;
            const usages = (() => { try { return JSON.parse(v.usage_json || '[]') as UsageEntry[]; } catch { return []; } })();
            const input = usageInputs[v.id] ?? { patient: '', units: '' };
            return (
              <div key={v.id} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-stone-900">{v.brand} {v.vial_units}U ({v.dilution_mode})</h3>
                    <p className="text-xs text-stone-500">Soro: {v.saline_ml} mL • Lote: {v.batch_code ?? '-'} • Validade: {v.expiry_label ?? '-'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900"><Clock className="h-3.5 w-3.5" /> {formatCountdown(v.expires_at, nowMs)}</span>
                    <button type="button" onClick={() => handleDiscard(v.id)} className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /> Descartar frasco</button>
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs font-medium text-stone-700"><span>Saldo restante</span><span>{v.remaining_units}U / {v.standard_units}U</span></div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-stone-100"><div className="h-full rounded-full bg-rose-700 transition-all" style={{ width: `${pct}%` }} /></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input type="text" placeholder="Nome da paciente" value={input.patient} onChange={(e) => setUsageInputs((prev) => ({ ...prev, [v.id]: { ...input, patient: e.target.value } }))} className="min-w-44 flex-1 rounded-xl border border-stone-300 px-3 py-1.5 text-base" />
                  <input type="number" min={0.5} step={0.5} placeholder="Unidades" value={input.units} onChange={(e) => setUsageInputs((prev) => ({ ...prev, [v.id]: { ...input, units: e.target.value } }))} className="w-28 rounded-xl border border-stone-300 px-3 py-1.5 text-base" />
                  <button type="button" onClick={() => handleRecordUsage(v.id)} className="rounded-xl bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-stone-800">Registrar uso</button>
                </div>
                {usages.length > 0 ? (
                  <ul className="space-y-1 border-t border-stone-100 pt-2 text-xs text-stone-600">
                    {usages.map((u, idx) => (
                      <li key={`${v.id}-${idx}`} className="flex justify-between">
                        <span>{u.patientName}</span>
                        <span><strong>-{u.units}U</strong> ({new Date(u.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })})</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
