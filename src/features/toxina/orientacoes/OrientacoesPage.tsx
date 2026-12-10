import { useState } from 'react';
import { CalendarPlus, FileDown, MessageCircle, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { POST_CARE_INSTRUCTIONS } from '../../../data/toxina-catalog';
import { generateClinicalPdf } from '../../../lib/pdf-export';
import { ToxinaHeader } from '../components/ToxinaHeader';

function addDaysIso(baseIso: string, days: number): string {
  const date = new Date(`${baseIso}T12:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function addMonthsIso(baseIso: string, months: number): string {
  const date = new Date(`${baseIso}T12:00:00`);
  date.setMonth(date.getMonth() + months);
  return date.toISOString().slice(0, 10);
}

function toGoogleCalendarUrl(patientName: string, dateIso: string, notes: string): string {
  const day = dateIso.replace(/-/g, '');
  const title = encodeURIComponent(`Retorno Toxina Botulínica - ${patientName || 'Paciente'}`);
  const details = encodeURIComponent(notes || 'Reavaliação pós-procedimento de toxina botulínica.');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${day}/${day}&details=${details}`;
}

export function OrientacoesPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [patientName, setPatientName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [applicationDate, setApplicationDate] = useState(today);
  const [returnPreset, setReturnPreset] = useState<'15' | '30' | 'custom'>('15');
  const [returnDate, setReturnDate] = useState(() => addDaysIso(today, 15));
  const [nextAppDate, setNextAppDate] = useState(() => addMonthsIso(today, 4));
  const [items, setItems] = useState<string[]>([...POST_CARE_INSTRUCTIONS]);
  const [notes, setNotes] = useState('');

  function handlePreset(preset: '15' | '30' | 'custom') {
    setReturnPreset(preset);
    if (preset === '15') setReturnDate(addDaysIso(applicationDate, 15));
    if (preset === '30') setReturnDate(addDaysIso(applicationDate, 30));
  }

  function handleAppDateChange(val: string) {
    setApplicationDate(val);
    if (returnPreset === '15') setReturnDate(addDaysIso(val, 15));
    if (returnPreset === '30') setReturnDate(addDaysIso(val, 30));
    setNextAppDate(addMonthsIso(val, 4));
  }

  function handleWhatsApp() {
    const digits = whatsapp.replace(/\D/g, '');
    const formattedReturn = new Date(`${returnDate}T12:00:00`).toLocaleDateString('pt-BR');
    const formattedNext = new Date(`${nextAppDate}T12:00:00`).toLocaleDateString('pt-BR');
    const msg = [
      `Olá${patientName ? `, ${patientName}` : ''}! Seguem suas orientações pós-toxina:`,
      ...items.map((item, idx) => `${idx + 1}. ${item}`),
      `Retorno agendado: ${formattedReturn}`,
      `Previsão de próxima aplicação (+4 meses): ${formattedNext}`,
      notes ? `Observações: ${notes}` : '',
    ].filter(Boolean).join('\n');
    const base = digits ? `https://wa.me/55${digits}` : 'https://wa.me/';
    window.open(`${base}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  }

  function handlePdf() {
    generateClinicalPdf({
      title: 'Orientações Pós-Procedimento - Toxina Botulínica',
      patientName: patientName || 'Paciente',
      fileName: `orientacoes-${patientName || 'paciente'}`,
      sections: [
        { heading: 'Cuidados Pós-Aplicação', lines: items.map((item, i) => `${i + 1}. ${item}`) },
        {
          heading: 'Datas de Acompanhamento',
          lines: [
            `Data da aplicação: ${new Date(`${applicationDate}T12:00:00`).toLocaleDateString('pt-BR')}`,
            `Retorno de reavaliação: ${new Date(`${returnDate}T12:00:00`).toLocaleDateString('pt-BR')}`,
            `Próxima aplicação prevista: ${new Date(`${nextAppDate}T12:00:00`).toLocaleDateString('pt-BR')}`,
            ...(notes ? [`Observações: ${notes}`] : []),
          ],
        },
      ],
    });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <ToxinaHeader
        title="Orientações Pós-Procedimento"
        subtitle="Checklist editável, agenda de retorno e lembretes para a paciente"
        backTo="/app/toxina"
      />
      <div className="flex justify-end">
        <button type="button" onClick={() => setItems([...POST_CARE_INSTRUCTIONS])} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
          <RotateCcw className="h-3.5 w-3.5" />
          Restaurar texto padrão
        </button>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Nome da paciente</label>
          <input type="text" value={patientName} onChange={(e) => setPatientName(e.target.value)} placeholder="Ex: Maria Clara" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">WhatsApp (DDD + número)</label>
          <input type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="31999999999" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Data da aplicação</label>
          <input type="date" value={applicationDate} onChange={(e) => handleAppDateChange(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base" />
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Instruções editáveis ({items.length})</h3>
          <button type="button" onClick={() => setItems((prev) => [...prev, ''])} className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100">
            <Plus className="h-3.5 w-3.5" />
            Adicionar item
          </button>
        </div>
        {items.map((item, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <span className="mt-2 text-xs font-bold text-slate-400">{idx + 1}.</span>
            <input type="text" value={item} onChange={(e) => setItems((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))} className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-base" />
            <button type="button" onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Remover item">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">Data de retorno</label>
          <div className="flex gap-2">
            {([
              { id: '15', label: '15 dias' },
              { id: '30', label: '30 dias' },
              { id: 'custom', label: 'Personalizado' },
            ] as const).map((p) => (
              <button key={p.id} type="button" onClick={() => handlePreset(p.id)} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${returnPreset === p.id ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                {p.label}
              </button>
            ))}
          </div>
          <input type="date" value={returnDate} onChange={(e) => { setReturnPreset('custom'); setReturnDate(e.target.value); }} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base" />
        </div>
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">Próxima aplicação (+4 meses)</label>
          <input type="date" value={nextAppDate} onChange={(e) => setNextAppDate(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base" />
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Observações clínicas adicionais..." className="w-full rounded-lg border border-slate-300 p-2 text-base" />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={handlePdf} className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
          <FileDown className="h-4 w-4" />
          Exportar PDF
        </button>
        <button type="button" onClick={handleWhatsApp} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
          <MessageCircle className="h-4 w-4" />
          Enviar lembrete WhatsApp
        </button>
        <a href={toGoogleCalendarUrl(patientName, returnDate, notes)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-100">
          <CalendarPlus className="h-4 w-4" />
          Adicionar retorno no Google Agenda
        </a>
      </div>
    </div>
  );
}
