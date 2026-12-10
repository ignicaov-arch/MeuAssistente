import { useMemo, useState } from 'react';
import { Calendar, Download, FileDown, MessageCircle, PenTool, Save } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { TOXINA_BRANDS, calculateSyringeDraw, type DilutionMode, type SyringeType, type ToxinaBrand } from '../../../domain/toxina-calc';
import { sanitizeUrl } from '../../../lib/safe-url';
import { renderAnnotatedMapDataUrl } from './mapa-export';
import { DOSE_PALETTE, type MapPoint } from './mapa-presets';

interface MapaSummaryProps {
  photoUrl: string | null;
  showGuide: boolean;
  points: MapPoint[];
  patientName: string;
  onPatientNameChange: (v: string) => void;
  brand: ToxinaBrand;
  onBrandChange: (v: ToxinaBrand) => void;
  batchCode: string;
  onBatchCodeChange: (v: string) => void;
  expiryLabel: string;
  onExpiryLabelChange: (v: string) => void;
  dilutionMode: DilutionMode;
  onDilutionModeChange: (v: DilutionMode) => void;
  syringeType: SyringeType;
  onSyringeTypeChange: (v: SyringeType) => void;
  patientSignature: string | null;
  professionalSignature: string | null;
  onOpenSignature: (role: 'patient' | 'professional') => void;
  onSave: () => void;
  saving: boolean;
}

export function MapaSummary(props: MapaSummaryProps) {
  const { photoUrl, showGuide, points, patientName, brand, batchCode, expiryLabel, dilutionMode, syringeType } = props;
  const [exporting, setExporting] = useState(false);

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
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text('Mapa de Aplicação - Toxina Botulínica', 14, 18);
      doc.setFontSize(10);
      doc.text(`Paciente: ${patientName || 'Não informado'}`, 14, 28);
      doc.text(`Marca: ${brand} | Lote: ${batchCode || '-'} | Validade: ${expiryLabel || '-'}`, 14, 34);
      doc.text(`Diluição: ${dilutionMode} | Seringa: ${syringeType} | Total: ${totalUnits}U (${draw.syringesNeeded} seringa(s))`, 14, 40);

      const mapPng = await renderAnnotatedMapDataUrl(photoUrl, points, showGuide);
      if (mapPng) doc.addImage(mapPng, 'PNG', 14, 46, 82, 109);

      let y = 52;
      grouped.forEach((g) => {
        doc.text(`${g.units}U (${g.label}): ${g.count} pt(s) = ${g.count * g.units}U`, 104, y);
        y += 7;
      });
      const sigY = 166;
      if (props.patientSignature) {
        doc.text('Assinatura Paciente:', 14, sigY);
        doc.addImage(props.patientSignature, 'PNG', 14, sigY + 2, 60, 24);
      }
      if (props.professionalSignature) {
        doc.text('Assinatura Profissional:', 110, sigY);
        doc.addImage(props.professionalSignature, 'PNG', 110, sigY + 2, 60, 24);
      }
      doc.save(`mapa-toxina-${slug}.pdf`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <aside className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
      <h2 className="font-serif text-xl font-semibold text-stone-900">Resumo Clínico &amp; Exportação</h2>
      <div className="grid grid-cols-2 gap-3 rounded-xl bg-rose-50/70 p-3.5">
        <div><span className="text-xs text-stone-600">Total padrão</span><p className="text-2xl font-bold text-rose-800">{totalUnits}U</p></div>
        <div><span className="text-xs text-stone-600">Seringas necessárias</span><p className="text-2xl font-bold text-stone-900">{draw.syringesNeeded}</p></div>
      </div>

      {grouped.length > 0 ? (
        <ul className="space-y-1.5 text-xs">
          {grouped.map((g) => (
            <li key={g.units} className="flex items-center justify-between rounded-lg border border-stone-100 px-3 py-1.5">
              <span className="inline-flex items-center gap-2 font-medium text-stone-700"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: g.color }} />{g.units}U {g.label} ({g.count} pts)</span>
              <strong className="text-stone-900">{g.count * g.units}U</strong>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="space-y-2.5 text-xs">
        <input type="text" placeholder="Nome da paciente *" value={patientName} onChange={(e) => props.onPatientNameChange(e.target.value)} className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base" />
        <div className="grid grid-cols-2 gap-2">
          <select value={brand} onChange={(e) => props.onBrandChange(e.target.value as ToxinaBrand)} className="rounded-xl border border-stone-300 px-2.5 py-2 text-base">
            {TOXINA_BRANDS.map((b) => <option key={b.brand} value={b.brand}>{b.brand}</option>)}
          </select>
          <select value={dilutionMode} onChange={(e) => props.onDilutionModeChange(e.target.value as DilutionMode)} className="rounded-xl border border-stone-300 px-2.5 py-2 text-base">
            <option value="seca">Seca (100U/mL)</option>
            <option value="molhada">Molhada (50U/mL)</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input type="text" placeholder="Lote (opcional)" value={batchCode} onChange={(e) => props.onBatchCodeChange(e.target.value)} className="rounded-xl border border-stone-300 px-3 py-2 text-base" />
          <input type="text" placeholder="Validade (opcional)" value={expiryLabel} onChange={(e) => props.onExpiryLabelChange(e.target.value)} className="rounded-xl border border-stone-300 px-3 py-2 text-base" />
        </div>
        <select value={syringeType} onChange={(e) => props.onSyringeTypeChange(e.target.value as SyringeType)} className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-base">
          <option value="0.3mL">Seringa 0,3 mL</option>
          <option value="0.5mL">Seringa 0,5 mL</option>
          <option value="1mL_1by1">Seringa 1,0 mL (1 em 1)</option>
          <option value="1mL_2by2">Seringa 1,0 mL (2 em 2)</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => props.onOpenSignature('patient')} className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"><PenTool className="h-3.5 w-3.5" /> {props.patientSignature ? 'Paciente OK' : 'Assin. Paciente'}</button>
        <button type="button" onClick={() => props.onOpenSignature('professional')} className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"><PenTool className="h-3.5 w-3.5" /> {props.professionalSignature ? 'Profissional OK' : 'Assin. Profissional'}</button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button type="button" onClick={props.onSave} disabled={props.saving || !patientName.trim()} className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl bg-rose-700 px-2.5 py-2.5 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50"><Save className="h-3.5 w-3.5" /> {props.saving ? 'Salvando...' : 'Salvar'}</button>
        <button type="button" onClick={() => void handleDownloadPng()} disabled={exporting} className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-stone-300 px-2.5 py-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 disabled:opacity-50"><Download className="h-3.5 w-3.5" /> Foto PNG</button>
        <button type="button" onClick={() => void handlePdf()} disabled={exporting} className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-stone-300 px-2.5 py-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 disabled:opacity-50"><FileDown className="h-3.5 w-3.5" /> PDF</button>
      </div>

      <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs">
        <p className="mb-2 font-semibold text-stone-700">Lembrete de Retorno (15 dias)</p>
        <div className="flex flex-wrap gap-2">
          <a href={sanitizeUrl(whatsappUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 font-medium text-white hover:bg-emerald-800"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp</a>
          <a href={sanitizeUrl(gcalUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 font-medium text-stone-700 hover:bg-stone-100"><Calendar className="h-3.5 w-3.5" /> Google Agenda</a>
        </div>
      </div>
    </aside>
  );
}
