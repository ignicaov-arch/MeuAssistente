import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { CAMPAIGNS_CALENDAR } from '../../data/campaigns-calendar';
import { apiFetch } from '../../lib/api-client';
import { AgendaDayPanel } from './AgendaDayPanel';
import { AgendaMonthGrid } from './AgendaMonthGrid';
import { AppointmentModal } from './AppointmentModal';
import { GoogleMirrorModal } from './GoogleMirrorModal';
import { WhatsAppTemplatesModal } from './WhatsAppTemplatesModal';
import {
  buildIsoDate as toIsoDate,
  parseIcsDateKey,
  type AppointmentItem,
  type GoogleMirrorEvent,
  type PatientOption,
} from './agenda-types';

export function AgendaPage() {
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(() =>
    toIsoDate(today.getFullYear(), today.getMonth(), today.getDate()),
  );
  const [showCampaigns, setShowCampaigns] = useState(true);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [googleEvents, setGoogleEvents] = useState<GoogleMirrorEvent[]>([]);

  const [apptModalOpen, setApptModalOpen] = useState(false);
  const [editingAppt, setEditingAppt] = useState<AppointmentItem | null>(null);
  const [waAppt, setWaAppt] = useState<AppointmentItem | null>(null);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    const [apptRes, patRes, gcalRes] = await Promise.all([
      apiFetch<{ appointments: AppointmentItem[] }>('/api/appointments'),
      apiFetch<{ patients: PatientOption[] }>('/api/patients'),
      apiFetch<{ events: GoogleMirrorEvent[] }>('/api/calendar/google-mirror').catch(() => ({ events: [] })),
    ]);
    setAppointments(apptRes.appointments);
    setPatients(patRes.patients);
    setGoogleEvents(gcalRes.events);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const monthCampaign = useMemo(
    () => CAMPAIGNS_CALENDAR.find((c) => c.month === viewMonth + 1) ?? null,
    [viewMonth],
  );

  function changeMonth(delta: number) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/appointments/${id}`, { method: 'DELETE' });
    await loadData();
  };

  const handleConfirm = async (id: string, paymentMethod: string) => {
    await apiFetch(`/api/appointments/${id}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ paymentMethod }),
    });
    await loadData();
  };

  const selectedDayAppts = appointments.filter((a) => a.appointment_date === selectedDate);
  const selectedDayGoogle = googleEvents.filter((e) => parseIcsDateKey(e.dtstart) === selectedDate);
  const selectedDayNum = Number(selectedDate.split('-')[2] ?? 0);
  const selectedCampaign =
    monthCampaign && selectedDayNum >= monthCampaign.startDay && selectedDayNum <= monthCampaign.endDay
      ? monthCampaign
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Gestão Clínica</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">Agenda &amp; Google Calendar</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="btn-secondary text-xs cursor-pointer">
            <input type="checkbox" checked={showCampaigns} onChange={(e) => setShowCampaigns(e.target.checked)} className="accent-[var(--blush)]" />
            Mostrar Campanhas
          </label>
          <button type="button" onClick={() => setGoogleModalOpen(true)} className="btn-secondary text-xs">
            <RefreshCw width={15} height={15} /> Google Agenda
          </button>
          <button type="button" onClick={() => { setEditingAppt(null); setApptModalOpen(true); }} className="btn-primary text-xs">
            <Plus width={15} height={15} /> Novo Agendamento
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7">
          <AgendaMonthGrid
            viewYear={viewYear}
            viewMonth={viewMonth}
            selectedDate={selectedDate}
            showCampaigns={showCampaigns}
            monthCampaign={monthCampaign}
            appointments={appointments}
            googleEvents={googleEvents}
            onChangeMonth={changeMonth}
            onSelectDate={setSelectedDate}
          />
        </div>
        <div className="xl:col-span-5">
          <AgendaDayPanel
            selectedDate={selectedDate}
            appointments={selectedDayAppts}
            googleEvents={selectedDayGoogle}
            campaign={selectedCampaign}
            showCampaigns={showCampaigns}
            onNewAtDate={() => { setEditingAppt(null); setApptModalOpen(true); }}
            onEdit={(appt) => { setEditingAppt(appt); setApptModalOpen(true); }}
            onDelete={(id) => void handleDelete(id)}
            onConfirm={handleConfirm}
            onOpenWhatsApp={(appt) => setWaAppt(appt)}
          />
        </div>
      </div>

      {apptModalOpen && (
        <AppointmentModal
          patients={patients}
          defaultDate={selectedDate}
          initialAppointment={editingAppt}
          onClose={() => setApptModalOpen(false)}
          onSaved={() => void loadData()}
        />
      )}
      {waAppt && <WhatsAppTemplatesModal appointment={waAppt} onClose={() => setWaAppt(null)} />}
      {googleModalOpen && (
        <GoogleMirrorModal onClose={() => setGoogleModalOpen(false)} onSynced={(evs) => setGoogleEvents(evs)} />
      )}
    </div>
  );
}
