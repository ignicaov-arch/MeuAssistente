import { useMemo, useState } from 'react';
import {
  generateTicketCombo,
  PATIENT_PROFILES,
  TICKET_GOALS,
  TICKET_PROCEDURES,
} from '../../domain/ticket-combos';
import { TicketHistoryList, type SavedTicketCombo } from './TicketHistoryList';
import { TicketResultPanel } from './TicketResultPanel';
import { useTicketCombos } from './useTicketCombos';

export function AumentoTicketPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mainProcedure, setMainProcedure] = useState<string>(TICKET_PROCEDURES[0]);
  const [patientProfile, setPatientProfile] = useState<string>(PATIENT_PROFILES[0]);
  const [goal, setGoal] = useState<string>(TICKET_GOALS[0]);
  const [refinedPitch, setRefinedPitch] = useState<string | null>(null);
  const ticketApi = useTicketCombos();

  const combo = useMemo(
    () => generateTicketCombo(mainProcedure, patientProfile, goal),
    [mainProcedure, patientProfile, goal],
  );

  async function handleRefineWithAi() {
    const refined = await ticketApi.refinePitch({
      procedure: mainProcedure,
      profile: patientProfile,
      objective: goal,
      draftText: combo.pitchScript,
    });
    if (refined) setRefinedPitch(refined);
  }

  function handleSelectSaved(item: SavedTicketCombo) {
    setMainProcedure(item.main_procedure);
    setPatientProfile(item.patient_profile);
    setGoal(item.goal);
    try {
      const parsed = JSON.parse(item.result_json) as { refinedPitch?: string | null };
      setRefinedPitch(parsed.refinedPitch ?? null);
    } catch {
      setRefinedPitch(null);
    }
    setStep(3);
    ticketApi.setFeedback('Combinação carregada no construtor.');
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <p className="text-xs uppercase tracking-widest text-[var(--muted)]">
          Valorização & Cross-Sell Ético
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1 text-[var(--ink)]">
          Construtor de Aumento de Ticket
        </h1>
      </div>

      {ticketApi.error && (
        <div className="rounded-xl border border-neutral-300 bg-neutral-100 px-4 py-2.5 text-xs text-neutral-900">
          {ticketApi.error}
        </div>
      )}
      {ticketApi.feedback && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
          {ticketApi.feedback}
        </div>
      )}

      <section className="glass-card p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {[
            { num: 1 as const, label: '1. Procedimento (19)' },
            { num: 2 as const, label: '2. Perfil (7)' },
            { num: 3 as const, label: '3. Objetivo (13)' },
          ].map((item) => (
            <button
              key={item.num}
              type="button"
              onClick={() => setStep(item.num)}
              className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                step === item.num
                  ? 'bg-[var(--blush)] text-white'
                  : 'bg-[var(--bg)] text-[var(--ink)] hover:bg-[var(--blush-soft)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-3">
            <p className="text-xs text-[var(--muted)]">Escolha o procedimento principal procurado pela paciente:</p>
            <div className="flex flex-wrap gap-2">
              {TICKET_PROCEDURES.map((proc) => (
                <button
                  key={proc}
                  type="button"
                  onClick={() => { setMainProcedure(proc); setRefinedPitch(null); setStep(2); }}
                  className={`rounded-full px-3.5 py-2 text-xs font-medium border cursor-pointer ${
                    mainProcedure === proc
                      ? 'border-[var(--blush)] bg-[var(--blush-soft)] text-[var(--ink)]'
                      : 'border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)]'
                  }`}
                >
                  {proc}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <p className="text-xs text-[var(--muted)]">Selecione o perfil predominante da paciente:</p>
            <div className="flex flex-wrap gap-2">
              {PATIENT_PROFILES.map((prof) => (
                <button
                  key={prof}
                  type="button"
                  onClick={() => { setPatientProfile(prof); setRefinedPitch(null); setStep(3); }}
                  className={`rounded-full px-3.5 py-2 text-xs font-medium border cursor-pointer ${
                    patientProfile === prof
                      ? 'border-[var(--blush)] bg-[var(--blush-soft)] text-[var(--ink)]'
                      : 'border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)]'
                  }`}
                >
                  {prof}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <p className="text-xs text-[var(--muted)]">Defina o objetivo clínico prioritário:</p>
            <div className="flex flex-wrap gap-2">
              {TICKET_GOALS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => { setGoal(g); setRefinedPitch(null); }}
                  className={`rounded-full px-3.5 py-2 text-xs font-medium border cursor-pointer ${
                    goal === g
                      ? 'border-[var(--blush)] bg-[var(--blush-soft)] text-[var(--ink)]'
                      : 'border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <TicketResultPanel
        mainProcedure={mainProcedure}
        patientProfile={patientProfile}
        goal={goal}
        combo={combo}
        refinedPitch={refinedPitch}
        refining={ticketApi.refining}
        saving={ticketApi.saving}
        onRefineWithAi={handleRefineWithAi}
        onSaveCombo={() => ticketApi.saveCombo({ mainProcedure, patientProfile, goal, combo, refinedPitch })}
      />

      <TicketHistoryList
        items={ticketApi.history}
        loading={ticketApi.loadingHistory}
        deletingId={ticketApi.deletingId}
        onSelect={handleSelectSaved}
        onDelete={ticketApi.deleteCombo}
      />
    </div>
  );
}
