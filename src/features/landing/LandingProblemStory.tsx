import { useState } from 'react';
import { Check } from 'lucide-react';
import { FOUNDER_PROFILE, LANDING_PROBLEMS } from './landing-content';

export function LandingProblemStory() {
  const [checked, setChecked] = useState<string[]>(['01', '02']);

  const toggle = (num: string) => {
    setChecked((prev) => (prev.includes(num) ? prev.filter((item) => item !== num) : [...prev, num]));
  };

  return (
    <>
      <section id="problem" data-section="problem" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-24 border-b ed-rule">
        <div className="max-w-3xl mb-12 space-y-3">
          <p className="ed-eyebrow ed-mono">p. 02 · O Diagnóstico da Rotina</p>
          <h2 className="ed-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.05] text-[#231413]">
            Três gargalos que drenam margem e previsibilidade na clínica.
          </h2>
          <p className="text-base text-[#6E5552]">
            Marque o que ainda acontece no seu consultório hoje para visualizar onde o método Unik atua primeiro.
          </p>
        </div>

        <div className="divide-y divide-[rgba(76,28,26,0.18)] border-y ed-rule">
          {LANDING_PROBLEMS.map((item) => {
            const active = checked.includes(item.num);
            return (
              <label key={item.num} className="grid gap-4 lg:grid-cols-12 py-6 items-start cursor-pointer hover:bg-[#FCFBF8]/60 px-2 transition-colors">
                <div className="lg:col-span-2 flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggle(item.num)}
                    className="sr-only"
                  />
                  <span
                    className={`w-6 h-6 border flex items-center justify-center shrink-0 transition-colors ${
                      active ? 'bg-[#5F221D] border-[#5F221D] text-[#FCFBF8]' : 'border-[#231413] bg-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    {active && <Check width={14} height={14} />}
                  </span>
                  <span className="ed-serif text-2xl text-[#5F221D]">{item.num}</span>
                </div>
                <div className="lg:col-span-3">
                  <span className="ed-mono text-[11px] text-[#6E5552]">{item.tag}</span>
                </div>
                <div className="lg:col-span-7 space-y-1.5">
                  <h3 className="text-lg font-semibold text-[#231413]">{item.title}</h3>
                  <p className="text-sm sm:text-base text-[#6E5552] leading-relaxed">{item.detail}</p>
                </div>
              </label>
            );
          })}
        </div>

        <p className="mt-5 ed-mono text-xs text-[#231413]">
          {checked.length} de {LANDING_PROBLEMS.length} frentes selecionadas · resolvidas em sequência dentro da Unik
        </p>
      </section>

      <section id="story" data-section="story" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-24 border-b ed-rule">
        <p className="ed-eyebrow ed-mono mb-6">p. 03 · Identidade &amp; Posicionamento Unik</p>
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <figure className="lg:col-span-5 space-y-3">
            <div className="ed-crop-frame overflow-hidden bg-[#4C1C1A] aspect-[3/4]">
              <img
                src="/images/unik-brand-editorial.webp"
                width={864}
                height={1152}
                loading="eager"
                decoding="async"
                alt="Selo editorial Unik Marca e Posicionamento"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="ed-mono text-[11px] text-[#6E5552]">
              Unik · Marca &amp; Posicionamento · Método Clínico Integrado
            </figcaption>
          </figure>

          <div className="lg:col-span-7 ed-sheet p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="ed-mono text-xs text-[#5F221D]">
                {FOUNDER_PROFILE.handle}
              </p>
              <h2 className="ed-serif text-3xl sm:text-4xl text-[#231413]">
                Posicionamento de marca traduzido em rotina clínica.
              </h2>
              <p className="text-sm font-medium text-[#6E5552]">
                {FOUNDER_PROFILE.name} · {FOUNDER_PROFILE.experience}
              </p>
            </div>
            <p className="font-medium text-base sm:text-lg text-[#231413] leading-relaxed">
              {FOUNDER_PROFILE.storyLead}
            </p>
            <p className="text-sm sm:text-base text-[#6E5552] leading-relaxed">
              {FOUNDER_PROFILE.storyBody}
            </p>
            <blockquote className="ed-serif text-2xl sm:text-3xl leading-snug text-[#231413] border-l-2 border-[#5F221D] pl-5">
              "{FOUNDER_PROFILE.quote}"
            </blockquote>
            <p className="text-sm text-[#6E5552] leading-relaxed">
              Princípio operacional: "{FOUNDER_PROFILE.ethics}"
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
