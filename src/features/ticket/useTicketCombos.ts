import { useCallback, useEffect, useState } from 'react';
import type { TicketComboResult } from '../../domain/ticket-combos';
import { ApiError, apiFetch } from '../../lib/api-client';
import type { SavedTicketCombo } from './TicketHistoryList';

export function useTicketCombos() {
  const [history, setHistory] = useState<SavedTicketCombo[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [refining, setRefining] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const data = await apiFetch<{ combos: SavedTicketCombo[] }>('/api/ticket-combos');
      setHistory(data.combos ?? []);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao carregar histórico.');
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  async function refinePitch(params: {
    procedure: string;
    profile: string;
    objective: string;
    draftText: string;
  }): Promise<string | null> {
    setError(null);
    setFeedback(null);
    setRefining(true);
    try {
      const res = await apiFetch<{ refinedText: string; source: string }>('/api/ai/refine', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      setFeedback(
        res.source === 'workers-ai'
          ? 'Script refinado com inteligência artificial.'
          : 'Script refinado com modelo padrão.',
      );
      return res.refinedText;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao refinar com IA.');
      return null;
    } finally {
      setRefining(false);
    }
  }

  async function saveCombo(params: {
    mainProcedure: string;
    patientProfile: string;
    goal: string;
    combo: TicketComboResult;
    refinedPitch: string | null;
  }) {
    setError(null);
    setFeedback(null);
    setSaving(true);
    try {
      const payload = { ...params.combo, refinedPitch: params.refinedPitch };
      await apiFetch('/api/ticket-combos', {
        method: 'POST',
        body: JSON.stringify({
          mainProcedure: params.mainProcedure,
          patientProfile: params.patientProfile,
          goal: params.goal,
          resultJson: JSON.stringify(payload),
        }),
      });
      setFeedback('Combinação salva no seu histórico.');
      await loadHistory();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao salvar combinação.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteCombo(id: string) {
    setError(null);
    setDeletingId(id);
    try {
      await apiFetch(`/api/ticket-combos/${encodeURIComponent(id)}`, { method: 'DELETE' });
      setHistory((prev) => prev.filter((item) => item.id !== id));
      setFeedback('Combinação removida.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao excluir combinação.');
    } finally {
      setDeletingId(null);
    }
  }

  return {
    history,
    loadingHistory,
    refining,
    saving,
    deletingId,
    error,
    feedback,
    setFeedback,
    refinePitch,
    saveCombo,
    deleteCombo,
  };
}
