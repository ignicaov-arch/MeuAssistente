import { useMemo, useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, Download, FileDown, MessageCircle, PenTool, Save } from 'lucide-react';
import { AppleSelect } from '../../../components/AppleSelect';
import { TOXINA_BRANDS, calculateSyringeDraw, type DilutionMode, type SyringeType, type ToxinaBrand } from '../../../domain/toxina-calc';
import { sanitizeUrl } from '../../../lib/safe-url';
import { renderAnnotatedMapDataUrl } from './mapa-export';
import { generateMapaClinicalPdf } from './mapa-pdf';
import { DOSE_PALETTE, type MapPoint } from './mapa-presets';

interface MapaSummaryProps {
  photoUrl: string | null;
  showGuide: boolean;
  points: MapPoint[];
  patientName: string;
  brand: ToxinaBrand;
  onBrandChange: (v: ToxinaBrand) => void;
  batchCode: string;
  onBatchCodeChange: (v: string) => void;
  expiryLabel: string;
  onExpiryLabelChange: (v: string) => void;
  dilutionMode: DilutionMode;
  syringeType: SyringeType;
  patientSignature: string | null;
  professionalSignature: string | null;
  professionalName: string;
  professionalCouncil: string;
  onOpenSignature: (role: 'patient' | 'professional') => void;
  onSave: () => void;
  saving: boolean;
}

const SYRINGE_LABELS: Record<SyringeType, string> = {
  '0.3mL': '0,3 mL',
  '0.5mL': '0,5 mL',
  '1mL_1by1': '1 mL',
  '1mL_2by2': '1 mL',
};

