import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import type { CalendarScheduleItem } from '../../data/campaigns-types';
import {
  buildIsoDate as toIsoDate,
  parseIcsDateKey,
  type AppointmentItem,
  type GoogleMirrorEvent,
} from './agenda-types';

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

interface AgendaMonthGridProps {
  viewYear: number;
  viewMonth: number;
  selectedDate: string;
  showCampaigns: boolean;
  monthCampaign: CalendarScheduleItem | null;
  appointments: AppointmentItem[];
  googleEvents: GoogleMirrorEvent[];
  onChangeMonth: (delta: number) => void;
  onSelectDate: (isoDate: string) => void;
}

export function AgendaMonthGrid({
  viewYear,
  viewMonth,
  selectedDate,
  showCampaigns,
  monthCampaign,
  appointments,
  googleEvents,
  onChangeMonth,
  onSelectDate,
}: AgendaMonthGridProps) {
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: Array<number | null> = Array.from({ length: firstWeekday }, () => null);
  for (let d = 1; d <= totalDays; d++) cells.push(d);

  const monthLabel = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(
    new Date(viewYear, viewMonth, 1),
  );

  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => onChangeMonth(-1)} className="p-2 rounded-full hover:bg-[var(--blush-soft)] cursor-pointer" aria-label="Mês anterior">
          <ChevronLeft width={18} height={18} />
        </button>
        <div className="flex items-center gap-2 font-display text-xl font-semibold capitalize">
          <CalendarIcon width={18} height={18} className="text-[var(--blush)]" />
          {monthLabel}
        </div>
        <button type="button" onClick={() => onChangeMonth(1)} className="p-2 rounded-full hover:bg-[var(--blush-soft)] cursor-pointer" aria-label="Próximo mês">
          <ChevronRight width={18} height={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-medium text-[var(--muted)]">
        {WEEKDAYS.map((w) => <div key={w} className="py-1">{w}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} className="h-20" />;
          const iso = toIsoDate(viewYear, viewMonth, day);
          const apptCount = appointments.filter((a) => a.appointment_date === iso).length;
          const gcalCount = googleEvents.filter((e) => parseIcsDateKey(e.dtstart) === iso).length;
          const hasCampaign = showCampaigns && monthCampaign && day >= monthCampaign.startDay && day <= monthCampaign.endDay;
          const isSelected = iso === selectedDate;
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelectDate(iso)}
              className={`h-20 rounded-xl p-1.5 text-left border flex flex-col justify-between transition-colors cursor-pointer ${
                isSelected ? 'border-[var(--blush)] bg-[var(--blush-soft)]/50' : 'border-[var(--hairline)] bg-white/70 hover:bg-white'
              }`}
            >
              <span className="text-xs font-semibold text-[var(--ink)]">{day}</span>
              <div className="space-y-0.5">
                {apptCount > 0 && (
                  <span className="block truncate rounded px-1 py-0.5 text-[10px] font-medium bg-[var(--blush-soft)] text-[var(--blush)]">
                    {apptCount} agend.
                  </span>
                )}
                {gcalCount > 0 && (
                  <span className="block truncate rounded px-1 py-0.5 text-[10px] font-medium bg-[var(--sage-soft)] text-[var(--sage)]">
                    {gcalCount} Google
                  </span>
                )}
                {hasCampaign && (
                  <span className="block truncate rounded px-1 py-0.5 text-[10px] font-medium bg-[var(--gold-soft)] text-[var(--gold)]">
                    {monthCampaign.phaseLabel}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
