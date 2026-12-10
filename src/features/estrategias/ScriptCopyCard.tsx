import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface ScriptCopyCardProps {
  title: string;
  context: string;
  template: string;
  badge?: string;
}

export function ScriptCopyCard({
  title,
  context,
  template,
  badge,
}: ScriptCopyCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(template);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-4 space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-[var(--ink)]">{title}</h3>
            {badge && (
              <span className="rounded-full bg-[var(--blush-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--blush)]">
                {badge}
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--muted)] mt-0.5">{context}</p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="btn-secondary shrink-0 !min-h-[36px] !px-3 text-xs"
          aria-label={`Copiar script ${title}`}
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[var(--sage)]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copiado' : 'Copiar'}</span>
        </button>
      </div>
      <p className="rounded-xl bg-[var(--bg)] p-3 text-xs sm:text-sm leading-relaxed text-[var(--ink)]">
        {template}
      </p>
    </div>
  );
}
