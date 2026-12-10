import { useState, type FormEvent } from 'react';
import { AppleSelect } from '../../components/AppleSelect';
import { apiFetch, ApiError } from '../../lib/api-client';

export function parseBrlToCents(raw: string): number {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return 0;
  const normalized = cleaned.includes(',') ? cleaned.replace(/\./g, '').replace(',', '.') : cleaned;
  const num = Number(normalized);
  return Number.isFinite(num) && num > 0 ? Math.round(num * 100) : 0;
}

interface Props {
  onSuccess: () => Promise<void>;
  onCancel: () => void;
  onError: (msg: string | null) => void;
}

export function CashFlowEntryForm({ onSuccess, onCancel, onError }: Props) {
  const [entryType, setEntryType] = useState<'income' | 'expense'>('income');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Procedimentos');
  const [paymentMethod, setPaymentMethod] = useState('Pix');
  const [amountInput, setAmountInput] = useState('');
  const [entryDate, setEntryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const amountCents = parseBrlToCents(amountInput);
    if (amountCents < 1) {
      onError('Informe um valor válido maior que zero.');
      return;
    }
    setSubmitting(true);
    onError(null);
    try {
      await apiFetch('/api/cash-flow/entries', {
        method: 'POST',
        body: JSON.stringify({
          entryType,
          description: description.trim(),
          category: category.trim(),
          paymentMethod: paymentMethod.trim() || 'Pix',
          amountCents,
          entryDate,
        }),
      });
      setDescription('');
      setAmountInput('');
      await onSuccess();
    } catch (err) {
      onError(err instanceof ApiError ? err.message : 'Erro ao registrar lançamento.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card p-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <AppleSelect
        value={entryType}
        onChange={(v) => setEntryType(v as 'income' | 'expense')}
        ariaLabel="Tipo de lançamento"
        options={[
          { value: 'income', label: 'Entrada' },
          { value: 'expense', label: 'Saída' },
        ]}
      />
      <input required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrição" className="ui-input sm:col-span-2" />
      <input required value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Categoria" className="ui-input" />
      <input value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} placeholder="Forma de pagamento" className="ui-input" />
      <input required inputMode="decimal" value={amountInput} onChange={(e) => setAmountInput(e.target.value)} placeholder="Valor R$" className="ui-input" />
      <input required type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} className="ui-input" aria-label="Data do lançamento" />
      <div className="flex items-center gap-2 sm:col-span-2 justify-end">
        <button type="button" onClick={onCancel} className="rounded-full px-4 py-2 text-sm text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer">Cancelar</button>
        <button type="submit" disabled={submitting} className="btn-primary text-sm">{submitting ? 'Salvando...' : 'Adicionar'}</button>
      </div>
    </form>
  );
}
