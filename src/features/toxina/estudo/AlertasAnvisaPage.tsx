import { AlertTriangle, ExternalLink, ShieldAlert } from 'lucide-react';
import { ANVISA_ALERTS } from '../../../data/toxina-catalog';
import { ToxinaHeader } from '../components/ToxinaHeader';

interface CounterfeitLot {
  lot: string;
  product: string;
  notice: string;
  guidance: string;
}

const COUNTERFEIT_LOTS: readonly CounterfeitLot[] = [
  { lot: 'P08191', product: 'Toxina Botulínica Tipo A (lote sob alerta sanitário)', notice: 'Alerta ANVISA - Risco de falsificação', guidance: 'Segregar frasco imediatamente, não aplicar e notificar via VigiMed/Ouvidoria ANVISA.' },
  { lot: 'P08192', product: 'Toxina Botulínica Tipo A (lote sob alerta sanitário)', notice: 'Alerta ANVISA - Risco de falsificação', guidance: 'Conferir nota fiscal, lacre e procedência junto ao detentor do registro.' },
  { lot: 'P22368', product: 'Toxina Botulínica Tipo A (lote sob alerta sanitário)', notice: 'Alerta ANVISA - Comercialização irregular', guidance: 'Suspender uso imediato e registrar ocorrência sanitária.' },
];

export function AlertasAnvisaPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      <ToxinaHeader
        title="Alertas Sanitários ANVISA 2025/2026"
        subtitle="Comunicados oficiais de rastreabilidade, lotes falsificados e notificação VigiMed."
      />
      <div className="mb-6 rounded-2xl border border-red-200 bg-red-50/80 p-5">
        <div className="flex items-center gap-2 text-red-900">
          <AlertTriangle className="h-5 w-5 text-red-700" aria-hidden="true" />
          <h2 className="font-serif text-lg font-semibold">Lotes Sob Alerta de Falsificação / Irregularidade</h2>
        </div>
        <div className="mt-3 overflow-x-auto rounded-xl border border-red-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-red-100 bg-red-50/50 text-xs uppercase text-red-900">
              <tr><th className="px-4 py-2.5">Lote</th><th className="px-4 py-2.5">Descrição</th><th className="px-4 py-2.5">Status</th><th className="px-4 py-2.5">Ação Imediata</th></tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {COUNTERFEIT_LOTS.map((item) => (
                <tr key={item.lot}>
                  <td className="px-4 py-2.5 font-mono font-bold text-red-800">{item.lot}</td>
                  <td className="px-4 py-2.5 text-stone-800">{item.product}</td>
                  <td className="px-4 py-2.5 text-xs font-semibold text-red-700">{item.notice}</td>
                  <td className="px-4 py-2.5 text-xs text-stone-700">{item.guidance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-4">
        {ANVISA_ALERTS.map((alert) => (
          <article key={alert.id} className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" /> ANVISA {alert.year}
              </span>
              <a
                href="https://www.gov.br/anvisa/pt-br/assuntos/fiscalizacao-e-monitoramento/farmacovigilancia"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-neutral-900 hover:underline"
              >
                <span>Portal ANVISA</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
            <h3 className="mt-2 font-serif text-lg font-semibold text-stone-900">{alert.title}</h3>
            <p className="mt-1.5 text-sm text-stone-700">{alert.summary}</p>
            <p className="mt-2 rounded-xl bg-stone-50 px-3 py-2 text-xs font-medium text-stone-800">
              Conduta: {alert.action}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
