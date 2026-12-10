import { Link, Route } from 'react-router-dom';
import { ArrowLeft, Syringe } from 'lucide-react';

function ToxinaModulePlaceholder({ title }: { title: string }) {
  return (
    <div className="glass-card p-6 sm:p-8 max-w-2xl space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--blush-soft)] text-[var(--blush)] flex items-center justify-center">
          <Syringe width={20} height={20} className="shrink-0" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--muted)]">
            Pilar Toxina
          </p>
          <h1 className="font-display text-3xl font-semibold text-[var(--ink)]">
            {title}
          </h1>
        </div>
      </div>
      <p className="text-sm text-[var(--muted)]">
        Módulo clínico em preparação nesta etapa da plataforma.
      </p>
      <Link to="/" className="btn-secondary inline-flex text-sm">
        <ArrowLeft width={16} height={16} className="shrink-0" />
        Voltar ao painel
      </Link>
    </div>
  );
}

const TOXINA_PATHS: Array<{ path: string; title: string }> = [
  { path: '/toxina', title: 'Central de Toxina Botulínica' },
  { path: '/toxina/calculadora', title: 'Calculadora Clínica' },
  { path: '/toxina/diluicao', title: 'Diluição & Reconstituição' },
  { path: '/toxina/mapa', title: 'Mapa Facial de Aplicação' },
  { path: '/toxina/frasco-aberto', title: 'Controle de Frasco Aberto 24h' },
  { path: '/toxina/anamnese', title: 'Anamnese Inteligente' },
  { path: '/toxina/anamnese/ficha', title: 'Ficha de Anamnese' },
  { path: '/toxina/anamnese/oportunidades', title: 'Oportunidades Clínicas' },
  { path: '/toxina/orientacoes', title: 'Orientações Pós-Procedimento' },
  { path: '/toxina/formulas', title: 'Fórmulas & Equivalências' },
  { path: '/toxina/geladeira', title: 'Controle de Geladeira (2°C a 8°C)' },
  { path: '/toxina/intercorrencias', title: 'Manual de Intercorrências' },
  { path: '/toxina/antes-depois', title: 'Guia Antes & Depois' },
  { path: '/toxina/teoria', title: 'Base Teórica & Anatomia' },
  { path: '/toxina/referencias', title: 'Referências Científicas' },
  { path: '/toxina/alertas', title: 'Alertas Clínicos' },
  { path: '/toxina/procedimentos', title: 'Catálogo de Procedimentos' },
];

export const toxinaRoutes = TOXINA_PATHS.map((item) => (
  <Route
    key={item.path}
    path={item.path}
    element={<ToxinaModulePlaceholder title={item.title} />}
  />
));
