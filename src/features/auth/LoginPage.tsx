import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Mail, Sparkles, User } from 'lucide-react';
import { useAuth } from './AuthContext';
import { ApiError } from '../../lib/api-client';

export function LoginPage() {
  const { user, loading, login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(name.trim(), email.trim(), password);
      }
      navigate('/', { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível concluir o acesso. Tente novamente.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col justify-center px-4 py-10">
      <div className="w-full max-w-md mx-auto">
        <Link to="/boas-vindas" className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--ink)] mb-6">
          <ArrowLeft width={16} height={16} className="shrink-0" />
          Voltar para boas-vindas
        </Link>

        <div className="glass-card p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-[var(--blush)] text-white flex items-center justify-center">
              <Sparkles width={18} height={18} className="shrink-0" />
            </div>
            <h1 className="font-display text-3xl font-semibold text-[var(--ink)]">MeuAssistente</h1>
          </div>
          <p className="text-sm text-[var(--muted)] mb-6">
            Acesse sua área clínica segura com autenticação por cookie.
          </p>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[var(--bg)] border border-[var(--hairline)] mb-6">
            {(['login', 'register'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setMode(tab);
                  setError(null);
                }}
                className={`py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  mode === tab ? 'bg-white text-[var(--ink)] shadow-sm' : 'text-[var(--muted)]'
                }`}
              >
                {tab === 'login' ? 'Entrar' : 'Criar conta'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Nome completo</label>
                <div className="relative">
                  <User width={16} height={16} className="shrink-0 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                  <input type="text" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} placeholder="Dra. Helena Costa" className="ui-input !pl-10" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">E-mail profissional</label>
              <div className="relative">
                <Mail width={16} height={16} className="shrink-0 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contato@clinica.com.br" className="ui-input !pl-10" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">
                Senha {mode === 'register' && '(mínimo 8 caracteres)'}
              </label>
              <div className="relative">
                <Lock width={16} height={16} className="shrink-0 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                <input type="password" required minLength={mode === 'register' ? 8 : 1} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="ui-input !pl-10" />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-[var(--blush-soft)] text-[var(--blush)] px-3.5 py-2.5 text-sm font-medium">{error}</div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Processando...' : mode === 'login' ? 'Entrar no painel' : 'Criar minha conta'}
            </button>

            <p className="text-xs text-[var(--muted)] text-center leading-relaxed pt-1">
              Ao continuar, você concorda com nossa{' '}
              <Link to="/privacidade" className="underline text-[var(--ink)] hover:text-[var(--blush)]">Política de Privacidade (LGPD)</Link>{' '}
              e <Link to="/termos" className="underline text-[var(--ink)] hover:text-[var(--blush)]">Termos de Uso</Link>.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
