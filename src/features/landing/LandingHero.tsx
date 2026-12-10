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
            <span className="ed-dot" aria-hidden="true" />
            <span className="truncate">MeuAssistente · Edição Clínica por Dra. Clara Ribeiro</span>
          </p>
          <p className="hidden sm:flex items-center gap-5 shrink-0">
            <span>Acesso Aberto para Conferência</span>
            <Link to="/app" className="underline underline-offset-4 hover:text-white">
              Entrar no App
            </Link>
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-[#EDEDE9]/95 backdrop-blur border-b ed-rule">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="flex items-center gap-2.5 min-w-0 shrink">
            <BrandLogo size={30} />
            <span className="ed-serif text-lg sm:text-xl tracking-tight text-[#121519] whitespace-nowrap">
              MeuAssistente
            </span>
          </Link>

          <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#121519]">
            <a href="#problem" className="hover:text-[#C2261B] transition-colors">Diagnóstico</a>
            <a href="#story" className="hover:text-[#C2261B] transition-colors">Dra. Clara</a>
            <a href="#proof" className="hover:text-[#C2261B] transition-colors">Comparativo</a>
            <a href="#features" className="hover:text-[#C2261B] transition-colors">Módulos</a>
            <a href="#faq" className="hover:text-[#C2261B] transition-colors">Dúvidas</a>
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
          src="/images/dra-clara-hero.webp"
          width={1344}
          height={756}
          fetchPriority="high"
          loading="eager"
          decoding="async"
          alt="Dra. Clara Ribeiro, especialista em Harmonização Facial"
          className="w-full h-full object-cover object-[94%_14%] lg:object-[78%_14%]"
        />
        <div className="ed-hero-scrim absolute inset-0" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-8 pb-10 md:pt-14 md:pb-14 lg:pt-16 lg:pb-16">
        <div className="md:max-w-[52%] lg:max-w-2xl space-y-5 sm:space-y-6">
          <p className="ed-mono text-[11px] sm:text-xs text-[#5A5F66]">
            Harmonização Facial · Gestão Clínica · Método Validado em Consultório
          </p>

          <h1 className="ed-serif text-[34px] sm:text-[42px] md:text-[38px] lg:text-[62px] leading-[1.04] text-[#121519] text-balance">
            Chega de improvisar em{' '}
            <span className="inline-block whitespace-nowrap">
              <span className="relative inline-block">
                <span className="text-[#5A5F66]">planilhas soltas</span>
                <svg
                  width={340}
                  height={16}
                  viewBox="0 0 340 16"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute left-0 right-0 top-1/2 -translate-y-1/2 w-full h-3 text-[#C2261B] pointer-events-none"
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

          <p className="ed-answer-first text-base sm:text-lg lg:text-xl text-[#121519]/85 leading-relaxed max-w-xl">
            Construído para a rotina real da Dra. Clara Ribeiro e enxugado ao que realmente gera
            precisão na seringa, margem no caixa e constância na agenda. Sem excessos, sem telas
            complicadas: você abre e usa.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
            <Link to="/app" data-cta="primary" className="ed-btn">
              <span>Entrar direto no MeuAssistente</span>
              <ArrowRight width={16} height={16} className="shrink-0" />
            </Link>
            <a href="#features" className="ed-btn-sec !min-h-[50px] !px-5 !text-sm justify-center bg-[#F8F8F5]/90">
              <span className="ed-dot" aria-hidden="true" />
              Explorar os 4 pilares
            </a>
          </div>
        </div>

        <div className="md:hidden mt-7 -mx-4 relative overflow-hidden bg-[#EDEDE9]">
          <img
            src="/images/dra-clara-hero-mobile.webp"
            width={764}
            height={756}
            fetchPriority="high"
            loading="eager"
            decoding="async"
            alt="Dra. Clara Ribeiro, especialista em Harmonização Facial"
            className="w-full max-h-[380px] object-cover object-top"
          />
          <div className="ed-hero-mobile-melt absolute inset-0 pointer-events-none" aria-hidden="true" />
        </div>
        <p className="md:hidden mt-2 text-center ed-mono text-[10.5px] text-[#5A5F66]">
          Dra. Clara Ribeiro · 15 anos em Harmonização Facial · BH/MG
        </p>

        <div className="hidden md:flex justify-end mt-10 mb-3">
          <p className="ed-mono text-[11px] text-[#121519] bg-[#EDEDE9]/85 px-2.5 py-0.5">
            Dra. Clara Ribeiro · Idealizadora · Belo Horizonte, MG
          </p>
        </div>
        <aside className="mt-5 md:mt-0 ed-sheet p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            <a href="#problem" className="flex items-baseline justify-between gap-2 border-b sm:border-b-0 lg:border-r ed-rule pb-2 sm:pb-0 lg:pr-4 hover:text-[#C2261B]">
              <span className="font-medium">O diagnóstico da rotina</span>
              <span className="ed-mono text-[11px] text-[#5A5F66]">p. 02</span>
            </a>
            <a href="#story" className="flex items-baseline justify-between gap-2 border-b sm:border-b-0 lg:border-r ed-rule pb-2 sm:pb-0 lg:pr-4 hover:text-[#C2261B]">
              <span className="font-medium">Dra. Clara Ribeiro</span>
              <span className="ed-mono text-[11px] text-[#5A5F66]">p. 03</span>
            </a>
            <a href="#features" className="flex items-baseline justify-between gap-2 border-b sm:border-b-0 lg:border-r ed-rule pb-2 sm:pb-0 lg:pr-4 hover:text-[#C2261B]">
              <span className="font-medium">Os 4 pilares do sistema</span>
              <span className="ed-mono text-[11px] text-[#5A5F66]">p. 05</span>
            </a>
            <Link to="/app" className="flex items-baseline justify-between gap-2 font-semibold text-[#C2261B] hover:underline">
              <span>Entrar sem senha na revisão</span>
              <span className="ed-mono text-[11px]">/app</span>
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
