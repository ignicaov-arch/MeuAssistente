export interface IcsEvent {
  summary: string;
  dtstart: string;
  dtend: string;
  description: string;
  location: string;
}

export interface IcsAppointmentInput {
  id: string;
  title?: string | null;
  patientName?: string | null;
  date: string;
  time?: string | null;
  durationMinutes?: number | null;
  notes?: string | null;
  location?: string | null;
}

function unescapeIcsText(value: string): string {
  return value
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\');
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function parseIcsEvents(icsText: string): IcsEvent[] {
  const unfolded = icsText.replace(/\r?\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/);
  const events: IcsEvent[] = [];
  let current: IcsEvent | null = null;

  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      current = { summary: '', dtstart: '', dtend: '', description: '', location: '' };
      continue;
    }
    if (line === 'END:VEVENT') {
      if (current) events.push(current);
      current = null;
      continue;
    }
    if (!current) continue;
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const prop = line.slice(0, colonIdx).split(';')[0].toUpperCase();
    const val = unescapeIcsText(line.slice(colonIdx + 1));

    if (prop === 'SUMMARY') current.summary = val;
    else if (prop === 'DTSTART') current.dtstart = val;
    else if (prop === 'DTEND') current.dtend = val;
    else if (prop === 'DESCRIPTION') current.description = val;
    else if (prop === 'LOCATION') current.location = val;
  }
  return events;
}

function formatIcsDateTime(dateStr: string, timeStr?: string | null, addMinutes = 0): string {
  const cleanDate = dateStr.replace(/-/g, '');
  if (!timeStr) return cleanDate;
  const [hhRaw, mmRaw] = timeStr.split(':');
  const baseMinutes = Number(hhRaw) * 60 + Number(mmRaw) + addMinutes;
  const totalDayMins = ((baseMinutes % 1440) + 1440) % 1440;
  const hh = String(Math.floor(totalDayMins / 60)).padStart(2, '0');
  const mm = String(totalDayMins % 60).padStart(2, '0');
  return `${cleanDate}T${hh}${mm}00`;
}

export function buildIcsFeed(clinicName: string, appointments: IcsAppointmentInput[]): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MeuAssistente//Agenda//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(clinicName || 'MeuAssistente')}`,
  ];

  for (const appt of appointments) {
    const duration = appt.durationMinutes && appt.durationMinutes > 0 ? appt.durationMinutes : 60;
    const dtStart = formatIcsDateTime(appt.date, appt.time);
    const dtEnd = formatIcsDateTime(appt.date, appt.time, duration);
    const summary = appt.title || appt.patientName || 'Atendimento';

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${appt.id}@meuassistente.app`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(appt.time ? `DTSTART:${dtStart}` : `DTSTART;VALUE=DATE:${dtStart}`);
    lines.push(appt.time ? `DTEND:${dtEnd}` : `DTEND;VALUE=DATE:${dtEnd}`);
    lines.push(`SUMMARY:${escapeIcsText(summary)}`);
    if (appt.notes) lines.push(`DESCRIPTION:${escapeIcsText(appt.notes)}`);
    if (appt.location) lines.push(`LOCATION:${escapeIcsText(appt.location)}`);
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
