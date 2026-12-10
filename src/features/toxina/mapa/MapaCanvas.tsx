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

export function MapaCanvas(props: MapaCanvasProps) {
  const { photoUrl, onPhotoChange, showGuide, onToggleGuide, points, selectedDose, onSelectDose } = props;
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
    props.onAddPoint({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, ...coords, units: selectedDose });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState) return;
    const coords = toStageCoords(e.clientX, e.clientY);
    if (!coords) return;
    if (!dragState.moved) setDragState({ id: dragState.id, moved: true });
    props.onMovePoint(dragState.id, coords.xPct, coords.yPct);
  };

  const handlePointerUp = () => {
    if (!dragState) return;
    if (!dragState.moved) props.onRemovePoint(dragState.id);
    setDragState(null);
  };

  return (
    <section className="glass-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[#1D1D1F]">4. Foto e Marcação</h2>
        <div className="flex flex-wrap gap-1.5">
          <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-black/[0.12] bg-white px-3 py-1.5 text-xs font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]">
            <Camera className="h-3.5 w-3.5" /> Tirar foto frontal
            <input type="file" accept="image/*" capture="user" onChange={handleFileChange} className="hidden" />
          </label>
          <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#1D1D1F] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2E2E32]">
            <Upload className="h-3.5 w-3.5" /> Escolher da galeria
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
          <button type="button" onClick={() => onPhotoChange(null)} className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${!photoUrl ? 'border-[#1D1D1F] bg-[#F5F5F7] text-[#1D1D1F]' : 'border-black/[0.12] text-[#6E6E73] hover:bg-[#F5F5F7]'}`}>
            <User className="h-3.5 w-3.5" /> Usar rosto ilustrado
          </button>
          <button type="button" onClick={onToggleGuide} className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${showGuide ? 'border-[#0071E3] bg-[#EBF4FF] text-[#0071E3]' : 'border-black/[0.12] text-[#6E6E73] hover:bg-[#F5F5F7]'}`}>
            {showGuide ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />} Guia Anatômico
          </button>
        </div>
      </div>

      <div className="relative overflow-auto rounded-2xl border border-black/[0.08] bg-[#F5F5F7] p-3">
        <div className="absolute right-5 top-5 z-20 flex flex-col gap-1.5">
          <button type="button" onClick={() => setZoom((z) => Math.min(2, Number((z + 0.2).toFixed(1))))} className="min-h-[36px] w-9 h-9 rounded-full bg-white/95 border border-black/10 shadow-sm flex items-center justify-center text-[#1D1D1F] hover:bg-white cursor-pointer" aria-label="Aumentar zoom">
            <ZoomIn className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))} className="min-h-[36px] w-9 h-9 rounded-full bg-white/95 border border-black/10 shadow-sm flex items-center justify-center text-[#1D1D1F] hover:bg-white cursor-pointer" aria-label="Diminuir zoom">
            <ZoomOut className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setZoom(1)} className="min-h-[36px] w-9 h-9 rounded-full bg-white/95 border border-black/10 shadow-sm text-[10px] font-semibold text-[#1D1D1F] hover:bg-white cursor-pointer" aria-label="Resetar zoom">
            {Math.round(zoom * 100)}%
          </button>
        </div>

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
              <path d="M150 38 C95 38 66 86 68 156 C70 230 98 308 150 332 C202 308 230 230 232 156 C234 86 205 38 150 38 Z" fill="#FAFAFC" stroke="#A1A1AA" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
              <path d="M106 312 L106 378 M194 312 L194 378" stroke="#D4D4D8" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <path d="M92 142 Q115 128 134 140 M166 140 Q185 128 208 142" fill="none" stroke="#52525B" strokeWidth="2.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <ellipse cx="114" cy="158" rx="16" ry="7" fill="none" stroke="#52525B" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
              <ellipse cx="186" cy="158" rx="16" ry="7" fill="none" stroke="#52525B" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
              <path d="M150 156 L150 218 Q150 226 140 226 M150 226 Q160 226 160 222" fill="none" stroke="#A1A1AA" strokeWidth="1.8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <path d="M122 266 Q150 280 178 266 Q150 256 122 266 Z" fill="none" stroke="#52525B" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
            </svg>
          )}

          {showGuide && (
            <svg width={300} height={400} viewBox="0 0 300 400" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              <line x1="150" y1="24" x2="150" y2="365" stroke="#0071E3" strokeOpacity="0.38" strokeDasharray="4 4" strokeWidth="1.2" />
              <line x1="68" y1="108" x2="232" y2="108" stroke="#1D1D1F" strokeOpacity="0.45" strokeDasharray="5 3" strokeWidth="1.3" />
              <text x="150" y="102" textAnchor="middle" fill="#1D1D1F" fontSize="8" fontWeight="600">Zona segura 2 cm acima da sobrancelha</text>
              <ellipse cx="150" cy="126" rx="28" ry="12" fill="#0071E3" fillOpacity="0.06" stroke="#0071E3" strokeOpacity="0.32" strokeDasharray="2 2" />
              <ellipse cx="78" cy="162" rx="14" ry="20" fill="#1E7E4E" fillOpacity="0.06" stroke="#1E7E4E" strokeOpacity="0.32" strokeDasharray="2 2" />
              <ellipse cx="222" cy="162" rx="14" ry="20" fill="#1E7E4E" fillOpacity="0.06" stroke="#1E7E4E" strokeOpacity="0.32" strokeDasharray="2 2" />
              <ellipse cx="94" cy="256" rx="18" ry="24" fill="#1D1D1F" fillOpacity="0.05" stroke="#1D1D1F" strokeOpacity="0.28" strokeDasharray="2 2" />
              <ellipse cx="206" cy="256" rx="18" ry="24" fill="#1D1D1F" fillOpacity="0.05" stroke="#1D1D1F" strokeOpacity="0.28" strokeDasharray="2 2" />
            </svg>
          )}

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

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {DOSE_PALETTE.map((dose) => (
            <button
              key={dose.units}
              type="button"
              onClick={() => onSelectDose(dose.units)}
              title={`${dose.units}U ${dose.label}`}
              className={`min-h-[36px] min-w-[36px] h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold text-white transition cursor-pointer ${
                selectedDose === dose.units ? 'ring-2 ring-offset-2 ring-[#1D1D1F] scale-105' : 'opacity-85 hover:opacity-100'
              }`}
              style={{ backgroundColor: dose.color }}
            >
              {dose.units}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={props.onUndo} disabled={points.length === 0} className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-black/[0.12] px-3 py-1.5 text-xs font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] disabled:opacity-40 cursor-pointer"><RotateCcw className="h-3.5 w-3.5" /> Desfazer</button>
          <button type="button" onClick={props.onClear} disabled={points.length === 0} className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-40 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /> Limpar</button>
        </div>
      </div>

      <div className="space-y-1.5 rounded-2xl border border-black/[0.08] bg-[#F5F5F7] p-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1D1F]">
          <Sparkles className="h-3.5 w-3.5 text-[#0071E3]" />
          <span>Protocolos Prontos (clique para aplicar e arraste os pontos na foto)</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ANATOMICAL_PRESETS.map((preset) => (
            <button key={preset.id} type="button" onClick={() => props.onApplyPreset(preset.id)} title={preset.summary} className="inline-flex min-h-[36px] items-center rounded-xl border border-black/[0.1] bg-white px-3 py-1 text-xs font-medium text-[#1D1D1F] hover:border-[#1D1D1F] cursor-pointer">
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
