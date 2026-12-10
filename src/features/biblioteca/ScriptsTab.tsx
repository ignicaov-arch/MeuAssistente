import { useMemo, useState } from 'react';
import { Check, Copy, MessageCircle, Search, SlidersHorizontal } from 'lucide-react';
import { CAMPAIGN_SCRIPTS } from '../../data/scripts-campaigns';
import { SALES_SCRIPTS } from '../../data/scripts-sales';
import type { CommercialScript } from '../../data/scripts-types';

type ScriptCategoryFilter = 'Todos' | CommercialScript['category'];

const CATEGORIES: readonly ScriptCategoryFilter[] = [
  'Todos',
  'Agenda',
  'Aniversariantes',
  'Atendimento & Pix',
  'Confirmação 3 Etapas',
  'Recontatos',
  'Campanhas',
  'Grupo VIP',
];

interface PlaceholdersState {
  nome: string;
  procedimento: string;
  valor: string;
  data: string;
  hora: string;
}

const PLACEHOLDER_FIELDS: ReadonlyArray<{
  key: keyof PlaceholdersState;
  placeholder: string;
  label: string;
}> = [
  { key: 'nome', placeholder: '[NOME] Ex: Mariana', label: 'Nome da paciente' },
  { key: 'procedimento', placeholder: '[PROCEDIMENTO] Ex: Toxina', label: 'Procedimento' },
  { key: 'valor', placeholder: '[VALOR] Ex: R$ 1.290', label: 'Valor' },
  { key: 'data', placeholder: '[DATA] Ex: 15/05', label: 'Data' },
  { key: 'hora', placeholder: '[HORA] Ex: 14:30', label: 'Hora' },
];

function applyPlaceholders(template: string, values: PlaceholdersState): string {
  return template
    .replace(/\[NOME\]/g, values.nome.trim() || '[NOME]')
    .replace(/\[PROCEDIMENTO\]/g, values.procedimento.trim() || '[PROCEDIMENTO]')
    .replace(/\[VALOR\]/g, values.valor.trim() || '[VALOR]')
    .replace(/\[DATA\]/g, values.data.trim() || '[DATA]')
    .replace(/\[HORA\]/g, values.hora.trim() || '[HORA]');
}

export function ScriptsTab() {
  const allScripts = useMemo(() => [...SALES_SCRIPTS, ...CAMPAIGN_SCRIPTS], []);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ScriptCategoryFilter>('Todos');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [vars, setVars] = useState<PlaceholdersState>({
    nome: '',
    procedimento: '',
    valor: '',
    data: '',
    hora: '',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allScripts.filter((script) => {
      if (category !== 'Todos' && script.category !== category) return false;
      if (!q) return true;
      return (
        script.title.toLowerCase().includes(q) ||
        script.context.toLowerCase().includes(q) ||
        script.template.toLowerCase().includes(q)
      );
    });
  }, [allScripts, category, search]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[var(--muted)]">
          <SlidersHorizontal width={14} height={14} className="shrink-0" />
          <span>Personalização ao vivo dos placeholders</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PLACEHOLDER_FIELDS.map((field) => (
            <input
              key={field.key}
              type="text"
              placeholder={field.placeholder}
              value={vars[field.key]}
              onChange={(e) => setVars((v) => ({ ...v, [field.key]: e.target.value }))}
              className="ui-input text-base"
              aria-label={field.label}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            width={16}
            height={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar script por título, contexto ou texto..."
            className="ui-input pl-10 text-base"
            aria-label="Buscar scripts"
          />
        </div>
        <p className="text-xs text-[var(--muted)]">
          Exibindo {filtered.length} de {allScripts.length} scripts
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              category === cat
                ? 'bg-[var(--blush)] text-white border-[var(--blush)]'
                : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--hairline)] hover:bg-[var(--blush-soft)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((script) => {
          const text = applyPlaceholders(script.template, vars);
          const isCopied = copiedId === script.id;
          const waHref = `https://wa.me/?text=${encodeURIComponent(text)}`;
          return (
            <article key={script.id} className="glass-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-[var(--ink)] leading-tight">
                    {script.title}
                  </h3>
                  <span className="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[var(--blush-soft)] text-[var(--blush)]">
                    {script.category}
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)]">{script.context}</p>
                <p className="text-sm text-[var(--ink)] bg-[var(--bg)] border border-[var(--hairline)] rounded-xl p-3 leading-relaxed">
                  {text}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleCopy(script.id, text)}
                  className="btn-secondary text-xs min-h-[38px] px-4"
                >
                  {isCopied ? <Check width={14} height={14} /> : <Copy width={14} height={14} />}
                  {isCopied ? 'Copiado' : 'Copiar texto'}
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary text-xs min-h-[38px] px-4"
                >
                  <MessageCircle width={14} height={14} />
                  Abrir no WhatsApp
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
