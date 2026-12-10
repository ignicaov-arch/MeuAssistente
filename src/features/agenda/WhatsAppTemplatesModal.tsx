import { useMemo, useState } from 'react';
import { MessageCircle, Phone, X } from 'lucide-react';
import { SALES_SCRIPTS } from '../../data/scripts-sales';
import { formatBrlFromCents } from '../../domain/csv-safe';
import { formatDateBr, normalizeWaPhone, type AppointmentItem } from './agenda-types';
import { ModalBackdrop } from '../shell/ModalBackdrop';

interface WhatsAppTemplatesModalProps {
  appointment: AppointmentItem;
  onClose: () => void;
}

function interpolateTemplate(template: string, appt: AppointmentItem): string {
  return template
    .replace(/\[NOME\]/g, appt.patient_name)
    .replace(/\[PROCEDIMENTO\]/g, appt.procedure_name)
    .replace(/\[DATA\]/g, formatDateBr(appt.appointment_date))
    .replace(/\[HORA\]/g, appt.appointment_time)
    .replace(/\[VALOR\]/g, formatBrlFromCents(appt.amount_cents));
}

export function WhatsAppTemplatesModal({ appointment, onClose }: WhatsAppTemplatesModalProps) {
  const templates = useMemo(
    () =>
      SALES_SCRIPTS.filter(
        (s) => s.category === 'Agenda' || s.category === 'Confirmação 3 Etapas',
      ),
    [],
  );

  const [selectedId, setSelectedId] = useState(templates[0]?.id ?? '');
  const [message, setMessage] = useState(() =>
    templates[0] ? interpolateTemplate(templates[0].template, appointment) : '',
  );

  function selectTemplate(id: string) {
    setSelectedId(id);
    const found = templates.find((t) => t.id === id);
    if (found) setMessage(interpolateTemplate(found.template, appointment));
  }

  const rawDigits = (appointment.patient_phone ?? '').replace(/\D/g, '');
  const waDigits = normalizeWaPhone(appointment.patient_phone);
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;

  return (
    <ModalBackdrop ariaLabel="Mensagens rápidas WhatsApp">
      <div className="glass-card w-full max-w-xl p-6 space-y-4 max-h-[92vh] overflow-y-auto bg-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Comunicação Rápida</p>
            <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
              WhatsApp - {appointment.patient_name}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-[var(--blush-soft)] cursor-pointer" aria-label="Fechar">
            <X width={18} height={18} />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {templates.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => selectTemplate(tpl.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                selectedId === tpl.id
                  ? 'bg-[var(--blush)] text-white border-[var(--blush)]'
                  : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--hairline)] hover:bg-[var(--blush-soft)]'
              }`}
            >
              {tpl.title}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">
            Mensagem editável
          </label>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="ui-input min-h-[110px] text-base"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {rawDigits ? (
            <a href={`tel:${rawDigits}`} className="btn-secondary text-sm">
              <Phone width={16} height={16} className="shrink-0" />
              Ligar ({appointment.patient_phone})
            </a>
          ) : (
            <span className="text-xs text-[var(--muted)]">Sem telefone cadastrado</span>
          )}

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary text-sm"
          >
            <MessageCircle width={16} height={16} className="shrink-0" />
            Abrir no WhatsApp
          </a>
        </div>
      </div>
    </ModalBackdrop>
  );
}
