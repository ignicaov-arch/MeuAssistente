import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { jsPDF } from 'jspdf';
import { Camera, Download, Lock } from 'lucide-react';
import { formatDateBr } from '../../../domain/csv-safe';
import { ToxinaHeader } from '../components/ToxinaHeader';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Falha ao carregar imagem'));
    img.src = src;
  });
}

export function AntesDepoisPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [beforeUrl, setBeforeUrl] = useState<string>('');
  const [afterUrl, setAfterUrl] = useState<string>('');
  const [beforeDate, setBeforeDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [afterDate, setAfterDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [lgpdChecked, setLgpdChecked] = useState(false);

  const handleFile = (setter: (url: string) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = async () => {
      ctx.fillStyle = '#faf8f7';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const drawSlot = async (url: string, label: string, x: number) => {
        ctx.fillStyle = '#e7e5e4';
        ctx.fillRect(x, 24, 440, 440);
        if (url) {
          const img = await loadImage(url);
          const scale = Math.min(440 / img.width, 440 / img.height);
          const w = img.width * scale;
          const h = img.height * scale;
          ctx.drawImage(img, x + (440 - w) / 2, 24 + (440 - h) / 2, w, h);
        } else {
          ctx.fillStyle = '#78716c';
          ctx.font = '600 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Selecione a foto', x + 220, 244);
        }
        ctx.fillStyle = '#292524';
        ctx.font = '600 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + 220, 496);
      };

      await drawSlot(beforeUrl, `ANTES - ${formatDateBr(beforeDate)}`, 24);
      await drawSlot(afterUrl, `DEPOIS - ${formatDateBr(afterDate)}`, 496);
    };

    void render();
  }, [beforeUrl, afterUrl, beforeDate, afterDate]);

  const canExport = lgpdChecked && Boolean(beforeUrl && afterUrl);

  const downloadImage = (mime: 'image/png' | 'image/jpeg', ext: 'png' | 'jpg') => {
    const canvas = canvasRef.current;
    if (!canvas || !canExport) return;
    const link = document.createElement('a');
    link.href = canvas.toDataURL(mime, 0.92);
    link.download = `antes-depois-${beforeDate}.${ext}`;
    link.click();
  };

  const downloadPdf = () => {
    const canvas = canvasRef.current;
    if (!canvas || !canExport) return;
    const dataUrl = canvas.toDataURL('image/png');
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    doc.setFontSize(14);
    doc.text('Comparativo Clínico - Antes e Depois', 14, 16);
    doc.addImage(dataUrl, 'PNG', 14, 24, 268, 148);
    doc.save(`antes-depois-${beforeDate}.pdf`);
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      <ToxinaHeader title="Antes e Depois (Processamento Local)" subtitle="Montagem comparativa lado a lado no navegador, sem envio de fotos para servidores." />
      <div className="grid gap-4 rounded-2xl border border-stone-200 bg-white p-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-stone-800">Foto Antes
            <input type="file" accept="image/*" onChange={handleFile(setBeforeUrl)} className="mt-1 block w-full text-base text-stone-600" />
          </label>
          <input type="date" value={beforeDate} onChange={(e) => setBeforeDate(e.target.value)} className="w-full rounded-xl border border-stone-300 px-3 py-1.5 text-base" />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-stone-800">Foto Depois
            <input type="file" accept="image/*" onChange={handleFile(setAfterUrl)} className="mt-1 block w-full text-base text-stone-600" />
          </label>
          <input type="date" value={afterDate} onChange={(e) => setAfterDate(e.target.value)} className="w-full rounded-xl border border-stone-300 px-3 py-1.5 text-base" />
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-stone-200 bg-white p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-stone-600">
          <Camera className="h-4 w-4 text-neutral-900" aria-hidden="true" />
          <span>Pré-visualização em Canvas HTML5 (100% local)</span>
        </div>
        <canvas ref={canvasRef} width={960} height={520} className="w-full rounded-xl border border-stone-200" />
      </div>

      <div className="mt-5 space-y-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-stone-900">
          <input type="checkbox" checked={lgpdChecked} onChange={(e) => setLgpdChecked(e.target.checked)} className="h-4 w-4 rounded border-stone-300 text-neutral-900" />
          <span>Conferi a autorização de uso de imagem</span>
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={!canExport} onClick={() => downloadImage('image/png', 'png')} className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-40">
            {canExport ? <Download className="h-4 w-4" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />} Exportar PNG
          </button>
          <button type="button" disabled={!canExport} onClick={() => downloadImage('image/jpeg', 'jpg')} className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-40">
            <Download className="h-4 w-4" aria-hidden="true" /> Exportar JPG
          </button>
          <button type="button" disabled={!canExport} onClick={downloadPdf} className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-900 disabled:opacity-40">
            <Download className="h-4 w-4" aria-hidden="true" /> Exportar PDF
          </button>
        </div>
      </div>
    </section>
  );
}
