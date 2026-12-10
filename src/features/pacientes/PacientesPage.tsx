import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Edit3, Plus, Search, Trash2, Users } from 'lucide-react';
import { apiFetch } from '../../lib/api-client';
import { formatDateBr, type AppointmentItem } from '../agenda/agenda-types';
import { BirthdaysTab } from './BirthdaysTab';
import { PatientFormModal, type PatientRecord } from './PatientFormModal';
import { PatientHistoryPanel, type AnamnesisSummary, type MapSummary } from './PatientHistoryPanel';

export function PacientesPage() {
  const [tab, setTab] = useState<'pacientes' | 'aniversariantes'>('pacientes');
  const [search, setSearch] = useState('');
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [anamneses, setAnamneses] = useState<AnamnesisSummary[]>([]);
  const [maps, setMaps] = useState<MapSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<PatientRecord | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [patRes, apptRes, anamRes, mapRes] = await Promise.all([
        apiFetch<{ patients: PatientRecord[] }>('/api/patients'),
        apiFetch<{ appointments: AppointmentItem[] }>('/api/appointments').catch(() => ({ appointments: [] })),
        apiFetch<{ anamneses: AnamnesisSummary[] }>('/api/toxina/anamneses').catch(() => ({ anamneses: [] })),
        apiFetch<{ maps: MapSummary[] }>('/api/toxina/maps').catch(() => ({ maps: [] })),
      ]);
      setPatients(patRes.patients);
      setAppointments(apptRes.appointments);
      setAnamneses(anamRes.anamneses);
      setMaps(mapRes.maps);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        (p.email ?? '').toLowerCase().includes(q),
    );
  }, [patients, search]);

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/patients/${id}`, { method: 'DELETE' });
    await loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Base Clínica</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">Pacientes &amp; Aniversariantes</h1>
        </div>
        <button type="button" onClick={() => { setEditingPatient(null); setModalOpen(true); }} className="btn-primary text-xs">
          <Plus width={15} height={15} /> Nova Paciente
        </button>
      </div>

      <div className="inline-grid grid-cols-2 gap-1 p-1 rounded-full bg-white border border-[var(--hairline)]">
        <button
          type="button"
          onClick={() => setTab('pacientes')}
          className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
            tab === 'pacientes' ? 'bg-[var(--blush)] text-white' : 'text-[var(--muted)]'
          }`}
        >
          Pacientes ({patients.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('aniversariantes')}
          className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
            tab === 'aniversariantes' ? 'bg-[var(--blush)] text-white' : 'text-[var(--muted)]'
          }`}
        >
          Aniversariantes
        </button>
      </div>

      {tab === 'aniversariantes' ? (
        <BirthdaysTab patients={patients} />
      ) : (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search width={16} height={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, telefone ou e-mail..."
              className="ui-input !pl-10 text-base"
            />
          </div>

          {loading ? (
            <p className="text-sm text-[var(--muted)]">Carregando pacientes...</p>
          ) : filtered.length === 0 ? (
            <div className="glass-card p-6 flex items-center gap-3 text-sm text-[var(--muted)]">
              <Users width={18} height={18} /> Nenhuma paciente encontrada.
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((p) => {
                const isOpen = expandedId === p.id;
                return (
                  <div key={p.id} className="glass-card p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-base text-[var(--ink)]">{p.name}</p>
                        <p className="text-xs text-[var(--muted)]">
                          {p.phone}
                          {p.birth_date ? ` · Nasc.: ${formatDateBr(p.birth_date)}` : ''}
                          {p.email ? ` · ${p.email}` : ''}
                        </p>
                        {p.notes && <p className="text-xs text-[var(--muted)] mt-1">{p.notes}</p>}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => setExpandedId(isOpen ? null : p.id)} className="btn-secondary !min-h-[34px] !px-3 text-xs">
                          {isOpen ? <ChevronUp width={14} height={14} /> : <ChevronDown width={14} height={14} />}
                          Histórico
                        </button>
                        <button type="button" onClick={() => { setEditingPatient(p); setModalOpen(true); }} className="btn-secondary !min-h-[34px] !px-3 text-xs" aria-label="Editar">
                          <Edit3 width={14} height={14} /> Editar
                        </button>
                        <button type="button" onClick={() => void handleDelete(p.id)} className="btn-secondary !min-h-[34px] !px-3 text-xs text-red-600" aria-label="Excluir">
                          <Trash2 width={14} height={14} /> Excluir
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <PatientHistoryPanel
                        patientId={p.id}
                        patientName={p.name}
                        appointments={appointments}
                        anamneses={anamneses}
                        maps={maps}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {modalOpen && (
        <PatientFormModal
          initialPatient={editingPatient}
          onClose={() => setModalOpen(false)}
          onSaved={() => void loadAll()}
        />
      )}
    </div>
  );
}
