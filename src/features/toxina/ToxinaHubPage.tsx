import { Link } from 'react-router-dom';
import {
  Activity, AlertTriangle, BookOpen, Calculator, Camera, ClipboardList,
  FileCheck2, FlaskConical, Library, ListChecks, PackageOpen, ShieldAlert,
  Sparkles, Syringe, Thermometer, Timer,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ToxinaHeader } from './components/ToxinaHeader';

interface HubModule {
  title: string;
  description: string;
  to: string;
  category: string;
  icon: LucideIcon;
  featured?: boolean;
}

const TOXINA_MODULES: readonly HubModule[] = [
  { title: 'Calculadora de Diluição', description: '8 marcas, conversão Dysport 2,5:1 e risquinhos exatos por seringa.', to: '/toxina/calculadora', category: 'Cálculo', icon: Calculator, featured: true },
  { title: 'Preparo de Frasco', description: 'Passo a passo de reconstituição seca (100U/mL) e molhada (50U/mL).', to: '/toxina/diluicao', category: 'Preparo', icon: FlaskConical },
  { title: 'Frasco Aberto 24h', description: 'Contador regressivo de estabilidade, lote e registro de consumo.', to: '/toxina/diluicao?tab=frasco', category: 'Controle', icon: Timer },
  { title: 'Marcas & Equivalências', description: 'Comparativo clínico das 8 marcas registradas e conservação.', to: '/toxina/diluicao?tab=marcas', category: 'Farmacologia', icon: PackageOpen },
  { title: 'Mapa de Aplicação', description: 'Marcação anatômica interativa, paleta 1U–7U e exportação PDF.', to: '/toxina/mapa', category: 'Aplicação', icon: Syringe, featured: true },
  { title: 'Anamnese (11 Etapas)', description: 'Triagem clínica com 6 bloqueios absolutos e 7 alertas de atenção.', to: '/toxina/anamnese', category: 'Prontuário', icon: ClipboardList },
  { title: 'Histórico de Anamneses', description: 'Prontuários salvos, alertas emitidos e busca por paciente.', to: '/toxina/anamneses', category: 'Prontuário', icon: FileCheck2 },
  { title: 'Oportunidades & Proposta', description: 'Cruzamento de queixas com procedimentos para plano de 30 dias.', to: '/toxina/oportunidades', category: 'Conversão', icon: Sparkles },
  { title: 'Geladeira 2 °C - 8 °C', description: 'Monitoramento diário min/atual/máx com alerta de cadeia fria.', to: '/toxina/geladeira', category: 'Cadeia Fria', icon: Thermometer },
  { title: 'Orientações Pós-Procedimento', description: 'Instruções editáveis para entrega impressa ou envio ao paciente.', to: '/toxina/orientacoes', category: 'Pós-Cuidado', icon: ListChecks },
  { title: 'Fórmulas & Receituário', description: 'Zinco + Fitase e peptídeos tópicos com receituário em PDF.', to: '/toxina/formulas', category: 'Prescrição', icon: Activity },
  { title: 'Intercorrências & VigiMed', description: '7 protocolos clínicos incluindo emergência de botulismo.', to: '/toxina/intercorrencias', category: 'Segurança', icon: AlertTriangle },
  { title: 'Antes e Depois LGPD', description: 'Montagem local lado a lado com trava de autorização de imagem.', to: '/toxina/antes-depois', category: 'Imagem', icon: Camera },
  { title: 'Teoria Clínica (9 Capítulos)', description: 'Revisão estruturada de SNARE, anatomia, diluição e biossegurança.', to: '/toxina/teoria', category: 'Estudo', icon: BookOpen },
  { title: 'Referências Científicas', description: '26 artigos, consensos e normas regulatórias em 7 categorias.', to: '/toxina/referencias', category: 'Evidências', icon: Library },
  { title: 'Alertas ANVISA 2025/2026', description: 'Comunicados oficiais, lotes falsificados e farmacovigilância.', to: '/toxina/alertas', category: 'Regulatório', icon: ShieldAlert },
  { title: 'Catálogo de Procedimentos', description: '26 procedimentos pré-cadastrados, preços e itens customizados.', to: '/toxina/procedimentos', category: 'Clínica', icon: ListChecks },
];

export function ToxinaHubPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-6">
      <ToxinaHeader
        title="Suíte Clínica de Toxina Botulínica"
        subtitle="16+ fluxos integrados de preparo, aplicação, segurança sanitária e estudo clínico."
        backTo="/"
        backLabel="Voltar ao Início"
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TOXINA_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.title}
              to={mod.to}
              className={`group flex flex-col justify-between rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md ${
                mod.featured
                  ? 'border-rose-300 bg-gradient-to-br from-rose-50/90 to-white sm:col-span-2'
                  : 'border-stone-200 bg-white hover:border-rose-200'
              }`}
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-800">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-700">
                    {mod.category}
                  </span>
                </div>
                <h2 className="font-serif text-lg font-semibold text-stone-900 group-hover:text-rose-800">
                  {mod.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">{mod.description}</p>
              </div>
              <span className="mt-4 text-xs font-semibold text-rose-700 group-hover:underline">
                Abrir módulo
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
