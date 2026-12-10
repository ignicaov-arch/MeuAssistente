import { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { TOXINA_STUDY_CHAPTERS } from '../../../data/toxina-study';
import { TOXINA_REFERENCES } from '../../../data/toxina-references';
import { ToxinaHeader } from '../components/ToxinaHeader';

const CHAPTER_CITATIONS: Record<number, readonly number[]> = {
  1: [1, 2],
  2: [3, 24],
  3: [4, 5, 6, 7],
  4: [8, 16],
  5: [26, 18],
  6: [23, 25],
  7: [11, 12, 13, 14],
  8: [10, 20],
  9: [19, 21, 22],
};

export function TeoriaPage() {
  const [activeNum, setActiveNum] = useState<number>(1);
  const current = TOXINA_STUDY_CHAPTERS.find((c) => c.chapter === activeNum) ?? TOXINA_STUDY_CHAPTERS[0];
  const refIds = CHAPTER_CITATIONS[current.chapter] ?? [];
  const citations = TOXINA_REFERENCES.filter((r) => refIds.includes(r.id));

  return (
    <section className="mx-auto max-w-6xl px-4 py-6">
      <ToxinaHeader title="Teoria Clínica - Toxina Botulínica" subtitle="9 capítulos interativos com base farmacológica, anatômica e sanitária." />
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-1.5 rounded-2xl border border-stone-200 bg-white p-3">
          <h2 className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-stone-500">Capítulos</h2>
          {TOXINA_STUDY_CHAPTERS.map((ch) => (
            <button
              key={ch.chapter}
              type="button"
              onClick={() => setActiveNum(ch.chapter)}
              className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition ${
                ch.chapter === current.chapter
                  ? 'bg-neutral-100 font-semibold text-neutral-900'
                  : 'text-stone-700 hover:bg-stone-50'
              }`}
            >
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-stone-200 text-[11px] font-bold text-stone-800">
                {ch.chapter}
              </span>
              <span className="leading-snug">{ch.title}</span>
            </button>
          ))}
        </aside>

        <article className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-900">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Capítulo {current.chapter} de {TOXINA_STUDY_CHAPTERS.length}</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-stone-900">{current.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-700">{current.summary}</p>

            <h3 className="mt-6 text-xs font-semibold uppercase tracking-wide text-stone-500">Pontos-Chave</h3>
            <ul className="mt-3 space-y-2.5">
              {current.keyPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-sm text-stone-800">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            {citations.length > 0 ? (
              <div className="mt-6 rounded-xl border border-stone-200 bg-stone-50 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">Fontes Citadas</h3>
                <ul className="mt-2 space-y-1.5 text-xs text-stone-700">
                  {citations.map((ref) => (
                    <li key={ref.id}>[{ref.id}] {ref.citation}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
            <button
              type="button"
              disabled={current.chapter <= 1}
              onClick={() => setActiveNum((n) => Math.max(1, n - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Anterior
            </button>
            <button
              type="button"
              disabled={current.chapter >= TOXINA_STUDY_CHAPTERS.length}
              onClick={() => setActiveNum((n) => Math.min(TOXINA_STUDY_CHAPTERS.length, n + 1))}
              className="inline-flex items-center gap-1 rounded-xl bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
            >
              Próximo <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
