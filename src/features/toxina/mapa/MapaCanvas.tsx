import { useRef, useState } from 'react';
import { Camera, RotateCcw, Trash2, Upload, User, ZoomIn, ZoomOut } from 'lucide-react';

export interface DoseOption {
  units: number;
  label: string;
  color: string;
}

export const DOSE_PALETTE: readonly DoseOption[] = [
  { units: 1, label: 'Amarelo', color: '#eab308' },
  { units: 2, label: 'Vermelho', color: '#ef4444' },
  { units: 3, label: 'Verde', color: '#22c55e' },
  { units: 4, label: 'Azul', color: '#3b82f6' },
  { units: 5, label: 'Roxo', color: '#a855f7' },
  { units: 6, label: 'Laranja', color: '#f97316' },
  { units: 7, label: 'Preto', color: '#1c1917' },
] as const;

export interface MapPoint {
  id: string;
  xPct: number;
  yPct: number;
  units: number;
}

interface MapaCanvasProps {
  points: MapPoint[];
  selectedDose: number;
  onSelectDose: (units: number) => void;
  onAddPoint: (point: MapPoint) => void;
  onRemovePoint: (id: string) => void;
  onUndo: () => void;
  onClear: () => void;
}

export function MapaCanvas({ points, selectedDose, onSelectDose, onAddPoint, onRemovePoint, onUndo, onClear }: MapaCanvasProps) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button[data-point-id]')) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const xPct = Math.min(98, Math.max(2, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(98, Math.max(2, ((e.clientY - rect.top) / rect.height) * 100));
    onAddPoint({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, xPct: Number(xPct.toFixed(2)), yPct: Number(yPct.toFixed(2)), units: selectedDose });
  };

  const getColor = (units: number) => DOSE_PALETTE.find((item) => item.units === units)?.color ?? '#1c1917';

  return (
    <section className="space-y-4 rounded-3xl border border-stone-200 bg-white p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50">
            <Upload className="h-3.5 w-3.5" /> Foto frontal
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50">
            <Camera className="h-3.5 w-3.5" /> Câmera
            <input type="file" accept="image/*" capture="user" onChange={handleFileChange} className="hidden" />
          </label>
          <button type="button" onClick={() => setPhotoUrl(null)} className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium ${!photoUrl ? 'border-rose-700 bg-rose-50 text-rose-900' : 'border-stone-300 text-stone-700 hover:bg-stone-50'}`}>
            <User className="h-3.5 w-3.5" /> Rosto ilustrado
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))} className="rounded-lg border border-stone-300 p-1.5 text-stone-700 hover:bg-stone-50" aria-label="Diminuir zoom"><ZoomOut className="h-4 w-4" /></button>
          <span className="min-w-11 text-center text-xs font-semibold text-stone-700">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(2, Number((z + 0.2).toFixed(1))))} className="rounded-lg border border-stone-300 p-1.5 text-stone-700 hover:bg-stone-50" aria-label="Aumentar zoom"><ZoomIn className="h-4 w-4" /></button>
          <button type="button" onClick={onUndo} disabled={points.length === 0} className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-40 min-h-[36px]"><RotateCcw className="h-3.5 w-3.5" /> Desfazer</button>
          <button type="button" onClick={onClear} disabled={points.length === 0} className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-40 min-h-[36px]"><Trash2 className="h-3.5 w-3.5" /> Limpar</button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {DOSE_PALETTE.map((dose) => (
          <button key={dose.units} type="button" onClick={() => onSelectDose(dose.units)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${selectedDose === dose.units ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'}`}>
            <span className="h-2.5 w-2.5 rounded-full border border-white/60" style={{ backgroundColor: dose.color }} />
            {dose.units}U {dose.label}
          </button>
        ))}
      </div>

      <div className="overflow-auto rounded-2xl border border-stone-200 bg-stone-50 p-3">
        <div ref={stageRef} onClick={handleStageClick} style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }} className="relative mx-auto aspect-[3/4] w-full max-w-sm cursor-crosshair select-none overflow-hidden rounded-lg bg-white shadow-xs transition-transform">
          {photoUrl ? (
            <img src={photoUrl} alt="Foto frontal para marcação" className="h-full w-full object-cover" />
          ) : (
            <svg width={300} height={400} viewBox="0 0 300 400" className="h-full w-full shrink-0 text-stone-400" aria-label="Rosto ilustrado para mapeamento">
              <path d="M150 38 C95 38 66 86 68 156 C70 230 98 308 150 332 C202 308 230 230 232 156 C234 86 205 38 150 38 Z" fill="#fdf8f6" stroke="#a8a29e" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
              <path d="M106 312 L106 378 M194 312 L194 378" stroke="#d6d3d1" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <path d="M92 142 Q115 128 134 140 M166 140 Q185 128 208 142" fill="none" stroke="#78716c" strokeWidth="2.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <ellipse cx="114" cy="158" rx="16" ry="7" fill="none" stroke="#78716c" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
              <ellipse cx="186" cy="158" rx="16" ry="7" fill="none" stroke="#78716c" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
              <path d="M150 156 L150 218 Q150 226 140 226 M150 226 Q160 226 160 222" fill="none" stroke="#a8a29e" strokeWidth="1.8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <path d="M122 266 Q150 280 178 266 Q150 256 122 266 Z" fill="none" stroke="#78716c" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
              <line x1="150" y1="30" x2="150" y2="340" stroke="#e7e5e4" strokeDasharray="4 4" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
            </svg>
          )}
          {points.map((pt) => (
            <button key={pt.id} type="button" data-point-id={pt.id} onClick={() => onRemovePoint(pt.id)} title="Clique para remover este ponto" style={{ left: `${pt.xPct}%`, top: `${pt.yPct}%`, backgroundColor: getColor(pt.units) }} className="absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white shadow-md hover:scale-110">
              {pt.units}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-stone-500">Toque na área facial para adicionar pontos. Clique sobre um ponto marcado para removê-lo.</p>
    </section>
  );
}
