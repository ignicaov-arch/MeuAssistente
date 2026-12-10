import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, Check, Copy, RefreshCw, X } from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api-client';
import type { GoogleMirrorEvent } from './agenda-types';

interface GoogleMirrorModalProps {
  onClose: () => void;
  onSynced: (events: GoogleMirrorEvent[]) => void;
}

interface ProfileResponse {
  profile: {
    gcal_ics_url: string | null;
    calendar_feed_token: string;
  };
}

export function GoogleMirrorModal({ onClose, onSynced }: GoogleMirrorModalProps) {
  const [gcalUrl, setGcalUrl] = useState('');
  const [feedToken, setFeedToken] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch<ProfileResponse>('/api/profile');
        setGcalUrl(res.profile.gcal_ics_url ?? '');
        setFeedToken(res.profile.calendar_feed_token ?? '');
      } catch (e) {
        setErr(e instanceof ApiError ? e.message : 'Erro ao carregar perfil.');
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const outboundUrl = feedToken
    ? `${window.location.origin}/api/calendar/feed/${feedToken}.ics`
    : '';

  async function handleSaveUrl(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      await apiFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({ gcalIcsUrl: gcalUrl.trim() || null }),
      });
      setMsg('Link do Google Agenda salvo.');
      await handleSync();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Erro ao salvar URL.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSync() {
    setSyncing(true);
    setErr(null);
    try {
      const res = await apiFetch<{ events: GoogleMirrorEvent[] }>('/api/calendar/google-mirror');
      onSynced(res.events);
      setMsg(`${res.events.length} evento(s) sincronizado(s) do Google Agenda.`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Falha ao sincronizar Google Agenda.');
    } finally {
      setSyncing(false);
    }
  }

  async function copyFeed() {
    if (!outboundUrl) return;
    await navigator.clipboard.writeText(outboundUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-lg p-6 space-y-4 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar width={18} height={18} className="text-[var(--blush)]" />
            <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">Google Agenda (ICS)</h2>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-[var(--blush-soft)] cursor-pointer" aria-label="Fechar">
            <X width={18} height={18} />
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-[var(--muted)]">Carregando configurações...</p>
        ) : (
          <form onSubmit={handleSaveUrl} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1">
                URL secreta iCal do Google Agenda (entrada)
              </label>
              <input
                type="url"
                value={gcalUrl}
                onChange={(e) => setGcalUrl(e.target.value)}
                placeholder="https://calendar.google.com/calendar/ical/.../basic.ics"
                className="ui-input text-base"
              />
            </div>

            {outboundUrl && (
              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1">
                  Seu feed de saída (.ics) para assinar no Google Agenda
                </label>
                <div className="flex gap-2">
                  <input readOnly value={outboundUrl} className="ui-input text-base text-[var(--muted)]" />
                  <button type="button" onClick={() => void copyFeed()} className="btn-secondary shrink-0 text-xs">
                    {copied ? <Check width={15} height={15} /> : <Copy width={15} height={15} />}
                    {copied ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
              </div>
            )}

            {msg && <p className="text-xs text-[var(--sage)] font-medium">{msg}</p>}
            {err && <p className="text-xs text-red-600">{err}</p>}

            <div className="flex flex-wrap justify-between gap-2 pt-2">
              <button type="button" onClick={() => void handleSync()} disabled={syncing} className="btn-secondary text-sm">
                <RefreshCw width={15} height={15} className={syncing ? 'animate-spin' : ''} />
                {syncing ? 'Sincronizando...' : 'Sincronizar agora'}
              </button>
              <button type="submit" disabled={saving} className="btn-primary text-sm">
                {saving ? 'Salvando...' : 'Salvar e sincronizar'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