export function MapaSummary(props: MapaSummaryProps) {
  const { photoUrl, showGuide, points, patientName, brand, batchCode, expiryLabel, dilutionMode, syringeType } = props;
  const [exporting, setExporting] = useState(false);
  const [showProductData, setShowProductData] = useState(false);

  const grouped = useMemo(
    () => DOSE_PALETTE.map((d) => ({ ...d, count: points.filter((p) => p.units === d.units).length })).filter((i) => i.count > 0),
    [points],
  );
  const totalUnits = useMemo(() => points.reduce((sum, p) => sum + p.units, 0), [points]);
  const draw = useMemo(
    () => calculateSyringeDraw({ brand, vialUnits: brand === 'Dysport' ? 300 : 100, dilution: dilutionMode, syringeType, desiredStandardUnits: totalUnits }),
    [brand, dilutionMode, syringeType, totalUnits],
  );
  const returnDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d;
  }, []);

  const ymd = returnDate.toISOString().slice(0, 10).replace(/-/g, '');
  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Retorno Toxina (15 dias) - ${patientName || 'Paciente'}`)}&dates=${ymd}/${ymd}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`Olá ${patientName || ''}! Lembrete da sua reavaliação de toxina botulínica em 15 dias (${returnDate.toLocaleDateString('pt-BR')}).`)}`;
  const slug = (patientName || 'paciente').toLowerCase().replace(/\s+/g, '-');

  const handleDownloadPng = async () => {
    setExporting(true);
    try {
      const pngUrl = await renderAnnotatedMapDataUrl(photoUrl, points, showGuide);
      if (!pngUrl) return;
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `mapa-facial-${slug}.png`;
      a.click();
    } finally {
      setExporting(false);
    }
  };

  const handlePdf = async () => {
    setExporting(true);
    try {
      await generateMapaClinicalPdf({
        photoUrl, showGuide, points, patientName, brand, batchCode, expiryLabel,
        dilutionMode, syringeType, totalUnits, syringesNeeded: draw.syringesNeeded,
        volumeMl: draw.volumeMl, syringeMarks: draw.ticks,
        patientSignature: props.patientSignature, professionalSignature: props.professionalSignature,
        professionalName: props.professionalName, professionalCouncil: props.professionalCouncil,
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <aside className="glass-card p-5 space-y-4">
      <h2 className="text-lg font-semibold text-[#1D1D1F]">Resumo</h2>

      {grouped.length > 0 ? (
        <ul className="space-y-1.5 text-xs">
          {grouped.map((g) => (
            <li key={g.units} className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-white px-3 py-2">
              <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: g.color }} />
                {g.count} ponto(s) {g.label.toLowerCase()} ({g.units}U)
              </span>
              <strong className="text-[#1D1D1F]">{g.count * g.units}U</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-[#6E6E73]">Marque os pontos na foto ou aplique um protocolo pronto.</p>
      )}

      <div className="rounded-2xl bg-[#1D1D1F] p-4 text-white space-y-1">
        <p className="text-2xl font-bold tracking-tight">{totalUnits}U padrão no total</p>
        <p className="text-xs text-white/80">
          Preparar {draw.syringesNeeded} seringa(s) de {SYRINGE_LABELS[syringeType]} (aspirar {draw.volumeMl} mL · {draw.ticks} risquinhos)
        </p>
      </div>

      <div className="rounded-xl border border-black/[0.08] bg-[#F5F5F7] p-3">
        <button type="button" onClick={() => setShowProductData((v) => !v)} className="w-full min-h-[36px] flex items-center justify-between text-xs font-semibold text-[#1D1D1F] cursor-pointer">
          <span>Dados do produto (opcional)</span>
          {showProductData ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        {showProductData && (
          <div className="mt-3 space-y-2.5">
            <AppleSelect
              value={brand}
              onChange={(v) => props.onBrandChange(v as ToxinaBrand)}
              options={TOXINA_BRANDS.map((b) => ({ value: b.brand, label: b.brand }))}
            />
            <div className="grid grid-cols-2 gap-2">
              <input type="text" placeholder="Lote" value={batchCode} onChange={(e) => props.onBatchCodeChange(e.target.value)} className="ui-input text-base" />
              <input type="text" placeholder="Validade" value={expiryLabel} onChange={(e) => props.onExpiryLabelChange(e.target.value)} className="ui-input text-base" />
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => props.onOpenSignature('patient')} className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-black/[0.12] bg-white px-3 py-2 text-xs font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] cursor-pointer"><PenTool className="h-3.5 w-3.5" /> {props.patientSignature ? 'Paciente OK' : 'Assin. Paciente'}</button>
        <button type="button" onClick={() => props.onOpenSignature('professional')} className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-black/[0.12] bg-white px-3 py-2 text-xs font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] cursor-pointer"><PenTool className="h-3.5 w-3.5" /> {props.professionalSignature ? 'Profissional OK' : 'Assin. Profissional'}</button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button type="button" onClick={props.onSave} disabled={props.saving || !patientName.trim()} className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#1D1D1F] px-2.5 py-2 text-xs font-semibold text-white hover:bg-[#2E2E32] disabled:opacity-50 cursor-pointer"><Save className="h-3.5 w-3.5" /> {props.saving ? 'Salvando...' : 'Salvar'}</button>
        <button type="button" onClick={() => void handleDownloadPng()} disabled={exporting} className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-black/[0.12] bg-white px-2.5 py-2 text-xs font-semibold text-[#1D1D1F] hover:bg-[#F5F5F7] disabled:opacity-50 cursor-pointer"><Download className="h-3.5 w-3.5" /> Foto PNG</button>
        <button type="button" onClick={() => void handlePdf()} disabled={exporting} className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#0071E3] px-2.5 py-2 text-xs font-semibold text-white hover:bg-[#0062C4] disabled:opacity-50 cursor-pointer"><FileDown className="h-3.5 w-3.5" /> PDF</button>
      </div>

      <div className="rounded-xl border border-black/[0.08] bg-[#F5F5F7] p-3 text-xs">
        <p className="mb-2 font-semibold text-[#1D1D1F]">Lembrete de Retorno (15 dias)</p>
        <div className="flex flex-wrap gap-2">
          <a href={sanitizeUrl(whatsappUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-[#1E7E4E] px-2.5 py-1.5 font-medium text-white hover:opacity-90"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp</a>
          <a href={sanitizeUrl(gcalUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-black/[0.12] bg-white px-2.5 py-1.5 font-medium text-[#1D1D1F] hover:bg-black/[0.03]"><Calendar className="h-3.5 w-3.5" /> Google Agenda</a>
        </div>
      </div>
    </aside>
  );
}
