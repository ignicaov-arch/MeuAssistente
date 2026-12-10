import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, FileDown, FlaskConical, X } from 'lucide-react';
import { FORMULA_PRESETS, type FormulaPreset } from '../../../data/toxina-catalog';
import { TOXINA_REFERENCES } from '../../../data/toxina-references';
import { generateClinicalPdf } from '../../../lib/pdf-export';
import { ToxinaHeader } from '../components/ToxinaHeader';

const FORMULA_CITATIONS: Record<string, readonly number[]> = {
  'zinco-fitase': [9, 1],
  'munapsys-tensine': [17, 18],
};

export function FormulasPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [modalFormula, setModalFormula] = useState<FormulaPreset | null>(null);
  const [patientName, setPatientName] = useState('');
  const [applicationDate, setApplicationDate] = useState(() => new Date().toISOString().slice(0, 10));

  function handleDownloadPrescription() {
    if (!modalFormula) return;
    const formattedDate = new Date(`${applicationDate}T12:00:00`).toLocaleDateString('pt-BR');
    generateClinicalPdf({
      title: `Receituário - ${modalFormula.name}`,
      patientName: patientName.trim() || 'Paciente',
      fileName: `receita-${modalFormula.id}-${patientName.trim() || 'paciente'}`,
      sections: [
        { heading: 'Identificação', lines: [`Paciente: ${patientName.trim() || 'Não informado'}`, `Data da aplicação / prescrição: ${formattedDate}`] },
        { heading: 'Prescrição Magistral', lines: [`Fórmula: ${modalFormula.name}`, `Composição: ${modalFormula.composition}`, `Posologia: ${modalFormula.posology}`] },
        { heading: 'Indicação Clínica', lines: [modalFormula.indication] },
      ],
    });
    setModalFormula(null);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <ToxinaHeader
        title="Fórmulas & Suplementação Clínica"
        subtitle="Protocolos coadjuvantes Zinco + Fitase e Munapsys + Tensine com receituário em PDF"
        backTo="/app/toxina"
      />

      <div className="grid gap-5 md:grid-cols-2">
        {FORMULA_PRESETS.map((formula) => {
          const isExpanded = expandedId === formula.id;
          const refIds = FORMULA_CITATIONS[formula.id] ?? [1];
          const refs = TOXINA_REFERENCES.filter((r) => refIds.includes(r.id));

          return (
            <div key={formula.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-teal-50 p-2.5 text-teal-700">
                    <FlaskConical className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{formula.name}</h3>
                    <p className="text-xs text-slate-500">{formula.subtitle}</p>
                  </div>
                </div>

                <div className="space-y-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                  <p><strong>Composição:</strong> {formula.composition}</p>
                  <p><strong>Posologia:</strong> {formula.posology}</p>
                  <p><strong>Indicação:</strong> {formula.indication}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : formula.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Fontes científicas ({refs.length})
                  {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>

                {isExpanded && (
                  <ul className="space-y-1.5 rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-600">
                    {refs.map((ref) => (
                      <li key={ref.id}>
                        <strong className="text-slate-800">{ref.topic}:</strong> {ref.citation}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="button"
                onClick={() => setModalFormula(formula)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
              >
                <FileDown className="h-4 w-4" />
                Gerar receita
              </button>
            </div>
          );
        })}
      </div>

      {modalFormula && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Gerar Receita - {modalFormula.name}</h3>
              <button type="button" onClick={() => setModalFormula(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100" aria-label="Fechar modal">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Nome da paciente</label>
              <input type="text" value={patientName} onChange={(e) => setPatientName(e.target.value)} placeholder="Nome completo" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Data da aplicação</label>
              <input type="date" value={applicationDate} onChange={(e) => setApplicationDate(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base" />
            </div>
            <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">{modalFormula.composition}</p>
              <p className="mt-1">{modalFormula.posology}</p>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalFormula(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700">
                Cancelar
              </button>
              <button type="button" onClick={handleDownloadPrescription} className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">
                <FileDown className="h-4 w-4" />
                Baixar PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
