import { type FormEvent } from 'react';

export interface NewTicketFormState {
  category: string;
  subject: string;
  description: string;
  priority: 'low' | 'normal' | 'high';
  trustedLinkId: string | null;
}

interface Props {
  form: NewTicketFormState;
  onChange: (next: NewTicketFormState) => void;
  onSubmit: (e: FormEvent) => void;
}

export function NewTicketForm({ form, onChange, onSubmit }: Props) {
  return (
    <form onSubmit={onSubmit} className="glass-card p-5 grid gap-3 sm:grid-cols-2">
      <input
        required
        placeholder="Assunto do chamado"
        value={form.subject}
        onChange={(e) => onChange({ ...form, subject: e.target.value })}
        className="ui-input text-base"
      />
      <select
        value={form.priority}
        onChange={(e) => onChange({ ...form, priority: e.target.value as 'low' | 'normal' | 'high' })}
        className="ui-input text-base"
      >
        <option value="low">Prioridade Baixa</option>
        <option value="normal">Prioridade Normal</option>
        <option value="high">Prioridade Alta</option>
      </select>
      <textarea
        required
        rows={3}
        placeholder="Descreva o problema ou solicitação..."
        value={form.description}
        onChange={(e) => onChange({ ...form, description: e.target.value })}
        className="ui-input text-base sm:col-span-2"
      />
      <div className="sm:col-span-2 flex justify-end">
        <button type="submit" className="btn-primary text-sm">Abrir chamado</button>
      </div>
    </form>
  );
}
