import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  DollarSign,
  FlaskConical,
  LifeBuoy,
  Megaphone,
  Syringe,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { apiFetch } from '../../lib/api-client';
import { formatBrlFromCents as formatBrl } from '../../domain/csv-safe';
import { useAuth } from '../auth/AuthContext';

interface DashboardStats {
  appointmentsToday: number;
  monthIncomeCents: number;
  monthGoalCents: number;
  activeVials: number;
  newLeads: number;
  openTickets: number;
}

const INITIAL_STATS: DashboardStats = {
  appointmentsToday: 0,
  monthIncomeCents: 0,
  monthGoalCents: 0,
  activeVials: 0,
  newLeads: 0,
  openTickets: 0,
};

const QUICK_ACTIONS = [
  { to: '/app/toxina', label: 'Toxina Botulínica', desc: 'Calculadora, mapa e frasco 24h', icon: Syringe },
  { to: '/app/agenda', label: 'Agenda', desc: 'Atendimentos e espelho Google', icon: Calendar },
  { to: '/app/pacientes', label: 'Pacientes', desc: 'Prontuário e histórico clínico', icon: Users },
  { to: '/app/precificacao', label: 'Precificação', desc: 'Custo/hora e margem líquida', icon: DollarSign },
  { to: '/app/fluxo-de-caixa', label: 'Fluxo de Caixa', desc: 'Entradas, saídas e meta mensal', icon: TrendingUp },
  { to: '/app/campanhas', label: 'Campanhas', desc: 'Calendário estratégico anual', icon: Megaphone },
  { to: '/app/aumento-ticket', label: 'Aumento de Ticket', desc: 'Combos e refinamento com IA', icon: FlaskConical },
  { to: '/app/leads', label: 'Leads & Formulários', desc: 'Captação LGPD e funil', icon: UserPlus },
];

export function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>(INITIAL_STATS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const today = new Date().toISOString().slice(0, 10);
      const [apptsRes, cashRes, vialsRes, leadsRes, ticketsRes] = await Promise.allSettled([
        apiFetch<{ appointments: Array<{ appointment_date: string; status: string }> }>('/api/appointments'),
        apiFetch<{ goalCents: number; entries: Array<{ entry_type: string; amount_cents: number }> }>('/api/cash-flow'),
        apiFetch<{ vials: Array<{ status: string; expires_at: string }> }>('/api/toxina/vials'),
        apiFetch<{ leads: Array<{ funnel_stage: string }> }>('/api/leads'),
        apiFetch<{ tickets: Array<{ status: string }> }>('/api/support/tickets'),
      ]);
      if (!active) return;

      const nowIso = new Date().toISOString();
      setStats({
        appointmentsToday:
          apptsRes.status === 'fulfilled'
            ? apptsRes.value.appointments.filter((a) => a.appointment_date === today && a.status !== 'cancelled').length
            : 0,
        monthIncomeCents:
          cashRes.status === 'fulfilled'
            ? cashRes.value.entries.filter((e) => e.entry_type === 'income').reduce((acc, e) => acc + e.amount_cents, 0)
            : 0,
        monthGoalCents: cashRes.status === 'fulfilled' ? cashRes.value.goalCents : 0,
        activeVials:
          vialsRes.status === 'fulfilled'
            ? vialsRes.value.vials.filter((v) => v.status === 'active' && v.expires_at > nowIso).length
            : 0,
        newLeads:
          leadsRes.status === 'fulfilled'
            ? leadsRes.value.leads.filter((l) => l.funnel_stage === 'novo').length
            : 0,
        openTickets:
          ticketsRes.status === 'fulfilled'
            ? ticketsRes.value.tickets.filter((t) => t.status !== 'resolved').length
            : 0,
      });
      setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, []);

  const kpis = [
    { label: 'Atendimentos hoje', value: String(stats.appointmentsToday), icon: Calendar, tone: 'bg-[var(--blush-soft)] text-[var(--blush)]' },
    {
      label: 'Receita do mês vs Meta',
      value: formatBrl(stats.monthIncomeCents),
      sub: stats.monthGoalCents > 0 ? `Meta: ${formatBrl(stats.monthGoalCents)}` : 'Sem meta definida',
      icon: DollarSign,
      tone: 'bg-[var(--sage-soft)] text-[var(--sage)]',
    },
    { label: 'Frascos 24h ativos', value: String(stats.activeVials), icon: Syringe, tone: 'bg-[var(--gold-soft)] text-[var(--gold)]' },
    { label: 'Leads novos', value: String(stats.newLeads), icon: UserPlus, tone: 'bg-[var(--blush-soft)] text-[var(--blush)]' },
    { label: 'Tickets abertos', value: String(stats.openTickets), icon: LifeBuoy, tone: 'bg-[var(--sage-soft)] text-[var(--sage)]' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Painel Executivo</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)] mt-1">
          Olá, {user?.name || 'Profissional'}
        </h1>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="glass-card p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--muted)]">{item.label}</span>
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.tone}`}>
                  <Icon width={16} height={16} className="shrink-0" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold text-[var(--ink)]">{loading ? '...' : item.value}</p>
              {item.sub && <p className="mt-1 text-xs text-[var(--muted)]">{item.sub}</p>}
            </div>
          );
        })}
      </section>

      <section>
        <h2 className="font-display text-2xl font-semibold text-[var(--ink)] mb-4">Acesso rápido aos pilares</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.to} to={action.to} className="glass-card p-5 hover:border-[var(--blush)] transition-colors group flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[var(--blush-soft)] text-[var(--blush)] flex items-center justify-center mb-3">
                    <Icon width={19} height={19} className="shrink-0" />
                  </div>
                  <h3 className="font-semibold text-[var(--ink)]">{action.label}</h3>
                  <p className="mt-1 text-xs text-[var(--muted)]">{action.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[var(--blush)] group-hover:translate-x-0.5 transition-transform">
                  Abrir módulo
                  <ArrowRight width={14} height={14} className="shrink-0" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
