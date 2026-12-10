import { useState } from 'react';
import { CalendarPlus, CheckCircle2, Edit3, ExternalLink, MessageCircle, Plus, Sparkles, Trash2 } from 'lucide-react';
import { AppleSelect } from '../../components/AppleSelect';
import type { CalendarScheduleItem } from '../../data/campaigns-types';
import { formatBrlFromCents } from '../../domain/csv-safe';
import {
  buildGoogleCalendarTemplateUrl,
  formatDateBr,
  parseIcsTimeLabel,
  type AppointmentItem,
  type GoogleMirrorEvent,
} from './agenda-types';

interface AgendaDayPanelProps {
  selectedDate: string;
  appointments: AppointmentItem[];
  googleEvents: GoogleMirrorEvent[];
  campaign: CalendarScheduleItem | null;
  showCampaigns: boolean;
  onNewAtDate: (time?: string) => void;
  onEdit: (appt: AppointmentItem) => void;
  onDelete: (id: string) => void;
  onConfirm: (id: string, paymentMethod: string) => Promise<void>;
  onOpenWhatsApp: (appt: AppointmentItem) => void;
}

const HOURS = Array.from({ length: 15 }, (_, idx) => `${String(idx + 7).padStart(2, '0')}:00`);

export function AgendaDayPanel({
  selectedDate,
  appointments,
  googleEvents,
  campaign,
  showCampaigns,
  onNewAtDate,
  onEdit,
  onDelete,
  onConfirm,
  onOpenWhatsApp,
}: AgendaDayPanelProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('Pix');
  const dayNum = Number(selectedDate.split('-')[2] ?? 0);

  const dayTip = campaign?.contentByDay.find((c) => {
    const num = Number(c.dayLabel.replace(/\D/g, ''));
    return num === dayNum;
  }) ?? campaign?.contentByDay[0];

  const handleConfirm = async (id: string) => {
    setConfirmingId(id);
    try {
      await onConfirm(id, paymentMethod);
    } finally {
      setConfirmingId(null);
    }
  };

  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Programação do Dia</p>
          <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">{formatDateBr(selectedDate)}</h2>
        </div>
        <div className="flex items-center gap-2">
          <AppleSelect
            value={paymentMethod}
            onChange={setPaymentMethod}
            size="compact"
            className="w-32"
            ariaLabel="Forma de pagamento padrão"
            options={[
              { value: 'Pix', label: 'Pix' },
              { value: 'Cartão', label: 'Cartão' },
              { value: 'Dinheiro', label: 'Dinheiro' },
            ]}
          />
          <button type="button" onClick={() => onNewAtDate()} className="btn-primary !min-h-[38px] text-xs">
            <Plus width={15} height={15} />
            Agendar
          </button>
        </div>
      </div>

      {showCampaigns && campaign && (
        <div className="rounded-xl p-3 bg-[var(--gold-soft)] border border-[var(--gold)]/25 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
            <Sparkles width={14} height={14} className="text-[var(--gold)] shrink-0" />
            Campanha: {campaign.phaseLabel}
          </div>
          {dayTip && (
            <p className="text-[var(--muted)]">
              <strong className="text-[var(--ink)]">{dayTip.channel}:</strong> {dayTip.action}
            </p>
          )}
        </div>
      )}

      {googleEvents.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[var(--muted)]">Eventos Google Agenda ({googleEvents.length})</p>
          {googleEvents.map((ev, i) => (
            <div key={`${ev.dtstart}-${i}`} className="rounded-xl px-3 py-2 bg-[var(--sage-soft)] text-xs flex items-center justify-between gap-2">
              <span className="font-medium text-[var(--sage)]">{ev.summary || 'Evento Google'}</span>
              <span className="text-[var(--muted)] shrink-0">{parseIcsTimeLabel(ev.dtstart)}</span>
            </div>
          ))}
        </div>
      )}

      <div className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
        {HOURS.map((hour) => {
          const hourPrefix = hour.slice(0, 2);
          const slotAppts = appointments.filter((a) => a.appointment_time.startsWith(`${hourPrefix}:`));
          return (
            <div key={hour} className="py-2.5 flex gap-3 items-start">
              <button type="button" onClick={() => onNewAtDate(hour)} className="text-xs font-medium text-[var(--muted)] hover:text-[var(--blush)] w-12 pt-1 text-left shrink-0 cursor-pointer">
                {hour}
              </button>
              <div className="flex-1 space-y-2 min-w-0">
                {slotAppts.length === 0 ? (
                  <p className="text-xs text-[var(--muted)]/50 pt-1">Horário livre</p>
                ) : (
                  slotAppts.map((appt) => {
                    const confirmed = appt.status === 'confirmed';
                    return (
                      <div key={appt.id} className="rounded-xl border border-[var(--hairline)] bg-white p-3 space-y-2">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-[var(--ink)]">{appt.patient_name}</p>
                            <p className="text-xs text-[var(--muted)]">
                              {appt.appointment_time} · {appt.procedure_name} · {formatBrlFromCents(appt.amount_cents)}
                            </p>
                          </div>
                          {confirmed ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--sage-soft)] text-[var(--sage)]">
                              <CheckCircle2 width={13} height={13} /> Confirmado
                            </span>
                          ) : (
                            <button type="button" disabled={confirmingId === appt.id} onClick={() => void handleConfirm(appt.id)} className="btn-primary !min-h-[30px] !px-3 text-xs">
                              <CheckCircle2 width={13} height={13} />
                              {confirmingId === appt.id ? 'Confirmando...' : 'Confirmar Comparecimento'}
                            </button>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button type="button" onClick={() => onOpenWhatsApp(appt)} className="btn-secondary !min-h-[30px] !px-2.5 text-xs">
                            <MessageCircle width={13} height={13} /> WhatsApp
                          </button>
                          <a href={buildGoogleCalendarTemplateUrl(appt)} target="_blank" rel="noopener noreferrer" className="btn-secondary !min-h-[30px] !px-2.5 text-xs">
                            <CalendarPlus width={13} height={13} /> Adicionar ao Google Agenda <ExternalLink width={11} height={11} />
                          </a>
                          {!confirmed && (
                            <button type="button" onClick={() => onEdit(appt)} className="btn-secondary !min-h-[30px] !px-2.5 text-xs" aria-label="Editar">
                              <Edit3 width={13} height={13} /> Editar
                            </button>
                          )}
                          <button type="button" onClick={() => onDelete(appt.id)} className="btn-secondary !min-h-[30px] !px-2.5 text-xs text-red-600" aria-label="Excluir">
                            <Trash2 width={13} height={13} /> Excluir
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
