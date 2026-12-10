import { useEffect, useRef, useState } from 'react';
import { Award, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_PRIZE_SLICES,
  drawPrizeWheel,
  resolveWinnerIndex,
} from './roleta-draw';

export function RoletaInterativa() {
  const [slices, setSlices] = useState<string[]>([...DEFAULT_PRIZE_SLICES]);
  const [newSlice, setNewSlice] = useState('');
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    drawPrizeWheel(canvasRef.current, slices, rotation);
  }, [slices, rotation]);

  useEffect(() => {
    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
  }, []);

  function handleSpin() {
    if (spinning || slices.length < 2) return;
    setSpinning(true);
    setWinner(null);

    const startRot = rotation;
    const extraTurns = (5 + Math.random() * 4) * Math.PI * 2;
    const targetRot = startRot + extraTurns;
    const duration = 4200;
    const startTime = performance.now();

    function tick(now: number) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startRot + (targetRot - startRot) * eased;
      setRotation(current);

      if (t < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        setSpinning(false);
        const idx = resolveWinnerIndex(slices.length, current);
        setWinner(slices[idx] ?? null);
      }
    }

    animRef.current = requestAnimationFrame(tick);
  }

  function handleReset() {
    if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    setSpinning(false);
    setRotation(0);
    setWinner(null);
  }

  function handleAddSlice() {
    const trimmed = newSlice.trim();
    if (!trimmed || slices.length >= 12) return;
    setSlices((prev) => [...prev, trimmed]);
    setNewSlice('');
  }

  function handleUpdateSlice(idx: number, val: string) {
    setSlices((prev) => prev.map((item, i) => (i === idx ? val : item)));
  }

  function handleRemoveSlice(idx: number) {
    if (slices.length <= 2) return;
    setSlices((prev) => prev.filter((_, i) => i !== idx));
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 glass-card p-6 flex flex-col items-center gap-5">
        <canvas
          ref={canvasRef}
          className="w-full max-w-[400px] aspect-square"
          aria-label="Roleta interativa de prêmios"
        />

        {winner && (
          <div className="w-full max-w-md rounded-2xl bg-[var(--blush-soft)] border border-[var(--blush)] px-4 py-3 flex items-center justify-center gap-2 text-center">
            <Award width={18} height={18} className="text-[var(--blush)] shrink-0" />
            <span className="text-sm font-semibold text-[var(--ink)]">
              Prêmio sorteado: {winner}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleSpin}
            disabled={spinning || slices.length < 2}
            className="btn-primary text-sm"
          >
            <Sparkles width={16} height={16} />
            {spinning ? 'Girando roleta...' : 'Girar Roleta'}
          </button>
          <button type="button" onClick={handleReset} className="btn-secondary text-sm">
            <RotateCcw width={15} height={15} />
            Reiniciar
          </button>
        </div>
      </div>

      <div className="lg:col-span-5 glass-card p-5 space-y-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--muted)]">
            Configuração da Roleta
          </p>
          <h3 className="font-display text-2xl font-semibold text-[var(--ink)]">
            Fatias e Prêmios ({slices.length})
          </h3>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newSlice}
            onChange={(e) => setNewSlice(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddSlice();
            }}
            placeholder="Novo prêmio (ex: Limpeza de Pele)"
            className="ui-input text-base"
            aria-label="Adicionar novo prêmio"
          />
          <button
            type="button"
            onClick={handleAddSlice}
            disabled={!newSlice.trim() || slices.length >= 12}
            className="btn-gold text-xs px-4 shrink-0"
          >
            <Plus width={15} height={15} />
            Adicionar
          </button>
        </div>

        <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
          {slices.map((slice, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={slice}
                disabled={spinning}
                onChange={(e) => handleUpdateSlice(idx, e.target.value)}
                className="ui-input min-h-[40px] py-1.5 text-base"
                aria-label={`Prêmio ${idx + 1}`}
              />
              <button
                type="button"
                onClick={() => handleRemoveSlice(idx)}
                disabled={spinning || slices.length <= 2}
                className="p-2.5 rounded-xl border border-[var(--hairline)] hover:bg-[var(--blush-soft)] disabled:opacity-40 cursor-pointer"
                aria-label={`Remover ${slice}`}
              >
                <Trash2 width={15} height={15} className="text-[var(--muted)]" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
