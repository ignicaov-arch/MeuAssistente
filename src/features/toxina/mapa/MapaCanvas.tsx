import { useRef, useState } from 'react';
import { Camera, Eye, EyeOff, RotateCcw, Sparkles, Trash2, Upload, User, ZoomIn, ZoomOut } from 'lucide-react';
import { ANATOMICAL_PRESETS, DOSE_PALETTE, getDoseColor, type MapPoint } from './mapa-presets';

interface MapaCanvasProps {
  photoUrl: string | null;
  onPhotoChange: (url: string | null) => void;
  showGuide: boolean;
  onToggleGuide: () => void;
  points: MapPoint[];
  selectedDose: number;
  onSelectDose: (units: number) => void;
  onAddPoint: (point: MapPoint) => void;
  onMovePoint: (id: string, xPct: number, yPct: number) => void;
  onRemovePoint: (id: string) => void;
  onApplyPreset: (presetId: string) => void;
  onUndo: () => void;
  onClear: () => void;
}

export function MapaCanvas({
  photoUrl,
  onPhotoChange,
  showGuide,
  onToggleGuide,
  points,
  selectedDose,
  onSelectDose,
  onAddPoint,
  onMovePoint,
  onRemovePoint,
  onApplyPreset,
  onUndo,
  onClear,
}: MapaCanvasProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [dragState, setDragState] = useState<{ id: string; moved: boolean } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onPhotoChange(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const toStageCoords = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    const xPct = Math.min(98, Math.max(2, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(98, Math.max(2, ((clientY - rect.top) / rect.height) * 100));
    return { xPct: Number(xPct.toFixed(2)), yPct: Number(yPct.toFixed(2)) };
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button[data-point-id]')) return;
    const coords = toStageCoords(e.clientX, e.clientY);
    if (!coords) return;
    onAddPoint({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, ...coords, units: selectedDose });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState) return;
    const coords = toStageCoords(e.clientX, e.clientY);
    if (!coords) return;
    if (!dragState.moved) setDragState({ id: dragState.id, moved: true });
    onMovePoint(dragState.id, coords.xPct, coords.yPct);
  };

  const handlePointerUp = () => {
    if (!dragState) return;
    if (!dragState.moved) onRemovePoint(dragState.id);
    setDragState(null);
  };

  return (
    <section className="space-y-4 rounded-3xl border border-stone-200 bg-white p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100">
            <Upload className="h-3.5 w-3.5" /> Subir foto do paciente
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
          <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50">
            <Camera className="h-3.5 w-3.5" /> Câmera
            <input type="file" accept="image/*" capture="user" onChange={handleFileChange} className="hidden" />
          </label>
          <button type="button" onClick={() => onPhotoChange(null)} className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium ${!photoUrl ? 'border-rose-700 bg-rose-50 text-rose-900' : 'border-stone-300 text-stone-700 hover:bg-stone-50'}`}>
            <User className="h-3.5 w-3.5" /> Rosto ilustrado
          </button>
          <button type="button" onClick={onToggleGuide} className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium ${showGuide ? 'border-emerald-700 bg-emerald-50 text-emerald-900' : 'border-stone-300 text-stone-700 hover:bg-stone-50'}`}>
            {showGuide ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />} Guia Anatômico
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))} className="min-h-[36px] rounded-lg border border-stone-300 p-1.5 text-stone-700 hover:bg-stone-50" aria-label="Diminuir zoom"><ZoomOut className="h-4 w-4" /></button>
          <span className="min-w-11 text-center text-xs font-semibold text-stone-700">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(2, Number((z + 0.2).toFixed(1))))} className="min-h-[36px] rounded-lg border border-stone-300 p-1.5 text-stone-700 hover:bg-stone-50" aria-label="Aumentar zoom"><ZoomIn className="h-4 w-4" /></button>
          <button type="button" onClick={onUndo} disabled={points.length === 0} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-40"><RotateCcw className="h-3.5 w-3.5" /> Desfazer</button>
          <button type="button" onClick={onClear} disabled={points.length === 0} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-40"><Trash2 className="h-3.5 w-3.5" /> Limpar</button>
        </div>
      </div>

      <div className="space-y-1.5 rounded-2xl border border-stone-200 bg-stone-50/70 p-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-700">
          <Sparkles className="h-3.5 w-3.5 text-rose-700" />
          <span>Protocolos Prontos sobre a Foto ou Rosto</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ANATOMICAL_PRESETS.map((preset) => (
            <button key={preset.id} type="button" onClick={() => onApplyPreset(preset.id)} title={preset.summary} className="inline-flex min-h-[36px] items-center rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-stone-800 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-900">
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {DOSE_PALETTE.map((dose) => (
          <button key={dose.units} type="button" onClick={() => onSelectDose(dose.units)} className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${selectedDose === dose.units ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'}`}>
            <span className="h-2.5 w-2.5 rounded-full border border-white/60" style={{ backgroundColor: dose.color }} />
            {dose.units}U {dose.label}
          </button>
        ))}
      </div>

      <div className="overflow-auto rounded-2xl border border-stone-200 bg-stone-50 p-3">
        <div
          ref={stageRef}
          onClick={handleStageClick}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => setDragState(null)}
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
          className="relative mx-auto aspect-[3/4] w-full max-w-sm cursor-crosshair select-none overflow-hidden rounded-lg bg-white shadow-xs transition-transform touch-none"
        >
          {photoUrl ? (
            <img src={photoUrl} alt="Foto frontal do paciente para marcação" className="h-full w-full object-cover" />
          ) : (
            <svg width={300} height={400} viewBox="0 0 300 400" className="h-full w-full shrink-0 text-stone-400" aria-label="Rosto ilustrado para mapeamento">
              <path d="M150 38 C95 38 66 86 68 156 C70 230 98 308 150 332 C202 308 230 230 232 156 C234 86 205 38 150 38 Z" fill="#fdf8f6" stroke="#a8a29e" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
              <path d="M106 312 L106 378 M194 312 L194 378" stroke="#d6d3d1" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <path d="M92 142 Q115 128 134 140 M166 140 Q185 128 208 142" fill="none" stroke="#78716c" strokeWidth="2.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <ellipse cx="114" cy="158" rx="16" ry="7" fill="none" stroke="#78716c" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
              <ellipse cx="186" cy="158" rx="16" ry="7" fill="none" stroke="#78716c" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
              <path d="M150 156 L150 218 Q150 226 140 226 M150 226 Q160 226 160 222" fill="none" stroke="#a8a29e" strokeWidth="1.8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <path d="M122 266 Q150 280 178 266 Q150 256 122 266 Z" fill="none" stroke="#78716c" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
            </svg>
          )}

          {showGuide ? (
            <svg width={300} height={400} viewBox="0 0 300 400" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              <line x1="150" y1="24" x2="150" y2="365" stroke="#be123c" strokeOpacity="0.4" strokeDasharray="4 4" strokeWidth="1.2" />
              <line x1="68" y1="108" x2="232" y2="108" stroke="#be123c" strokeOpacity="0.55" strokeDasharray="5 3" strokeWidth="1.4" />
              <text x="150" y="102" textAnchor="middle" fill="#9f1239" fontSize="8" fontWeight="600">Zona segura 2 cm acima da sobrancelha</text>
              <ellipse cx="150" cy="126" rx="28" ry="12" fill="#be123c" fillOpacity="0.06" stroke="#be123c" strokeOpacity="0.35" strokeDasharray="2 2" />
              <ellipse cx="78" cy="162" rx="14" ry="20" fill="#0f766e" fillOpacity="0.06" stroke="#0f766e" strokeOpacity="0.35" strokeDasharray="2 2" />
              <ellipse cx="222" cy="162" rx="14" ry="20" fill="#0f766e" fillOpacity="0.06" stroke="#0f766e" strokeOpacity="0.35" strokeDasharray="2 2" />
              <ellipse cx="94" cy="256" rx="18" ry="24" fill="#1d4ed8" fillOpacity="0.06" stroke="#1d4ed8" strokeOpacity="0.35" strokeDasharray="2 2" />
              <ellipse cx="206" cy="256" rx="18" ry="24" fill="#1d4ed8" fillOpacity="0.06" stroke="#1d4ed8" strokeOpacity="0.35" strokeDasharray="2 2" />
            </svg>
          ) : null}

          {points.map((pt) => (
            <button
              key={pt.id}
              type="button"
              data-point-id={pt.id}
              onPointerDown={(e) => { e.stopPropagation(); setDragState({ id: pt.id, moved: false }); }}
              title={pt.muscle ? `${pt.muscle} (${pt.units}U) - Arraste para ajustar ou clique para remover` : 'Arraste para ajustar ou clique para remover'}
              style={{ left: `${pt.xPct}%`, top: `${pt.yPct}%`, backgroundColor: getDoseColor(pt.units) }}
              className="absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white shadow-md hover:scale-110 active:cursor-grabbing"
            >
              {pt.units}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-stone-500">Suba a foto do paciente, aplique um protocolo ou toque para marcar. Arraste qualquer ponto para alinhar na anatomia real ou clique rápido para remover.</p>
    </section>
  );
}
