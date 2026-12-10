import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  ShieldCheck,
  Sparkles,
  Syringe,
  TrendingUp,
} from 'lucide-react';

const PILLARS = [
  {
    icon: Syringe,
    title: 'Toxina & Rastreabilidade 24h',
    desc: 'Calculadora de diluição, mapa facial em unidades, controle de frasco aberto 24h, geladeira e anamnese inteligente.',
    tone: 'bg-[var(--blush-soft)] text-[var(--blush)]',
  },
  {
    icon: CalendarCheck,
    title: 'Agenda & Fluxo de Caixa',
    desc: 'Espelhamento Google Agenda, confirmação com lançamento automático no caixa, precificação real e metas mensais.',
    tone: 'bg-[var(--sage-soft)] text-[var(--sage)]',
  },
  {
    icon: TrendingUp,
    title: 'Campanhas & Aumento de Ticket',
    desc: 'Calendário estratégico anual, scripts éticos, gerador de combos e refinamento de ofertas com IA.',
    tone: 'bg-[var(--gold-soft)] text-[var(--gold)]',
  },
  {
    icon: ShieldCheck,
    title: 'Leads & Links Confiáveis',
    desc: 'Formulários públicos com consentimento LGPD, funil de atendimento e curadoria de links verificados.',
    tone: 'bg-[var(--blush-soft)] text-[var(--blush)]',
  },
];

export function BoasVindasPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[var(--blush)] text-white flex items-center justify-center">
            <Sparkles width={18} height={18} className="shrink-0" />
          </div>
          <span className="font-display text-2xl font-semibold tracking-tight">
            MeuAssistente
          </span>
        </div>
        <Link to="/acesso" className="btn-secondary text-sm">
          Entrar
        </Link>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-10 lg:py-16 flex flex-col justify-center">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[var(--blush-soft)] text-[var(--blush)] mb-5">
            Gestão Clínica, Financeira e Estratégica em Estética
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] text-[var(--ink)]">
            Precisão clínica e clareza financeira em um único lugar.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[var(--muted)] leading-relaxed max-w-2xl">
            Organize protocolos de toxina botulínica, agenda, precificação,
            fluxo de caixa e captação de leads com privacidade LGPD e
            documentação em PDF pronta para prontuário.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/acesso" className="btn-primary text-sm sm:text-base">
              Acessar minha conta
              <ArrowRight width={16} height={16} className="shrink-0" />
            </Link>
            <Link
              to="/privacidade"
              className="btn-secondary text-sm sm:text-base"
            >
              Privacidade &amp; LGPD
            </Link>
          </div>
        </div>

        <section className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="glass-card p-5 flex flex-col">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${item.tone}`}
                >
                  <Icon width={20} height={20} className="shrink-0" />
                </div>
                <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </section>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-6 py-6 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--muted)]">
        <span>MeuAssistente - Plataforma Clínica de Estética</span>
        <div className="flex items-center gap-4">
          <Link to="/privacidade" className="hover:text-[var(--ink)]">
            Política de Privacidade
          </Link>
          <Link to="/termos" className="hover:text-[var(--ink)]">
            Termos de Uso
          </Link>
        </div>
      </footer>
    </div>
  );
}
