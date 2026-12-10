import { useSearchParams } from 'react-router-dom';
import { Disc3, FileText, Palette } from 'lucide-react';
import { RoletaInterativa } from './RoletaInterativa';
import { ScriptsTab } from './ScriptsTab';
import { StudioCanvasEditor } from './StudioCanvasEditor';

type BibliotecaTab = 'scripts' | 'estudio' | 'roleta';

interface TabConfig {
  id: BibliotecaTab;
  label: string;
  icon: typeof FileText;
}

const TABS: readonly TabConfig[] = [
  { id: 'scripts', label: 'Scripts Prontos', icon: FileText },
  { id: 'estudio', label: 'Estúdio de Materiais', icon: Palette },
  { id: 'roleta', label: 'Roleta Interativa', icon: Disc3 },
];

function resolveInitialTab(tabParam: string | null, catParam: string | null): BibliotecaTab {
  if (tabParam === 'estudio' || tabParam === 'roleta' || tabParam === 'scripts') {
    return tabParam;
  }
  if (catParam) return 'estudio';
  return 'scripts';
}

export function BibliotecaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoriaParam = searchParams.get('categoria');
  const activeTab = resolveInitialTab(searchParams.get('tab'), categoriaParam);

  const handleSelectTab = (tab: BibliotecaTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    if (tab !== 'estudio') next.delete('categoria');
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-[var(--muted)]">
          Acervo Comercial &amp; Produção Interna
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Biblioteca &amp; Estúdio
        </h1>
        <p className="text-sm text-[var(--muted)] max-w-2xl">
          Scripts prontos com personalização ao vivo, estúdio próprio de materiais em PNG/PDF e
          roleta interativa para campanhas da clínica.
        </p>
      </header>

      <nav
        aria-label="Seções da Biblioteca"
        className="flex flex-wrap gap-2 border-b border-[var(--hairline)] pb-4"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[var(--blush)] text-white border-[var(--blush)]'
                  : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--hairline)] hover:bg-[var(--blush-soft)]'
              }`}
            >
              <Icon width={16} height={16} className="shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <section>
        {activeTab === 'scripts' && <ScriptsTab />}
        {activeTab === 'estudio' && <StudioCanvasEditor initialCategory={categoriaParam} />}
        {activeTab === 'roleta' && <RoletaInterativa />}
      </section>
    </div>
  );
}
