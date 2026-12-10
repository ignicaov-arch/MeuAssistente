import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Save, Upload } from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api-client';
import { ProfileCalendarSection } from './ProfileCalendarSection';
import { ProfileSecuritySection } from './ProfileSecuritySection';

interface ProfileData {
  full_name: string | null;
  profile_type: string;
  council_sigla: string | null;
  council_uf: string | null;
  council_number: string | null;
  clinic_name: string | null;
  clinic_logo_key: string | null;
  gcal_ics_url: string | null;
  calendar_feed_token: string;
}

export function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [profileType, setProfileType] = useState('profissional');
  const [fullName, setFullName] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [councilSigla, setCouncilSigla] = useState('');
  const [councilUf, setCouncilUf] = useState('');
  const [councilNumber, setCouncilNumber] = useState('');
  const [gcalIcsUrl, setGcalIcsUrl] = useState('');
  const [feedToken, setFeedToken] = useState('');
  const [logoKey, setLogoKey] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch<{ profile: ProfileData }>('/api/profile');
        const p = res.profile;
        setProfileType(p.profile_type || 'profissional');
        setFullName(p.full_name || '');
        setClinicName(p.clinic_name || '');
        setCouncilSigla(p.council_sigla || '');
        setCouncilUf(p.council_uf || '');
        setCouncilNumber(p.council_number || '');
        setGcalIcsUrl(p.gcal_ics_url || '');
        setFeedToken(p.calendar_feed_token || '');
        setLogoKey(p.clinic_logo_key);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      await apiFetch<{ ok: boolean }>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          profileType,
          fullName: fullName || null,
          clinicName: clinicName || null,
          councilSigla: councilSigla || null,
          councilUf: councilUf || null,
          councilNumber: councilNumber || null,
          gcalIcsUrl: gcalIcsUrl || null,
        }),
      });
      setMsg('Perfil atualizado com sucesso.');
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Erro ao salvar.');
    } finally {
      setSaving(false);
    }
  }

  async function handleLogoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr(null);
    const form = new FormData();
    form.append('file', file);
    try {
      const res = await apiFetch<{ logoKey: string }>('/api/profile/logo', {
        method: 'POST',
        body: form,
      });
      setLogoKey(res.logoKey);
      setMsg('Logo da clínica atualizado.');
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Falha no upload.');
    }
  }

  if (loading) {
    return <p className="text-sm text-[var(--muted)]">Carregando perfil...</p>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Configurações da Conta</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
          Perfil Profissional &amp; Agenda
        </h1>
      </div>

      <form onSubmit={handleSave} className="glass-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[var(--bg)] border border-[var(--hairline)]">
            {(['profissional', 'estudante'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setProfileType(type)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize cursor-pointer ${
                  profileType === type ? 'bg-white text-[var(--ink)] shadow-sm' : 'text-[var(--muted)]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <label className="btn-secondary text-sm cursor-pointer">
            <Upload width={16} height={16} className="shrink-0" />
            Logo da clínica
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => void handleLogoChange(e)} className="sr-only" />
          </label>
        </div>

        {logoKey && (
          <img
            src={`/api/profile/logo/${encodeURIComponent(logoKey)}`}
            alt="Logo da clínica"
            className="h-14 w-auto rounded-lg border border-[var(--hairline)] object-contain bg-white p-1"
          />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Nome completo</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="ui-input" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Nome da clínica</label>
            <input value={clinicName} onChange={(e) => setClinicName(e.target.value)} className="ui-input" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Conselho</label>
            <input placeholder="COREN / CRM" value={councilSigla} onChange={(e) => setCouncilSigla(e.target.value)} className="ui-input" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">UF</label>
            <input placeholder="SP" maxLength={2} value={councilUf} onChange={(e) => setCouncilUf(e.target.value.toUpperCase())} className="ui-input" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Número</label>
            <input value={councilNumber} onChange={(e) => setCouncilNumber(e.target.value)} className="ui-input" />
          </div>
        </div>

        <ProfileCalendarSection gcalIcsUrl={gcalIcsUrl} onGcalIcsUrlChange={setGcalIcsUrl} feedToken={feedToken} />

        {err && <p className="text-sm text-[var(--blush)] font-medium">{err}</p>}
        {msg && <p className="text-sm text-[var(--sage)] font-medium">{msg}</p>}

        <button type="submit" disabled={saving} className="btn-primary">
          <Save width={16} height={16} className="shrink-0" />
          {saving ? 'Salvando...' : 'Salvar alterações'}
        </button>
      </form>

      <ProfileSecuritySection />
    </div>
  );
}
