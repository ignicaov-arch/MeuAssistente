import { Calendar, ClipboardList, MapPin } from 'lucide-react';
import { formatBrlFromCents } from '../../domain/csv-safe';
import { formatDateBr, type AppointmentItem } from '../agenda/agenda-types';

export interface AnamnesisSummary {
  id: string;
  patient_id: string | null;
  patient_name: string;
  created_at: string;
}

export interface MapSummary {
  id: string;
  patient_id: string | null;
  patient_name: string;
  brand: string | null;
  total_units: number;
  created_at: string;
}

interface PatientHistoryPanelProps {
  patientId: string;
  patientName: string;
  appointments: AppointmentItem[];
  anamneses: AnamnesisSummary[];
  maps: MapSummary[];
}

function matchesPatient(
  itemPatientId: string | null,
  itemPatientName: string,
  patientId: string,
  patientName: string,
): boolean {
  if (itemPatientId) return itemPatientId === patientId;
  return itemPatientName.trim().toLowerCase() === patientName.trim().toLowerCase();
}

export function PatientHistoryPanel({
  patientId,
  patientName,
  appointments,
  anamneses,
  maps,
}: PatientHistoryPanelProps) {
  const patientAppts = appointments.filter((a) =>
    matchesPatient(a.patient_id, a.patient_name, patientId, patientName),
  );
  const patientAnam = anamneses.filter((a) =>
    matchesPatient(a.patient_id, a.patient_name, patientId, patientName),
  );
  const patientMaps = maps.filter((m) =>
    matchesPatient(m.patient_id, m.patient_name, patientId, patientName),
  );

  return (
    <div className="mt-3 pt-3 border-t border-[var(--hairline)] grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
      <div className="rounded-xl bg-[var(--bg)] p-3 space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
          <Calendar width={14} height={14} className="text-[var(--blush)]" />
          Agendamentos ({patientAppts.length})
        </div>
        {patientAppts.length === 0 ? (
          <p className="text-[var(--muted)]">Nenhum agendamento registrado.</p>
        ) : (
          patientAppts.slice(0, 5).map((a) => (
            <div key={a.id} className="text-[var(--muted)]">
              <strong className="text-[var(--ink)]">{formatDateBr(a.appointment_date)}</strong> · {a.procedure_name} ({formatBrlFromCents(a.amount_cents)})
            </div>
          ))
        )}
      </div>

      <div className="rounded-xl bg-[var(--bg)] p-3 space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
          <ClipboardList width={14} height={14} className="text-[var(--sage)]" />
          Anamneses ({patientAnam.length})
        </div>
        {patientAnam.length === 0 ? (
          <p className="text-[var(--muted)]">Nenhuma anamnese registrada.</p>
        ) : (
          patientAnam.slice(0, 5).map((an) => (
            <div key={an.id} className="text-[var(--muted)]">
              Ficha registrada em {formatDateBr(an.created_at.slice(0, 10))}
            </div>
          ))
        )}
      </div>

      <div className="rounded-xl bg-[var(--bg)] p-3 space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
          <MapPin width={14} height={14} className="text-[var(--gold)]" />
          Mapas Faciais ({patientMaps.length})
        </div>
        {patientMaps.length === 0 ? (
          <p className="text-[var(--muted)]">Nenhum mapa facial registrado.</p>
        ) : (
          patientMaps.slice(0, 5).map((m) => (
            <div key={m.id} className="text-[var(--muted)]">
              {formatDateBr(m.created_at.slice(0, 10))} · {m.total_units}U {m.brand ? `(${m.brand})` : ''}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
