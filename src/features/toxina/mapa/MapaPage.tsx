import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { DilutionMode, SyringeType, ToxinaBrand } from '../../../domain/toxina-calc';
import { apiFetch } from '../../../lib/api-client';
import { SignatureModal } from '../components/SignatureModal';
import { ToxinaHeader } from '../components/ToxinaHeader';
import { MapaCanvas } from './MapaCanvas';
import { MapaSummary } from './MapaSummary';
import { SyringeRulerSvg } from './SyringeRulerSvg';
import { buildPresetPoints, type MapPoint } from './mapa-presets';

interface SavedMapRow {
  id: string;
  patient_name: string;
  syringe_type: string;
  dilution_mode: string;
  total_units: number;
  points_json: string;
  brand: string | null;
  batch_code: string | null;
}

type SyringeBase = '0.3mL' | '0.5mL' | '1mL';

export function MapaPage() {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [points, setPoints] = useState<MapPoint[]>([]);
  const [selectedDose, setSelectedDose] = useState<number>(2);
  const [patientName, setPatientName] = useState('');
  const [brand, setBrand] = useState<ToxinaBrand>('Botox');
  const [batchCode, setBatchCode] = useState('');
  const [expiryLabel, setExpiryLabel] = useState('');
  const [dilutionMode, setDilutionMode] = useState<DilutionMode>('seca');
  const [syringeBase, setSyringeBase] = useState<SyringeBase>('0.5mL');
  const [oneMlScale, setOneMlScale] = useState<'1by1' | '2by2'>('2by2');
  const [patientSig, setPatientSig] = useState<string | null>(null);
  const [profSig, setProfSig] = useState<string | null>(null);
  const [sigRole, setSigRole] = useState<'patient' | 'professional' | null>(null);
  const [profInfo, setProfInfo] = useState<{ name: string; council: string }>({ name: '', council: '' });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [savedMaps, setSavedMaps] = useState<SavedMapRow[]>([]);

  const syringeType: SyringeType = syringeBase === '1mL' ? (oneMlScale === '2by2' ? '1mL_2by2' : '1mL_1by1') : syringeBase;

  const loadInitial = useCallback(async () => {
    const [mapsRes, profRes] = await Promise.allSettled([
      apiFetch<{ maps: SavedMapRow[] }>('/api/toxina/maps'),
      apiFetch<{ profile: { full_name?: string; council_sigla?: string; council_number?: string; council_uf?: string } }>('/api/profile'),
    ]);
    if (mapsRes.status === 'fulfilled') setSavedMaps(mapsRes.value.maps ?? []);
    if (profRes.status === 'fulfilled' && profRes.value.profile) {
      const p = profRes.value.profile;
      const council = [p.council_sigla, p.council_number, p.council_uf].filter(Boolean).join(' ');
      setProfInfo({ name: p.full_name ?? '', council });
    }
  }, []);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  const handleSave = async () => {
    if (!patientName.trim()) return;
    setSaving(true);
    setFeedback(null);
    const totalUnits = points.reduce((sum, p) => sum + p.units, 0);
    try {
      await apiFetch('/api/toxina/maps', {
        method: 'POST',
        body: JSON.stringify({ patientName: patientName.trim(), syringeType, dilutionMode, totalUnits, pointsJson: JSON.stringify(points), brand, batchCode: batchCode.trim() || null }),
      });
      setFeedback('Marcação salva com sucesso.');
      await loadInitial();
    } catch {
      setFeedback('Erro ao salvar marcação no servidor.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMap = async (id: string) => {
    await apiFetch(`/api/toxina/maps/${id}`, { method: 'DELETE' });
    setSavedMaps((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLoadMap = (row: SavedMapRow) => {
    setPatientName(row.patient_name);
    if (row.syringe_type.startsWith('1mL')) {
      setSyringeBase('1mL');
      setOneMlScale(row.syringe_type === '1mL_1by1' ? '1by1' : '2by2');
    } else {
      setSyringeBase(row.syringe_type as SyringeBase);
    }
    setDilutionMode(row.dilution_mode as DilutionMode);
    if (row.brand) setBrand(row.brand as ToxinaBrand);
    setBatchCode(row.batch_code ?? '');
    try {
      const parsed = JSON.parse(row.points_json) as MapPoint[];
      setPoints(Array.isArray(parsed) ? parsed : []);
    } catch {
      setPoints([]);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <ToxinaHeader title="Mapa de Aplicação" subtitle="Selecione seringa e diluição, suba a foto do paciente, marque as unidades e gere o PDF." />
      {feedback && <div className="rounded-xl border border-black/10 bg-white px-4 py-2.5 text-xs font-medium text-[#1D1D1F]">{feedback}</div>}

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="glass-card p-4 sm:p-5 lg:col-span-6">
          <p className="text-xs font-semibold text-[#1D1D1F] mb-2.5">1. Seringa</p>
          <div className="grid grid-cols-3 gap-2">
            {(['0.3mL', '0.5mL', '1mL'] as const).map((base) => (
              <button key={base} type="button" onClick={() => setSyringeBase(base)} className={`min-h-[42px] rounded-xl border px-3 py-2 text-sm font-semibold transition cursor-pointer ${syringeBase === base ? 'border-[#1D1D1F] bg-[#1D1D1F] text-white' : 'border-black/[0.12] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]'}`}>
                {base.replace('.', ',').replace('mL', ' mL')}
              </button>
            ))}
          </div>
          {syringeBase === '1mL' && <SyringeRulerSvg oneMlScale={oneMlScale} onChangeScale={setOneMlScale} />}
        </div>

        <div className="glass-card p-4 sm:p-5 space-y-4 lg:col-span-6">
          <div>
            <p className="text-xs font-semibold text-[#1D1D1F] mb-2">2. Diluição</p>
            <div className="grid grid-cols-2 gap-2">
              {(['seca', 'molhada'] as const).map((mode) => (
                <button key={mode} type="button" onClick={() => setDilutionMode(mode)} className={`min-h-[42px] rounded-xl border px-3 py-2 text-sm font-semibold transition cursor-pointer ${dilutionMode === mode ? 'border-[#1D1D1F] bg-[#1D1D1F] text-white' : 'border-black/[0.12] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]'}`}>
                  {mode === 'seca' ? 'Seca (100U/mL)' : 'Molhada (50U/mL)'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">3. Nome do paciente (opcional para marcação)</label>
            <input type="text" placeholder="Ex.: Maria Clara" value={patientName} onChange={(e) => setPatientName(e.target.value)} className="ui-input text-base" />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <MapaCanvas
            photoUrl={photoUrl} onPhotoChange={setPhotoUrl} showGuide={showGuide} onToggleGuide={() => setShowGuide((v) => !v)}
            points={points} selectedDose={selectedDose} onSelectDose={setSelectedDose}
            onAddPoint={(pt) => setPoints((prev) => [...prev, pt])}
            onMovePoint={(id, xPct, yPct) => setPoints((prev) => prev.map((pt) => (pt.id === id ? { ...pt, xPct, yPct } : pt)))}
            onRemovePoint={(id) => setPoints((prev) => prev.filter((pt) => pt.id !== id))}
            onApplyPreset={(presetId) => setPoints(buildPresetPoints(presetId))}
            onUndo={() => setPoints((prev) => prev.slice(0, -1))} onClear={() => setPoints([])}
          />
        </div>
        <div className="lg:col-span-5">
          <MapaSummary
            photoUrl={photoUrl} showGuide={showGuide} points={points} patientName={patientName}
            brand={brand} onBrandChange={setBrand} batchCode={batchCode} onBatchCodeChange={setBatchCode}
            expiryLabel={expiryLabel} onExpiryLabelChange={setExpiryLabel} dilutionMode={dilutionMode} syringeType={syringeType}
            patientSignature={patientSig} professionalSignature={profSig} professionalName={profInfo.name}
            professionalCouncil={profInfo.council} onOpenSignature={setSigRole} onSave={() => void handleSave()} saving={saving}
          />
        </div>
      </div>

      {savedMaps.length > 0 && (
        <section className="glass-card p-5">
          <h2 className="mb-3 text-base font-semibold text-[#1D1D1F]">Marcações recentes</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {savedMaps.map((row) => (
              <div key={row.id} className="flex items-center justify-between rounded-xl border border-black/[0.08] bg-white p-3 text-xs">
                <button type="button" onClick={() => handleLoadMap(row)} className="min-h-[36px] text-left hover:text-[#0071E3] cursor-pointer">
                  <p className="font-semibold text-[#1D1D1F]">{row.patient_name}</p>
                  <p className="text-[#6E6E73]">{row.total_units}U · {row.brand ?? 'Marca padrão'}</p>
                </button>
                <button type="button" onClick={() => void handleDeleteMap(row.id)} className="min-h-[36px] rounded-lg p-1.5 text-[#6E6E73] hover:bg-red-50 hover:text-red-700 cursor-pointer" aria-label="Excluir mapa"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </section>
      )}

      <SignatureModal open={sigRole !== null} title={sigRole === 'patient' ? 'Assinatura da Paciente' : 'Assinatura do Profissional'} onClose={() => setSigRole(null)} onConfirm={(dataUrl) => { if (sigRole === 'patient') setPatientSig(dataUrl); if (sigRole === 'professional') setProfSig(dataUrl); setSigRole(null); }} />
    </div>
  );
}
