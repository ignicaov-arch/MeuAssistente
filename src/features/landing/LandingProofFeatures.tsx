import { Link } from 'react-router-dom';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { BEFORE_AFTER_ROWS, LANDING_CHAPTERS, LANDING_FAQS, PROOF_STATS } from './landing-content';

export function LandingProofFeatures() {
  return (
    <>
      <section id="proof" data-section="proof" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-24 border-b ed-rule">
        <div className="max-w-3xl mb-12 space-y-3">
          <p className="ed-eyebrow ed-mono">p. 04 · Provas da Arquitetura Clínica</p>
          <h2 className="ed-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.05] text-[#121519]">
            O que muda quando a clínica opera em sistema único.
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-12">
          {PROOF_STATS.map((stat) => (
            <div key={stat.label} className="ed-sheet p-5 space-y-2">
              <p className="ed-serif text-4xl text-[#C2261B]">{stat.value}</p>
              <p className="text-sm text-[#5A5F66] leading-snug">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="ed-sheet overflow-x-auto">
          <table className="ed-table">
            <thead>
              <tr>
                <th>Frente da Clínica</th>
                <th>Rotina Improvisada</th>
                <th>Operação no MeuAssistente</th>
              </tr>
            </thead>
            <tbody>
              {BEFORE_AFTER_ROWS.map((row) => (
                <tr key={row.area}>
                  <td className="font-semibold text-[#121519]">{row.area}</td>
                  <td className="text-[#5A5F66]">{row.before}</td>
                  <td className="font-medium text-[#121519]">{row.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="features" data-section="features" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-24 border-b ed-rule">
        <div className="max-w-3xl mb-12 space-y-3">
          <p className="ed-eyebrow ed-mono">p. 05 · Tudo em Um Só Lugar</p>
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

        <div id="faq" className="mt-16 pt-12 border-t ed-rule">
          <div className="max-w-2xl mb-8 space-y-2">
            <p className="ed-eyebrow ed-mono">Perguntas Frequentes</p>
            <h3 className="ed-serif text-2xl sm:text-3xl text-[#121519]">
              Dúvidas práticas antes de entrar no sistema.
            </h3>
          </div>
          <div className="border-t ed-rule">
            {LANDING_FAQS.map((faq) => (
              <details key={faq.q} className="ed-faq-item group">
                <summary>
                  <span>{faq.q}</span>
                  <Plus width={16} height={16} className="shrink-0 text-[#C2261B] transition-transform group-open:rotate-45" />
                </summary>
                <p className="pb-5 text-sm sm:text-base text-[#5A5F66] leading-relaxed max-w-3xl">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
