export interface PatientOption {
  id: string;
  name: string;
  phone: string;
  birth_date?: string | null;
  email?: string | null;
  notes?: string | null;
}

export interface AppointmentItem {
  id: string;
  patient_id: string | null;
  patient_name: string;
  patient_phone: string | null;
  appointment_date: string;
  appointment_time: string;
  procedure_name: string;
  amount_cents: number;
  notes: string | null;
  status: string;
  cash_flow_entry_id: string | null;
}

export interface GoogleMirrorEvent {
  summary: string;
  dtstart: string;
  dtend: string;
  description: string;
  location: string;
}

export function parseIcsDateKey(dtstart: string): string | null {
  const match = dtstart.match(/^(\d{4})(\d{2})(\d{2})/);
  if (!match) return null;
  return `${match[1]}-${match[2]}-${match[3]}`;
}

export function parseIcsTimeLabel(dtstart: string): string {
  const match = dtstart.match(/T(\d{2})(\d{2})/);
  if (!match) return 'Dia inteiro';
  return `${match[1]}:${match[2]}`;
}

export function normalizeWaPhone(phone: string | null | undefined): string {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length >= 10 && digits.length <= 11) return `55${digits}`;
  return digits;
}

export { formatDateBr } from '../../domain/csv-safe';

export function buildIsoDate(year: number, monthIdx: number, day: number): string {
  return `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function buildGoogleCalendarTemplateUrl(appt: AppointmentItem): string {
  const cleanDate = appt.appointment_date.replace(/-/g, '');
  const [hhRaw, mmRaw] = appt.appointment_time.split(':');
  const startMins = Number(hhRaw) * 60 + Number(mmRaw);
  const endMins = (startMins + 60) % 1440;
  const endHh = String(Math.floor(endMins / 60)).padStart(2, '0');
  const endMm = String(endMins % 60).padStart(2, '0');
  const startStr = `${cleanDate}T${hhRaw}${mmRaw}00`;
  const endStr = `${cleanDate}T${endHh}${endMm}00`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${appt.procedure_name} - ${appt.patient_name}`,
    dates: `${startStr}/${endStr}`,
    details: appt.notes || `Atendimento agendado no MeuAssistente`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
