import { useState } from 'react';
import { AlertOctagon, ChevronDown, ShieldAlert } from 'lucide-react';
import { INTERCURRENCE_PROTOCOLS } from '../../../data/toxina-catalog';
import { ToxinaHeader } from '../components/ToxinaHeader';

const SEVERITY_BADGE = {
  emergencia: 'bg-red-100 text-red-900 border-red-300',
  moderada: 'bg-amber-100 text-amber-900 border-amber-300',
  leve: 'bg-stone-100 text-stone-800 border-stone-300',
} as const;

const SEVERITY_LABEL = {
  emergencia: 'EMERGÊNCIA - VigiMed / Nota Técnica 405/2025',
  moderada: 'Atenção Moderada',
  leve: 'Manejo Leve',
} as const;

export function IntercorrenciasPage() {
  const [openId, setOpenId] = useState<string>(INTERCURRENCE_PROTOCOLS[0]?.id ?? '');

  return (
    <section className="mx-auto max-w-4xl px-4 py-6">
      <ToxinaHeader
        title="Protocolos de Intercorrências"
        subtitle="Condutas clínicas imediatas, prevenção e notificação obrigatória no VigiMed (ANVISA)."
      />
      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
        <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
        <p>
          <strong>EMERGÊNCIA - Sinais de botulismo (Nota Técnica 405/2025):</strong> diante de disfagia, disartria,
          visão dupla ou fraqueza muscular progressiva, encaminhe imediatamente ao pronto-socorro e notifique no VigiMed.
        </p>
      </div>
      <div className="space-y-3">
        {INTERCURRENCE_PROTOCOLS.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? '' : item.id)}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-stone-50"
              >
                <div className="space-y-1">
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${SEVERITY_BADGE[item.severity]}`}>
                    <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                    {SEVERITY_LABEL[item.severity]}
                  </span>
                  <h2 className="font-serif text-lg font-semibold text-stone-900">{item.title}</h2>
                </div>
                <ChevronDown className={`h-5 w-5 shrink-0 text-stone-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {isOpen ? (
                <div className="space-y-3 border-t border-stone-100 bg-stone-50/60 px-5 py-4 text-sm text-stone-700">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">Sinais Clínicos</h3>
                    <p className="mt-1">{item.signs}</p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">Conduta Recomendada</h3>
                    <p className="mt-1 font-medium text-stone-900">{item.conduct}</p>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
