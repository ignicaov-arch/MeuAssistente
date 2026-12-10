import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { FOUNDER_PROFILE, LANDING_CHAPTERS } from './landing-content';

export function LandingSections() {
  return (
    <>
      <section id="origem" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-24 border-b ed-rule">
        <p className="ed-eyebrow ed-mono mb-6">p. 02 · A Origem do Método</p>
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5">
            <h2 className="ed-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.06] text-[#121519]">
              Criado para a clínica dela. Aberto para a sua.
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-4 text-base sm:text-lg leading-relaxed text-[#121519]/90">
            <p className="font-medium text-[#121519]">{FOUNDER_PROFILE.storyLead}</p>
            <p className="text-[#5A5F66]">{FOUNDER_PROFILE.storyBody}</p>
          </div>
        </div>
      </section>

      <section id="modulos" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-24 border-b ed-rule">
        <div className="max-w-3xl mb-12 space-y-3">
          <p className="ed-eyebrow ed-mono">p. 04 · Tudo em Um Só Lugar</p>
          <h2 className="ed-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.05] text-[#121519]">
            Quatro pilares integrados para operar sem ruído.
          </h2>
          <p className="text-base text-[#5A5F66]">
            Cada módulo responde a uma etapa concreta do dia na clínica: calcular, aplicar, precificar,
            organizar a agenda, conduzir campanhas e captar leads.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {LANDING_CHAPTERS.map((ch) => (
            <article key={ch.num} className="ed-sheet p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b ed-rule pb-3">
                  <span className="ed-serif text-3xl text-[#C2261B]">{ch.num}</span>
                  <span className="ed-mono text-[11px] text-[#5A5F66]">{ch.tag}</span>
                </div>
                <h3 className="ed-serif text-2xl sm:text-3xl leading-tight text-[#121519]">
                  {ch.title}
                </h3>
                <p className="text-sm sm:text-base text-[#5A5F66] leading-relaxed">
                  {ch.summary}
                </p>
                <ul className="space-y-2 pt-1">
                  {ch.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#121519]">
                      <Check width={16} height={16} className="mt-0.5 shrink-0 text-[#C2261B]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t ed-rule flex items-center justify-between">
                <Link to={ch.to} className="ed-btn-sec">
                  <span className="ed-dot" aria-hidden="true" />
                  <span>{ch.cta}</span>
                  <ArrowRight width={14} height={14} className="shrink-0" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="criadora" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-24">
        <p className="ed-eyebrow ed-mono mb-6">p. 06 · Quem Assina o Método</p>
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <figure className="lg:col-span-5 space-y-3">
            <div className="ed-crop-frame overflow-hidden bg-[#DCDCD5] aspect-[3/4]">
              <img
                src="/images/dra-clara-retrato.webp"
                width={864}
                height={1152}
                loading="lazy"
                decoding="async"
                alt="Retrato editorial da Dra. Clara Ribeiro em estúdio clínico"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <figcaption className="ed-mono text-[11px] text-[#5A5F66]">
              Dra. Clara Ribeiro · Harmonização Facial · Belo Horizonte, MG
            </figcaption>
          </figure>

          <div className="lg:col-span-7 ed-sheet p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="ed-mono text-xs text-[#C2261B]">
                {FOUNDER_PROFILE.handle} · {FOUNDER_PROFILE.location}
              </p>
              <h2 className="ed-serif text-3xl sm:text-4xl text-[#121519]">
                {FOUNDER_PROFILE.name}
              </h2>
              <p className="text-sm font-medium text-[#5A5F66]">
                {FOUNDER_PROFILE.experience} · Cursos &amp; Mentorias Clínicas
              </p>
            </div>
            <blockquote className="ed-serif text-2xl sm:text-3xl leading-snug text-[#121519] border-l-2 border-[#C2261B] pl-5">
              "{FOUNDER_PROFILE.quote}"
            </blockquote>
            <p className="text-sm sm:text-base text-[#5A5F66] leading-relaxed">
              Referência em planejamento individualizado e resultados naturais sem excessos, a Dra. Clara
              conduz sua prática sob um princípio claro: "{FOUNDER_PROFILE.ethics}" O MeuAssistente
              traduz esse critério clínico e comercial em rotina executável.
            </p>
          </div>
        </div>

        <div className="mt-10 ed-night p-6 sm:p-8 grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-8 space-y-2">
            <p className="ed-mono text-[11px] text-[#F26355]">
              p. 08 · Acesso Direto ao Sistema
            </p>
            <h3 className="ed-serif text-3xl sm:text-4xl leading-tight text-[#F8F8F5]">
              Entre e confira cada módulo por dentro.
            </h3>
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

      <footer className="border-t ed-rule py-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#5A5F66]">
          <p className="ed-mono">MeuAssistente · Edição Clínica Dra. Clara Ribeiro</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/app" className="font-semibold text-[#121519] hover:text-[#C2261B]">Acessar /app</Link>
            <Link to="/f/diagnostico" className="hover:text-[#121519]">Formulário de Diagnóstico</Link>
            <Link to="/privacidade" className="hover:text-[#121519]">Privacidade LGPD</Link>
            <Link to="/termos" className="hover:text-[#121519]">Termos de Uso</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
