import { useMemo, useState } from 'react';
import { Cake, Check, Copy, MessageCircle } from 'lucide-react';
import { SALES_SCRIPTS } from '../../data/scripts-sales';
import { formatDateBr, normalizeWaPhone } from '../agenda/agenda-types';
import type { PatientRecord } from './PatientFormModal';

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

interface BirthdaysTabProps {
  patients: PatientRecord[];
}

export function BirthdaysTab({ patients }: BirthdaysTabProps) {
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth() + 1);
  const [copiedGroup, setCopiedGroup] = useState(false);

  const script1on1 = useMemo(
    () => SALES_SCRIPTS.find((s) => s.id === 'aniv-01')?.template ?? 'Parabéns pelo seu mês, [NOME]!',
    [],
  );
  const scriptGroup = useMemo(
    () => SALES_SCRIPTS.find((s) => s.id === 'aniv-02')?.template ?? 'Feliz aniversário às aniversariantes do mês!',
    [],
  );

  const birthdayPatients = useMemo(
    () =>
      patients.filter((p) => {
        if (!p.birth_date) return false;
        const monthPart = Number(p.birth_date.split('-')[1] ?? 0);
        return monthPart === selectedMonth;
      }),
    [patients, selectedMonth],
  );

  function build1on1WaLink(patient: PatientRecord): string {
    const firstName = patient.name.split(' ')[0] || patient.name;
    const msg = script1on1
      .replace(/\[NOME\]/g, firstName)
      .replace(/\[PROCEDIMENTO\]/g, 'procedimento')
      .replace(/\[DATA\]/g, 'esta semana');
    const waDigits = normalizeWaPhone(patient.phone);
    return waDigits
      ? `https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }

  async function copyGroupScript() {
    const msg = scriptGroup
      .replace(/\[PROCEDIMENTO\]/g, 'atendimento especial')
      .replace(/\[DATA\]/g, `o fim de ${MONTHS[selectedMonth - 1]}`);
    await navigator.clipboard.writeText(msg);
    setCopiedGroup(true);
    setTimeout(() => setCopiedGroup(false), 2000);
  }

  return (
    <div className="space-y-4">
      <div className="glass-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Cake width={20} height={20} className="text-[var(--blush)] shrink-0" />
          <div>
            <p className="text-sm font-semibold text-[var(--ink)]">Prospecção de Aniversariantes</p>
            <p className="text-xs text-[var(--muted)]">Filtre por mês e envie scripts de relacionamento 1-a-1 ou no Grupo VIP.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="ui-input !min-h-[40px] w-44 text-base"
            aria-label="Mês de aniversário"
          >
            {MONTHS.map((label, idx) => (
              <option key={label} value={idx + 1}>{label}</option>
            ))}
          </select>
          <button type="button" onClick={() => void copyGroupScript()} className="btn-secondary !min-h-[40px] text-xs">
            {copiedGroup ? <Check width={14} height={14} /> : <Copy width={14} height={14} />}
            {copiedGroup ? 'Script Grupo Copiado' : 'Copiar Script Grupo VIP'}
          </button>
        </div>
      </div>

      {birthdayPatients.length === 0 ? (
        <div className="glass-card p-6 text-sm text-[var(--muted)]">
          Nenhuma paciente aniversariante encontrada em {MONTHS[selectedMonth - 1]}.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {birthdayPatients.map((p) => (
            <div key={p.id} className="glass-card p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-[var(--ink)] truncate">{p.name}</p>
                <p className="text-xs text-[var(--muted)]">
                  Nascimento: {p.birth_date ? formatDateBr(p.birth_date) : '-'} · {p.phone}
                </p>
              </div>
              <a
                href={build1on1WaLink(p)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary !min-h-[36px] !px-3.5 text-xs shrink-0"
              >
                <MessageCircle width={14} height={14} />
                WhatsApp 1-a-1
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
