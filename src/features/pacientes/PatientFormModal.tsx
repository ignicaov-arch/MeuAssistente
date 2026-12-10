import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api-client';

export interface PatientRecord {
  id: string;
  name: string;
  phone: string;
  birth_date: string | null;
  email: string | null;
  notes: string | null;
  created_at: string;
}

interface PatientFormModalProps {
  initialPatient: PatientRecord | null;
  onClose: () => void;
  onSaved: () => void;
}

export function PatientFormModal({ initialPatient, onClose, onSaved }: PatientFormModalProps) {
  const [name, setName] = useState(initialPatient?.name ?? '');
  const [phone, setPhone] = useState(initialPatient?.phone ?? '');
  const [birthDate, setBirthDate] = useState(initialPatient?.birth_date ?? '');
  const [email, setEmail] = useState(initialPatient?.email ?? '');
  const [notes, setNotes] = useState(initialPatient?.notes ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      birthDate: birthDate.trim() || null,
      email: email.trim() || null,
      notes: notes.trim() || null,
    };
    try {
      if (initialPatient) {
        await apiFetch(`/api/patients/${initialPatient.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/api/patients', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao salvar paciente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-lg p-6 space-y-4 bg-white">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
            {initialPatient ? 'Editar Paciente' : 'Nova Paciente'}
          </h2>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-[var(--blush-soft)] cursor-pointer" aria-label="Fechar">
            <X width={18} height={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">Nome completo *</label>
            <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className="ui-input" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1">Telefone / WhatsApp *</label>
              <input required minLength={6} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(11) 99999-9999" className="ui-input" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1">Data de nascimento</label>
              <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="ui-input" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">E-mail</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="paciente@email.com" className="ui-input" />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">Observações</label>
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="ui-input min-h-[84px]" />
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary text-sm">Cancelar</button>
            <button type="submit" disabled={saving} className="btn-primary text-sm">
              {saving ? 'Salvando...' : 'Salvar paciente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
