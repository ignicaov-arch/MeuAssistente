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
          <h2 className="ed-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.05] text-[#121519]">
            Três gargalos que drenam margem e previsibilidade na clínica.
          </h2>
          <p className="text-base text-[#5A5F66]">
            Marque o que ainda acontece no seu consultório hoje para visualizar onde o método atua primeiro.
          </p>
        </div>

        <div className="divide-y divide-[rgba(18,21,25,0.18)] border-y ed-rule">
          {LANDING_PROBLEMS.map((item) => {
            const active = checked.includes(item.num);
            return (
              <label key={item.num} className="grid gap-4 lg:grid-cols-12 py-6 items-start cursor-pointer hover:bg-[#F8F8F5]/60 px-2 transition-colors">
                <div className="lg:col-span-2 flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggle(item.num)}
                    className="sr-only"
                  />
                  <span
                    className={`w-6 h-6 border flex items-center justify-center shrink-0 transition-colors ${
                      active ? 'bg-[#C2261B] border-[#C2261B] text-[#F8F8F5]' : 'border-[#121519] bg-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    {active && <Check width={14} height={14} />}
                  </span>
                  <span className="ed-serif text-2xl text-[#C2261B]">{item.num}</span>
                </div>
                <div className="lg:col-span-3">
                  <span className="ed-mono text-[11px] text-[#5A5F66]">{item.tag}</span>
                </div>
                <div className="lg:col-span-7 space-y-1.5">
                  <h3 className="text-lg font-semibold text-[#121519]">{item.title}</h3>
                  <p className="text-sm sm:text-base text-[#5A5F66] leading-relaxed">{item.detail}</p>
                </div>
              </label>
            );
          })}
        </div>

        <p className="mt-5 ed-mono text-xs text-[#121519]">
          {checked.length} de {LANDING_PROBLEMS.length} frentes selecionadas · resolvidas em sequência dentro do MeuAssistente
        </p>
      </section>

      <section id="story" data-section="story" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-24 border-b ed-rule">
        <p className="ed-eyebrow ed-mono mb-6">p. 03 · A Origem do Método &amp; Quem Assina</p>
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <figure className="lg:col-span-5 space-y-3">
            <div className="ed-crop-frame overflow-hidden bg-[#DCDCD5] aspect-[3/4]">
              <img
                src="/images/dra-clara-retrato.webp"
                width={864}
                height={1152}
                loading="eager"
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
                Criado para a clínica dela. Aberto para a sua.
              </h2>
              <p className="text-sm font-medium text-[#5A5F66]">
                {FOUNDER_PROFILE.name} · {FOUNDER_PROFILE.experience} · Cursos &amp; Mentorias Clínicas
              </p>
            </div>
            <p className="font-medium text-base sm:text-lg text-[#121519] leading-relaxed">
              {FOUNDER_PROFILE.storyLead}
            </p>
            <p className="text-sm sm:text-base text-[#5A5F66] leading-relaxed">
              {FOUNDER_PROFILE.storyBody}
            </p>
            <blockquote className="ed-serif text-2xl sm:text-3xl leading-snug text-[#121519] border-l-2 border-[#C2261B] pl-5">
              "{FOUNDER_PROFILE.quote}"
            </blockquote>
            <p className="text-sm text-[#5A5F66] leading-relaxed">
              Princípio clínico: "{FOUNDER_PROFILE.ethics}"
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
