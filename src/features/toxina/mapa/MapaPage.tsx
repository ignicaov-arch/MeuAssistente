import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { DilutionMode, SyringeType, ToxinaBrand } from '../../../domain/toxina-calc';
import { SignatureModal } from '../components/SignatureModal';
import { ToxinaHeader } from '../components/ToxinaHeader';
import { MapaCanvas } from './MapaCanvas';
import { MapaSummary } from './MapaSummary';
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
  const [syringeType, setSyringeType] = useState<SyringeType>('0.5mL');
  const [patientSig, setPatientSig] = useState<string | null>(null);
  const [profSig, setProfSig] = useState<string | null>(null);
  const [sigRole, setSigRole] = useState<'patient' | 'professional' | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [savedMaps, setSavedMaps] = useState<SavedMapRow[]>([]);

  const loadMaps = useCallback(async () => {
    try {
      const res = await fetch('/api/toxina/maps', { credentials: 'include' });
      if (!res.ok) return;
      const data = (await res.json()) as { maps?: SavedMapRow[] };
      setSavedMaps(data.maps ?? []);
    } catch {
      setFeedback('Não foi possível carregar mapas salvos.');
    }
  }, []);

  useEffect(() => {
    void loadMaps();
  }, [loadMaps]);

  const handleSave = async () => {
    if (!patientName.trim()) return;
    setSaving(true);
    setFeedback(null);
    const totalUnits = points.reduce((sum, p) => sum + p.units, 0);
    try {
      const res = await fetch('/api/toxina/maps', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientName: patientName.trim(), syringeType, dilutionMode, totalUnits, pointsJson: JSON.stringify(points), brand, batchCode: batchCode.trim() || null }),
      });
      if (!res.ok) throw new Error('save_failed');
      setFeedback('Mapa salvo com sucesso.');
      await loadMaps();
    } catch {
      setFeedback('Erro ao salvar mapa no servidor.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMap = async (id: string) => {
    const res = await fetch(`/api/toxina/maps/${id}`, { method: 'DELETE', credentials: 'include' });
    if (res.ok) setSavedMaps((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLoadMap = (row: SavedMapRow) => {
    setPatientName(row.patient_name);
    setSyringeType(row.syringe_type as SyringeType);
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

  const handleMovePoint = (id: string, xPct: number, yPct: number) => {
    setPoints((prev) => prev.map((pt) => (pt.id === id ? { ...pt, xPct, yPct } : pt)));
  };

  const handleApplyPreset = (presetId: string) => {
    setPoints(buildPresetPoints(presetId));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <ToxinaHeader title="Mapa de Aplicação Facial" subtitle="Suba a foto do paciente, aplique protocolos prontos, ajuste os pontos e exporte PNG ou PDF." />
      {feedback ? <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-900">{feedback}</div> : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <MapaCanvas
            photoUrl={photoUrl}
            onPhotoChange={setPhotoUrl}
            showGuide={showGuide}
            onToggleGuide={() => setShowGuide((v) => !v)}
            points={points}
            selectedDose={selectedDose}
            onSelectDose={setSelectedDose}
            onAddPoint={(pt) => setPoints((prev) => [...prev, pt])}
            onMovePoint={handleMovePoint}
            onRemovePoint={(id) => setPoints((prev) => prev.filter((pt) => pt.id !== id))}
            onApplyPreset={handleApplyPreset}
            onUndo={() => setPoints((prev) => prev.slice(0, -1))}
            onClear={() => setPoints([])}
          />
        </div>
        <div className="lg:col-span-5">
          <MapaSummary
            photoUrl={photoUrl}
            showGuide={showGuide}
            points={points}
            patientName={patientName}
            onPatientNameChange={setPatientName}
            brand={brand}
            onBrandChange={setBrand}
            batchCode={batchCode}
            onBatchCodeChange={setBatchCode}
            expiryLabel={expiryLabel}
            onExpiryLabelChange={setExpiryLabel}
            dilutionMode={dilutionMode}
            onDilutionModeChange={setDilutionMode}
            syringeType={syringeType}
            onSyringeTypeChange={setSyringeType}
            patientSignature={patientSig}
            professionalSignature={profSig}
            onOpenSignature={setSigRole}
            onSave={handleSave}
            saving={saving}
          />
        </div>
      </div>

      {savedMaps.length > 0 ? (
        <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="mb-3 font-serif text-lg font-semibold text-stone-900">Mapas Salvos</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {savedMaps.map((row) => (
              <div key={row.id} className="flex items-center justify-between rounded-xl border border-stone-200 p-3 text-xs">
                <button type="button" onClick={() => handleLoadMap(row)} className="min-h-[36px] text-left hover:text-rose-800">
                  <p className="font-semibold text-stone-900">{row.patient_name}</p>
                  <p className="text-stone-500">{row.total_units}U · {row.brand ?? 'Marca padrão'}</p>
                </button>
                <button type="button" onClick={() => handleDeleteMap(row.id)} className="min-h-[36px] rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-700" aria-label="Excluir mapa"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <SignatureModal open={sigRole !== null} title={sigRole === 'patient' ? 'Assinatura da Paciente' : 'Assinatura do Profissional'} onClose={() => setSigRole(null)} onConfirm={(dataUrl) => { if (sigRole === 'patient') setPatientSig(dataUrl); if (sigRole === 'professional') setProfSig(dataUrl); setSigRole(null); }} />
    </div>
  );
}
