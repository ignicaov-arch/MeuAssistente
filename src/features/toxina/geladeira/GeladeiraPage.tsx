import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, CheckCircle2, Plus, Thermometer } from 'lucide-react';
import { apiFetch } from '../../../lib/api-client';
import { ToxinaHeader } from '../components/ToxinaHeader';

interface FridgeDevice {
  id: string;
  name: string;
  thermometer_type: string;
  created_at: string;
}

interface FridgeLog {
  id: string;
  fridge_id: string;
  temp_current: number;
  temp_min: number;
  temp_max: number;
  alert_flag: number;
  notes: string | null;
  recorded_at: string;
}

const isOutOfRange = (t: number) => Number.isFinite(t) && (t < 2 || t > 8);

export function GeladeiraPage() {
  const [fridges, setFridges] = useState<FridgeDevice[]>([]);
  const [logs, setLogs] = useState<FridgeLog[]>([]);
  const [fridgeName, setFridgeName] = useState('');
  const [thermometerType, setThermometerType] = useState('Digital Min/Máx');
  const [selectedFridge, setSelectedFridge] = useState('');
  const [tempCurrent, setTempCurrent] = useState('4.5');
  const [tempMin, setTempMin] = useState('3.8');
  const [tempMax, setTempMax] = useState('5.6');
  const [notes, setNotes] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const [fRes, lRes] = await Promise.all([
      apiFetch<{ fridges: FridgeDevice[] }>('/api/toxina/fridges'),
      apiFetch<{ logs: FridgeLog[] }>('/api/toxina/fridge-logs'),
    ]);
    setFridges(fRes.fridges);
    setLogs(lRes.logs);
    setSelectedFridge((prev) => prev || (fRes.fridges[0]?.id ?? ''));
  }, []);

  useEffect(() => {
    void loadData().catch(() => setStatusMsg('Não foi possível carregar os registros da geladeira.'));
  }, [loadData]);

  const handleAddFridge = async (e: FormEvent) => {
    e.preventDefault();
    if (!fridgeName.trim()) return;
    const res = await apiFetch<{ id: string }>('/api/toxina/fridges', {
      method: 'POST',
      body: JSON.stringify({ name: fridgeName.trim(), thermometerType }),
    });
    setFridgeName('');
    setSelectedFridge(res.id);
    setStatusMsg('Equipamento cadastrado.');
    await loadData();
  };

  const handleAddLog = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedFridge) return;
    const res = await apiFetch<{ outOfRange: boolean }>('/api/toxina/fridge-logs', {
      method: 'POST',
      body: JSON.stringify({
        fridgeId: selectedFridge,
        tempCurrent: Number(tempCurrent),
        tempMin: Number(tempMin),
        tempMax: Number(tempMax),
        notes: notes.trim() || null,
      }),
    });
    setNotes('');
    setStatusMsg(res.outOfRange ? 'Alerta: temperatura fora da faixa de 2 °C a 8 °C.' : 'Leitura registrada dentro da faixa.');
    await loadData();
  };

  const currentVal = Number(tempCurrent);
  const previewAlert = isOutOfRange(currentVal) || isOutOfRange(Number(tempMin)) || isOutOfRange(Number(tempMax));
  const fridgeMap = new Map(fridges.map((f) => [f.id, f.name]));

  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      <ToxinaHeader title="Controle de Geladeira (2 °C - 8 °C)" subtitle="Rastreabilidade diária da cadeia fria conforme RDC ANVISA nº 503/2021." />
      {statusMsg ? <p className="mb-4 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-sm text-stone-800">{statusMsg}</p> : null}
      <div className="grid gap-6 md:grid-cols-2">
        <form onSubmit={handleAddFridge} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-stone-900">
            <Thermometer className="h-5 w-5 text-rose-700" aria-hidden="true" />
            Cadastrar Refrigerador
          </h2>
          <input type="text" required value={fridgeName} onChange={(e) => setFridgeName(e.target.value)} placeholder="Ex.: Geladeira Sala 01" className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base" />
          <input type="text" value={thermometerType} onChange={(e) => setThermometerType(e.target.value)} placeholder="Tipo de termômetro" className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base" />
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800">
            <Plus className="h-4 w-4" aria-hidden="true" /> Cadastrar Geladeira
          </button>
        </form>

        <form onSubmit={handleAddLog} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold text-stone-900">Registrar Temperatura</h2>
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${previewAlert ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
              {previewAlert ? <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> : <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
              {previewAlert ? 'Fora de 2–8 °C' : 'Faixa Segura'}
            </span>
          </div>
          <select value={selectedFridge} onChange={(e) => setSelectedFridge(e.target.value)} required className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base">
            <option value="">Selecione a geladeira</option>
            {fridges.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.thermometer_type})</option>)}
          </select>
          <div className="grid grid-cols-3 gap-2">
            <label className="text-xs text-stone-600">Atual (°C)<input type="number" step="0.1" required value={tempCurrent} onChange={(e) => setTempCurrent(e.target.value)} className="mt-1 w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-base" /></label>
            <label className="text-xs text-stone-600">Mínima (°C)<input type="number" step="0.1" required value={tempMin} onChange={(e) => setTempMin(e.target.value)} className="mt-1 w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-base" /></label>
            <label className="text-xs text-stone-600">Máxima (°C)<input type="number" step="0.1" required value={tempMax} onChange={(e) => setTempMax(e.target.value)} className="mt-1 w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-base" /></label>
          </div>
          <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Observações (opcional)" className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base" />
          <button type="submit" disabled={!selectedFridge} className="w-full rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-50">
            Salvar Leitura Térmica
          </button>
        </form>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-600">
            <tr><th className="px-4 py-3">Data/Hora</th><th className="px-4 py-3">Geladeira</th><th className="px-4 py-3">Atual</th><th className="px-4 py-3">Mín / Máx</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Obs.</th></tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {logs.map((log) => {
              const alert = log.alert_flag === 1 || isOutOfRange(log.temp_current);
              return (
                <tr key={log.id}>
                  <td className="px-4 py-2.5 text-xs text-stone-600">{new Date(log.recorded_at).toLocaleString('pt-BR')}</td>
                  <td className="px-4 py-2.5 font-medium text-stone-900">{fridgeMap.get(log.fridge_id) ?? 'Equipamento'}</td>
                  <td className="px-4 py-2.5 font-semibold">{log.temp_current.toFixed(1)} °C</td>
                  <td className="px-4 py-2.5 text-stone-600">{log.temp_min.toFixed(1)} / {log.temp_max.toFixed(1)} °C</td>
                  <td className="px-4 py-2.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${alert ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                      {alert ? 'Alerta Desvio' : 'Normal'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-stone-600">{log.notes ?? '—'}</td>
                </tr>
              );
            })}
            {logs.length === 0 ? <tr><td colSpan={6} className="px-4 py-6 text-center text-sm text-stone-500">Nenhuma leitura térmica registrada.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}
