import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function LandingCtaSection() {
  return (
    <section id="cta" data-section="cta" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-20">
      <div className="ed-night p-6 sm:p-10 grid gap-6 lg:grid-cols-12 items-center">
        <div className="lg:col-span-8 space-y-2.5">
          <p className="ed-mono text-[11px] text-[#F26355]">
            p. 06 · Acesso Direto ao Sistema
          </p>
          <h2 className="ed-serif text-3xl sm:text-4xl leading-tight text-[#F8F8F5]">
            Entre e confira cada módulo por dentro.
          </h2>
          <p className="text-sm sm:text-base text-[#F8F8F5]/80 leading-relaxed max-w-2xl">
            Ambiente liberado para verificação imediata de toxina, mapa facial com foto,
            precificação, agenda, campanhas, estúdio interno e funil de leads.
          </p>
        </div>

        <div className="lg:col-span-4 space-y-3">
          <Link to="/app" className="ed-btn-light w-full">
            <span>Abrir o MeuAssistente agora</span>
            <ArrowRight width={16} height={16} className="shrink-0" />
          </Link>
          <p className="text-[11px] text-[#F8F8F5]/60 ed-mono">
            meuassistente.igshub.com.br/app
          </p>
        </div>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="border-t ed-rule py-8 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#5A5F66]">
        <div className="space-y-1">
          <address className="not-italic ed-mono text-[#121519]">
            MeuAssistente · Dra. Clara Ribeiro · Belo Horizonte, MG
          </address>
          <p>
            <time dateTime="2026-12-10">Atualizado em 10/12/2026</time> · Método Clínico &amp; Gestão Estética
          </p>
        </div>
        <nav aria-label="Links do rodapé" className="flex flex-wrap items-center gap-5">
          <Link to="/app" className="font-semibold text-[#121519] hover:text-[#C2261B]">Acessar /app</Link>
          <Link to="/app/toxina/mapa" className="hover:text-[#121519]">Mapa de Toxina</Link>
          <Link to="/app/precificacao" className="hover:text-[#121519]">Precificação</Link>
          <Link to="/f/diagnostico" className="hover:text-[#121519]">Diagnóstico</Link>
          <Link to="/privacidade" className="hover:text-[#121519]">Privacidade LGPD</Link>
          <Link to="/termos" className="hover:text-[#121519]">Termos de Uso</Link>
        </nav>
      </div>
    </footer>
  );
}
