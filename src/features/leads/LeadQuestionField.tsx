import type { LeadQuestion } from '../../data/lead-form-schema';

type AnswerValue = string | string[];

interface Props {
  question: LeadQuestion;
  value: AnswerValue | undefined;
  lgpdConsent: boolean;
  onSingleChange: (val: string) => void;
  onToggleMulti: (opt: string) => void;
  onLgpdChange: (checked: boolean) => void;
}

export function LeadQuestionField({
  question: q,
  value,
  lgpdConsent,
  onSingleChange,
  onToggleMulti,
  onLgpdChange,
}: Props) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[var(--ink)]">
        {q.label} {q.required && <span className="text-[var(--blush)]">*</span>}
      </label>

      {(q.type === 'text' || q.type === 'email' || q.type === 'tel') && (
        <input
          type={q.type}
          placeholder={q.placeholder}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onSingleChange(e.target.value)}
          className="ui-input text-base"
        />
      )}

      {q.type === 'textarea' && (
        <textarea
          rows={3}
          placeholder={q.placeholder}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onSingleChange(e.target.value)}
          className="ui-input text-base"
        />
      )}

      {q.type === 'select' && (
        <select
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onSingleChange(e.target.value)}
          className="ui-input text-base"
        >
          <option value="">Selecione...</option>
          {q.options?.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      )}

      {q.type === 'radio' && (
        <div className="grid gap-2 sm:grid-cols-2">
          {q.options?.map((opt) => (
            <label key={opt} className="flex items-center gap-2.5 rounded-xl border border-[var(--hairline)] bg-white px-3.5 py-2.5 text-xs text-[var(--ink)] cursor-pointer">
              <input type="radio" name={q.id} checked={value === opt} onChange={() => onSingleChange(opt)} />
              <span>{opt}</span>
            </label>
          ))}
        </div>
      )}

      {q.type === 'checkbox' && q.id === 'q21_lgpd_consent' && (
        <label className="flex items-start gap-2.5 rounded-xl border border-[var(--hairline)] bg-[var(--bg)] p-3.5 text-xs text-[var(--ink)] cursor-pointer">
          <input type="checkbox" checked={lgpdConsent} onChange={(e) => onLgpdChange(e.target.checked)} className="mt-0.5" />
          <span>Sim, concordo com o tratamento dos meus dados conforme a LGPD.</span>
        </label>
      )}

      {q.type === 'checkbox' && q.id !== 'q21_lgpd_consent' && (
        <div className="grid gap-2 sm:grid-cols-2">
          {q.options?.map((opt) => {
            const selected = Array.isArray(value) && value.includes(opt);
            return (
              <label key={opt} className="flex items-center gap-2.5 rounded-xl border border-[var(--hairline)] bg-white px-3.5 py-2.5 text-xs text-[var(--ink)] cursor-pointer">
                <input type="checkbox" checked={selected} onChange={() => onToggleMulti(opt)} />
                <span>{opt}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
