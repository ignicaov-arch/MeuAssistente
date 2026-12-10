import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { AppleSelect } from '../../components/AppleSelect';
import { apiFetch, ApiError } from '../../lib/api-client';
import type { AppointmentItem, PatientOption } from './agenda-types';

interface AppointmentModalProps {
  patients: PatientOption[];
  defaultDate: string;
  initialAppointment: AppointmentItem | null;
  onClose: () => void;
  onSaved: () => void;
}

function parseReaisToCents(raw: string): number {
  const cleaned = raw.replace(/[^\d,.-]/g, '').replace(',', '.');
  const num = Number.parseFloat(cleaned);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num * 100);
}

export function AppointmentModal({
  patients,
  defaultDate,
  initialAppointment,
  onClose,
  onSaved,
}: AppointmentModalProps) {
  const [patientId, setPatientId] = useState(initialAppointment?.patient_id ?? '');
  const [patientName, setPatientName] = useState(initialAppointment?.patient_name ?? '');
  const [patientPhone, setPatientPhone] = useState(initialAppointment?.patient_phone ?? '');
  const [date, setDate] = useState(initialAppointment?.appointment_date ?? defaultDate);
  const [time, setTime] = useState(initialAppointment?.appointment_time ?? '09:00');
  const [procedureName, setProcedureName] = useState(initialAppointment?.procedure_name ?? '');
  const [valueReais, setValueReais] = useState(
    initialAppointment ? (initialAppointment.amount_cents / 100).toFixed(2).replace('.', ',') : '',
  );
  const [notes, setNotes] = useState(initialAppointment?.notes ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handlePatientSelect(selectedId: string) {
    setPatientId(selectedId);
    const found = patients.find((p) => p.id === selectedId);
    if (found) {
      setPatientName(found.name);
      setPatientPhone(found.phone);
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await apiFetch('/api/appointments', {
        method: 'POST',
        body: JSON.stringify({
          patientId: patientId || null,
          patientName: patientName.trim(),
          patientPhone: patientPhone.trim() || null,
          appointmentDate: date,
          appointmentTime: time,
          procedureName: procedureName.trim(),
          amountCents: parseReaisToCents(valueReais),
          notes: notes.trim() || null,
        }),
      });
      if (initialAppointment) {
        await apiFetch(`/api/appointments/${initialAppointment.id}`, { method: 'DELETE' });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao salvar agendamento.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-lg p-6 space-y-4 max-h-[92vh] overflow-y-auto bg-white">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
            {initialAppointment ? 'Editar Agendamento' : 'Novo Agendamento'}
          </h2>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-[var(--blush-soft)] cursor-pointer" aria-label="Fechar">
            <X width={18} height={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {patients.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1">Selecionar paciente cadastrado</label>
              <AppleSelect
                value={patientId}
                onChange={handlePatientSelect}
                options={[
                  { value: '', label: 'Avulso / Digitar manualmente' },
                  ...patients.map((p) => ({ value: p.id, label: `${p.name} (${p.phone})` })),
                ]}
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1">Nome da paciente *</label>
              <input required value={patientName} onChange={(e) => setPatientName(e.target.value)} className="ui-input" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1">Telefone / WhatsApp</label>
              <input value={patientPhone} onChange={(e) => setPatientPhone(e.target.value)} placeholder="(11) 99999-9999" className="ui-input" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1">Data *</label>
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="ui-input" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1">Horário *</label>
              <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className="ui-input" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1">Procedimento *</label>
              <input required value={procedureName} onChange={(e) => setProcedureName(e.target.value)} placeholder="Ex: Toxina Botulínica" className="ui-input" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1">Valor (R$)</label>
              <input value={valueReais} onChange={(e) => setValueReais(e.target.value)} placeholder="0,00" className="ui-input" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">Observações</label>
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="ui-input min-h-[72px]" />
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary text-sm">Cancelar</button>
            <button type="submit" disabled={saving} className="btn-primary text-sm">
              {saving ? 'Salvando...' : 'Salvar agendamento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
