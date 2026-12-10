import { useEffect, useMemo, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, FileDown, Palette, Sparkles } from 'lucide-react';
import {
  STUDIO_CATEGORIES,
  STUDIO_TEMPLATES,
  type StudioCategory,
  type StudioTemplatePreset,
} from '../../data/studio-templates';
import { drawStudioMaterial, THEME_PRESETS, type ThemePresetId } from './studio-canvas-draw';

interface StudioCanvasEditorProps {
  initialCategory?: string | null;
}

function resolveCategory(raw?: string | null): StudioCategory {
  if (!raw) return STUDIO_CATEGORIES[0];
  const q = raw.trim().toLowerCase();
  const exact = STUDIO_CATEGORIES.find((c) => c.toLowerCase() === q);
  if (exact) return exact;
  return (
    STUDIO_CATEGORIES.find(
      (c) => c.toLowerCase().includes(q) || q.includes(c.toLowerCase().split(' ')[0]),
    ) ?? STUDIO_CATEGORIES[0]
  );
}

export function StudioCanvasEditor({ initialCategory }: StudioCanvasEditorProps) {
  const [category, setCategory] = useState<StudioCategory>(() => resolveCategory(initialCategory));
  const templatesInCat = useMemo(
    () => STUDIO_TEMPLATES.filter((t) => t.category === category),
    [category],
  );
  const [selectedId, setSelectedId] = useState<string>(() => templatesInCat[0]?.id ?? '');
  const activeTemplate: StudioTemplatePreset = useMemo(
    () => templatesInCat.find((t) => t.id === selectedId) ?? templatesInCat[0] ?? STUDIO_TEMPLATES[0],
    [templatesInCat, selectedId],
  );

  const [title, setTitle] = useState(activeTemplate.defaultTitle);
  const [subtitle, setSubtitle] = useState(activeTemplate.defaultSubtitle);
  const [offer, setOffer] = useState(activeTemplate.defaultCta);
  const [validity, setValidity] = useState(activeTemplate.defaultFooter);
  const [clinicName, setClinicName] = useState('Clínica MeuAssistente');
  const [whatsapp, setWhatsapp] = useState('(31) 99999-0000');
  const [themeId, setThemeId] = useState<ThemePresetId>('template');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  function applyTemplateDefaults(tpl: StudioTemplatePreset) {
    setSelectedId(tpl.id);
    setTitle(tpl.defaultTitle);
    setSubtitle(tpl.defaultSubtitle);
    setOffer(tpl.defaultCta);
    setValidity(tpl.defaultFooter);
  }

  function handleCategoryChange(nextCat: StudioCategory) {
    setCategory(nextCat);
    const first = STUDIO_TEMPLATES.find((t) => t.category === nextCat);
    if (first) applyTemplateDefaults(first);
  }

  useEffect(() => {
    if (!canvasRef.current) return;
    drawStudioMaterial(canvasRef.current, {
      template: activeTemplate,
      title,
      subtitle,
      offer,
      validity,
      clinicName,
      whatsapp,
      themeId,
    });
  }, [activeTemplate, title, subtitle, offer, validity, clinicName, whatsapp, themeId]);

  function handleDownloadPng() {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `${activeTemplate.id}.png`;
    link.href = canvasRef.current.toDataURL('image/png', 1.0);
    link.click();
  }

  function handleDownloadPdf() {
    if (!canvasRef.current) return;
    const { widthPx, heightPx, id } = activeTemplate;
    const orientation = widthPx >= heightPx ? 'landscape' : 'portrait';
    const doc = new jsPDF({ orientation, unit: 'px', format: [widthPx, heightPx] });
    doc.addImage(canvasRef.current.toDataURL('image/png', 1.0), 'PNG', 0, 0, widthPx, heightPx);
    doc.save(`${id}.pdf`);
  }

  const themeKeys = Object.keys(THEME_PRESETS) as Array<Exclude<ThemePresetId, 'template'>>;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {STUDIO_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryChange(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              category === cat
                ? 'bg-[var(--blush)] text-white border-[var(--blush)]'
                : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--hairline)] hover:bg-[var(--blush-soft)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 glass-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5 uppercase tracking-widest">
              <Sparkles width={14} height={14} /> Editor Interno
            </span>
            <span>{activeTemplate.aspectLabel}</span>
          </div>

          {templatesInCat.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {templatesInCat.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplateDefaults(tpl)}
                  className={`px-3 py-1 rounded-lg text-xs border cursor-pointer ${
                    activeTemplate.id === tpl.id
                      ? 'bg-[var(--blush-soft)] text-[var(--blush)] border-[var(--blush)] font-medium'
                      : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--hairline)]'
                  }`}
                >
                  {tpl.name}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-3">
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título" className="ui-input text-base" aria-label="Título do material" />
            <textarea rows={2} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Subtítulo" className="ui-input min-h-[70px] text-base" aria-label="Subtítulo" />
            <input type="text" value={offer} onChange={(e) => setOffer(e.target.value)} placeholder="Oferta / Benefício / CTA" className="ui-input text-base" aria-label="Oferta ou benefício" />
            <input type="text" value={validity} onChange={(e) => setValidity(e.target.value)} placeholder="Validade / Rodapé" className="ui-input text-base" aria-label="Validade" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" value={clinicName} onChange={(e) => setClinicName(e.target.value)} placeholder="Nome da Clínica" className="ui-input text-base" aria-label="Nome da clínica" />
              <input type="text" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="WhatsApp" className="ui-input text-base" aria-label="WhatsApp" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
              <Palette width={14} height={14} /> <span>Paleta de Cores</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setThemeId('template')}
                className={`px-3 py-1.5 rounded-full text-xs border cursor-pointer ${themeId === 'template' ? 'bg-[var(--ink)] text-white border-[var(--ink)]' : 'bg-[var(--bg)] border-[var(--hairline)]'}`}
              >
                Original
              </button>
              {themeKeys.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setThemeId(key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border cursor-pointer ${themeId === key ? 'bg-[var(--ink)] text-white border-[var(--ink)]' : 'bg-[var(--bg)] border-[var(--hairline)]'}`}
                >
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: THEME_PRESETS[key].accent }} />
                  {THEME_PRESETS[key].label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button type="button" onClick={handleDownloadPng} className="btn-primary text-xs min-h-[36px]">
              <Download width={15} height={15} /> Baixar PNG
            </button>
            <button type="button" onClick={handleDownloadPdf} className="btn-gold text-xs min-h-[36px]">
              <FileDown width={15} height={15} /> Baixar PDF
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 glass-card p-5 flex flex-col items-center justify-center bg-[var(--bg)]">
          <canvas ref={canvasRef} className="max-w-full max-h-[540px] w-auto h-auto rounded-xl shadow-md border border-[var(--hairline)]" />
          <p className="mt-3 text-xs text-[var(--muted)]">
            {activeTemplate.name} - {activeTemplate.widthPx} x {activeTemplate.heightPx} px
          </p>
        </div>
      </div>
    </div>
  );
}
