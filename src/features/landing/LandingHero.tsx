import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';

export function LandingHeader() {
  return (
    <>
      <div className="ed-progress-bar" aria-hidden="true" />
      <div className="ed-strip overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-9 flex items-center justify-between gap-3 text-[11px] ed-mono">
          <p className="flex items-center gap-2 min-w-0 flex-1">
            <span className="ed-dot !bg-[#E3DAC9]" aria-hidden="true" />
            <span className="truncate">Unik · Marca &amp; Posicionamento · Gestão Clínica Estética</span>
          </p>
          <p className="hidden sm:flex items-center gap-5 shrink-0">
            <span>Acesso Aberto para Conferência</span>
            <Link to="/app" className="underline underline-offset-4 hover:text-[#E3DAC9]">
              Entrar no App
            </Link>
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-[#F5F0E6]/95 backdrop-blur border-b ed-rule">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="flex items-center gap-2.5 min-w-0 shrink">
            <BrandLogo size={30} />
            <span className="ed-serif text-lg sm:text-xl tracking-tight text-[#4C1C1A] whitespace-nowrap">
              Unik
            </span>
          </Link>

          <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#231413]">
            <a href="#problem" className="hover:text-[#5F221D] transition-colors">Diagnóstico</a>
            <a href="#story" className="hover:text-[#5F221D] transition-colors">A Unik</a>
            <a href="#proof" className="hover:text-[#5F221D] transition-colors">Comparativo</a>
            <a href="#features" className="hover:text-[#5F221D] transition-colors">Módulos</a>
            <a href="#faq" className="hover:text-[#5F221D] transition-colors">Dúvidas</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Link to="/f/diagnostico" className="ed-hide-sm sm:inline-flex ed-btn-sec">
              <span className="ed-dot" aria-hidden="true" />
              Diagnóstico
            </Link>
            <Link to="/app" className="ed-btn !min-h-[38px] sm:!min-h-[40px] !py-2 !px-3.5 sm:!px-4 !text-xs sm:!text-sm !gap-2 whitespace-nowrap">
              <span>Acessar o App</span>
              <ArrowRight width={14} height={14} className="shrink-0" />
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}

export function LandingHeroSection() {
  return (
    <section id="hero" data-section="hero" className="ed-hero-stage border-b ed-rule">
      <div className="hidden md:block absolute inset-0 pointer-events-none z-0" aria-hidden="true">
        <img
          src="/images/unik-hero-editorial.webp"
          width={1344}
          height={756}
          fetchPriority="high"
          loading="eager"
          decoding="async"
          alt="Identidade visual Unik Marca e Posicionamento"
          className="w-full h-full object-cover object-right"
        />
        <div className="ed-hero-scrim absolute inset-0" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-8 pb-10 md:pt-14 md:pb-14 lg:pt-16 lg:pb-16">
        <div className="md:max-w-[50%] lg:max-w-[540px] space-y-5 sm:space-y-6">
          <p className="ed-mono text-[11px] sm:text-xs text-[#6E5552]">
            Unik · Harmonização Facial · Método &amp; Gestão Clínica
          </p>

          <h1 className="ed-serif text-[34px] sm:text-[42px] md:text-[38px] lg:text-[58px] leading-[1.04] text-[#231413] text-balance">
            Chega de improvisar em{' '}
            <span className="inline-block whitespace-nowrap">
              <span className="relative inline-block">
                <span className="text-[#6E5552]">planilhas soltas</span>
                <svg
                  width={340}
                  height={16}
                  viewBox="0 0 340 16"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute left-0 right-0 top-1/2 -translate-y-1/2 w-full h-3 text-[#5F221D] pointer-events-none"
                >
                  <path
                    d="M3 9.6C40 6.2 74 11.4 118 8.4c44-3 82-4.8 126-1.6 34 2.4 62 2.2 93-.6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </span>
              .
            </span>{' '}
            Tenha o método clínico que funciona todos os dias.
          </h1>

          <p className="ed-answer-first text-base sm:text-lg lg:text-xl text-[#231413]/85 leading-relaxed max-w-xl">
            Desenvolvido sob o padrão Unik e enxugado ao que realmente gera precisão na seringa,
            margem no caixa e constância na agenda. Sem excessos, sem telas complicadas: você
            abre e usa.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
            <Link to="/app" data-cta="primary" className="ed-btn">
              <span>Entrar direto no app Unik</span>
              <ArrowRight width={16} height={16} className="shrink-0" />
            </Link>
            <a href="#features" className="ed-btn-sec !min-h-[50px] !px-5 !text-sm justify-center bg-[#FCFBF8]/90">
              <span className="ed-dot" aria-hidden="true" />
              Explorar os 4 pilares
            </a>
          </div>
        </div>

        <div className="md:hidden mt-7 relative overflow-hidden border border-[#4C1C1A]/20 bg-[#4C1C1A]">
          <img
            src="/images/unik-hero-mobile.webp"
            width={764}
            height={520}
            fetchPriority="high"
            loading="eager"
            decoding="async"
            alt="Unik Marca e Posicionamento"
            className="w-full h-auto object-cover"
          />
        </div>
        <p className="md:hidden mt-2.5 text-center ed-mono text-[10.5px] text-[#6E5552]">
          Unik · Marca &amp; Posicionamento · Sistema Clínico Integrado
        </p>

        <aside className="mt-8 md:mt-14 ed-sheet p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            <a href="#problem" className="flex items-baseline justify-between gap-2 border-b sm:border-b-0 lg:border-r ed-rule pb-2 sm:pb-0 lg:pr-4 hover:text-[#5F221D]">
              <span className="font-medium">O diagnóstico da rotina</span>
              <span className="ed-mono text-[11px] text-[#6E5552]">p. 02</span>
            </a>
            <a href="#story" className="flex items-baseline justify-between gap-2 border-b sm:border-b-0 lg:border-r ed-rule pb-2 sm:pb-0 lg:pr-4 hover:text-[#5F221D]">
              <span className="font-medium">Identidade Unik</span>
              <span className="ed-mono text-[11px] text-[#6E5552]">p. 03</span>
            </a>
            <a href="#features" className="flex items-baseline justify-between gap-2 border-b sm:border-b-0 lg:border-r ed-rule pb-2 sm:pb-0 lg:pr-4 hover:text-[#5F221D]">
              <span className="font-medium">Os 4 pilares do sistema</span>
              <span className="ed-mono text-[11px] text-[#6E5552]">p. 05</span>
            </a>
            <Link to="/app" className="flex items-baseline justify-between gap-2 font-semibold text-[#5F221D] hover:underline">
              <span>Entrar sem senha na revisão</span>
              <span className="ed-mono text-[11px]">/app</span>
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
