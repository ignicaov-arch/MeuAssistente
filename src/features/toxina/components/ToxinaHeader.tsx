import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

interface ToxinaHeaderProps {
  title: string;
  subtitle?: string;
  backTo?: string;
  backLabel?: string;
  actions?: ReactNode;
}

export function ToxinaHeader({
  title,
  subtitle,
  backTo = '/app/toxina',
  backLabel = 'Voltar para Toxina',
  actions,
}: ToxinaHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-3 border-b border-neutral-200/70 pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-900 hover:text-neutral-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>
        <h1 className="font-serif text-2xl font-semibold text-stone-900 sm:text-3xl">{title}</h1>
        {subtitle ? <p className="text-sm text-stone-600">{subtitle}</p> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
        {actions}
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>Apoio clínico - decisão sob responsabilidade profissional</span>
        </div>
      </div>
    </header>
  );
}
