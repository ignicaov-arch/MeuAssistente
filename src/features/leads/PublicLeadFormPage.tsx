import { useEffect, useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { apiFetch } from '../../lib/api-client';
import {
  LEAD_FORM_PAGES,
  LEAD_FORM_QUESTIONS,
  type LeadQuestion,
} from '../../data/lead-form-schema';
import { LeadQuestionField } from './LeadQuestionField';

type AnswerValue = string | string[];

interface PublicFormMeta {
  title: string;
  description: string;
  questions: readonly LeadQuestion[];
}

export function PublicLeadFormPage() {
  const { slug = 'diagnostico' } = useParams<{ slug: string }>();
  const [meta, setMeta] = useState<PublicFormMeta>({
    title: 'Diagnóstico Clínico & Gestão Estética',
    description: 'Responda em 2 minutos para receber um direcionamento personalizado.',
    questions: LEAD_FORM_QUESTIONS,
  });
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [lgpdConsent, setLgpdConsent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadForm() {
      try {
        const res = await apiFetch<{
          form: { title: string; description: string; schemaJson: string };
        }>(`/api/public/forms/${slug}`);
        if (!active) return;
        let parsed: LeadQuestion[] = [];
        try {
          const raw = JSON.parse(res.form.schemaJson) as unknown;
          if (Array.isArray(raw) && raw.length > 0) parsed = raw as LeadQuestion[];
        } catch {
          parsed = [];
        }
        setMeta({
          title: res.form.title || 'Diagnóstico Clínico & Gestão Estética',
          description: res.form.description || 'Responda para receber seu direcionamento.',
          questions: parsed.length > 0 ? parsed : LEAD_FORM_QUESTIONS,
        });
      } catch {
        // Fallback para schema padrão em slug 'diagnostico'
      }
    }
    void loadForm();
    return () => { active = false; };
  }, [slug]);

  const pageQuestions = meta.questions.filter((q) => q.page === step);
  const pageMeta = LEAD_FORM_PAGES.find((p) => p.page === step) ?? LEAD_FORM_PAGES[0];

  function toggleMulti(id: string, option: string) {
    setAnswers((prev) => {
      const current = Array.isArray(prev[id]) ? prev[id] : [];
      const next = current.includes(option) ? current.filter((i) => i !== option) : [...current, option];
      return { ...prev, [id]: next };
    });
  }

  function validateCurrentPage(): boolean {
    for (const q of pageQuestions) {
      if (!q.required) continue;
      if (q.id === 'q21_lgpd_consent') {
        if (!lgpdConsent) {
          setError('É necessário concordar com a Política de Privacidade (LGPD) para enviar.');
          return false;
        }
        continue;
      }
      const val = answers[q.id];
      const empty = Array.isArray(val) ? val.length === 0 : !val || !String(val).trim();
      if (empty) {
        setError(`Preencha o campo obrigatório: ${q.label}`);
        return false;
      }
    }
    setError('');
    return true;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateCurrentPage()) return;
    setSubmitting(true);
    setError('');
    try {
      await apiFetch(`/api/public/forms/${slug}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          leadName: String(answers.q01_name ?? '').trim(),
          whatsapp: String(answers.q02_whatsapp ?? '').trim(),
          stateUf: String(answers.q04_state ?? '').trim(),
          profession: String(answers.q05_profession ?? '').trim(),
          mainDifficulty: String(answers.q12_main_difficulty ?? '').trim(),
          desiredOffer: String(answers.q17_desired_offer ?? '').trim(),
          answers: { ...answers, q21_lgpd_consent: ['Sim, concordo'] },
          lgpdConsent: true,
        }),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível enviar suas respostas.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center p-6">
        <div className="glass-card max-w-lg w-full p-8 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 width={26} height={26} />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[var(--ink)]">Diagnóstico Recebido</h1>
          <p className="text-sm text-[var(--muted)]">
            Obrigada por compartilhar seu momento profissional. Nossa equipe analisará suas respostas e entrará em contato pelo WhatsApp informado.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="glass-card p-6 space-y-3">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--blush)]">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles width={14} height={14} /> {meta.title}
            </span>
            <span>Etapa {step} de 4</span>
          </div>
          <div className="h-2 rounded-full bg-[var(--blush-soft)] overflow-hidden">
            <div className="h-full bg-[var(--blush)] transition-all duration-300" style={{ width: `${(step / 4) * 100}%` }} />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink)]">{pageMeta.title}</h1>
          <p className="text-xs text-[var(--muted)]">{pageMeta.subtitle}</p>
        </div>

        {error && <div className="rounded-xl border border-neutral-200 bg-neutral-100 px-4 py-3 text-sm text-neutral-900">{error}</div>}

        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-5">
          {pageQuestions.map((q) => (
            <LeadQuestionField
              key={q.id}
              question={q}
              value={answers[q.id]}
              lgpdConsent={lgpdConsent}
              onSingleChange={(val) => setAnswers((prev) => ({ ...prev, [q.id]: val }))}
              onToggleMulti={(opt) => toggleMulti(q.id, opt)}
              onLgpdChange={setLgpdConsent}
            />
          ))}

          <div className="flex items-center justify-between pt-4 border-t border-[var(--hairline)]">
            {step > 1 ? (
              <button type="button" onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)} className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)]">
                <ArrowLeft width={15} height={15} /> Voltar
              </button>
            ) : <span />}

            {step < 4 ? (
              <button type="button" onClick={() => { if (validateCurrentPage()) setStep((s) => (s + 1) as 1 | 2 | 3 | 4); }} className="btn-primary text-sm">
                Próxima etapa <ArrowRight width={15} height={15} />
              </button>
            ) : (
              <button type="submit" disabled={submitting} className="btn-primary text-sm">
                {submitting ? 'Enviando...' : 'Finalizar diagnóstico'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
