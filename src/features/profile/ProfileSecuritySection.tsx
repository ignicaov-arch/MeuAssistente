import { useState, type FormEvent } from 'react';
import { Download, KeyRound, ShieldAlert, Trash2 } from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api-client';
import { useAuth } from '../auth/AuthContext';

export function ProfileSecuritySection() {
  const { logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState<string | null>(null);
  const [passErr, setPassErr] = useState<string | null>(null);
  const [savingPass, setSavingPass] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setPassMsg(null);
    setPassErr(null);
    setSavingPass(true);
    try {
      await apiFetch<{ ok: boolean }>('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setPassMsg('Senha atualizada com sucesso.');
    } catch (err) {
      setPassErr(err instanceof ApiError ? err.message : 'Erro ao alterar senha.');
    } finally {
      setSavingPass(false);
    }
  }

  async function handleExportJson() {
    setExporting(true);
    try {
      const data = await apiFetch<Record<string, unknown>>('/api/profile/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `meuassistente-dados-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      await apiFetch<{ deleted: boolean }>('/api/profile/account', { method: 'DELETE' });
      await logout();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handlePasswordSubmit} className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <KeyRound width={18} height={18} className="shrink-0 text-[var(--blush)]" />
          <h2 className="font-display text-2xl font-semibold">Alterar senha</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Senha atual</label>
            <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="ui-input" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Nova senha (mín. 8 caracteres)</label>
            <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="ui-input" />
          </div>
        </div>

        {passErr && <p className="text-sm text-[var(--blush)] font-medium">{passErr}</p>}
        {passMsg && <p className="text-sm text-[var(--sage)] font-medium">{passMsg}</p>}

        <button type="submit" disabled={savingPass} className="btn-secondary">
          {savingPass ? 'Salvando...' : 'Atualizar senha'}
        </button>
      </form>

      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldAlert width={18} height={18} className="shrink-0 text-[var(--gold)]" />
          <h2 className="font-display text-2xl font-semibold">Privacidade &amp; LGPD (Art. 18)</h2>
        </div>
        <p className="text-sm text-[var(--muted)]">
          Exporte uma cópia completa dos seus dados ou exclua sua conta definitivamente.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={exporting} onClick={() => void handleExportJson()} className="btn-secondary">
            <Download width={16} height={16} className="shrink-0" />
            {exporting ? 'Exportando...' : 'Exportar meus dados JSON'}
          </button>

          {!confirmDelete ? (
            <button type="button" onClick={() => setConfirmDelete(true)} className="btn-secondary text-[var(--blush)]">
              <Trash2 width={16} height={16} className="shrink-0" />
              Excluir minha conta
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 bg-[var(--blush-soft)] px-3 py-2 rounded-xl">
              <span className="text-xs font-medium text-[var(--blush)]">Confirmar exclusão permanente?</span>
              <button type="button" disabled={deleting} onClick={() => void handleDeleteAccount()} className="btn-primary text-xs min-h-[34px] px-3">
                {deleting ? 'Excluindo...' : 'Sim, excluir'}
              </button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="btn-secondary text-xs min-h-[34px] px-3">
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
