import { useCallback, useEffect, useState } from 'react';
import { apiFetch, ApiError } from '../../lib/api-client';
import type { CardFeeItem, FixedCostItem } from './PricingConfigSection';
import type { SavedProcedureItem } from './PricingResultSection';

interface CardFeeApiRow {
  id: string;
  installments: number;
  fee_bps: number;
}

export interface SaveProcedureInput {
  name: string;
  durationMin: number;
  hoursPerDay: number;
  daysPerMonth: number;
  occupancyPct: number;
  profitMarginPct: number;
  materialsJson: string;
  totalCostCents: number;
  suggestedPriceCents: number;
}

export function usePricingData() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [fixedCosts, setFixedCosts] = useState<FixedCostItem[]>([]);
  const [cardFees, setCardFees] = useState<CardFeeItem[]>([]);
  const [procedures, setProcedures] = useState<SavedProcedureItem[]>([]);

  const loadAll = useCallback(async () => {
    try {
      const [fcRes, cfRes, procRes] = await Promise.all([
        apiFetch<{ fixedCosts: FixedCostItem[] }>('/api/pricing/fixed-costs'),
        apiFetch<{ cardFees: CardFeeApiRow[] }>('/api/pricing/card-fees'),
        apiFetch<{ procedures: SavedProcedureItem[] }>('/api/pricing/procedures'),
      ]);
      setFixedCosts(fcRes.fixedCosts);
      setCardFees(
        cfRes.cardFees
          .filter((f) => f.fee_bps > 0)
          .map((f) => ({ installments: f.installments, feePct: f.fee_bps / 100 }))
          .sort((a, b) => a.installments - b.installments),
      );
      setProcedures(procRes.procedures);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao carregar dados de precificação.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function addFixedCost(name: string, amountCents: number) {
    setError(null);
    try {
      const created = await apiFetch<{ id: string; name: string; amountCents: number }>('/api/pricing/fixed-costs', {
        method: 'POST',
        body: JSON.stringify({ name, amountCents }),
      });
      setFixedCosts((prev) => [{ id: created.id, name: created.name, amount_cents: created.amountCents }, ...prev]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao adicionar custo fixo.');
    }
  }

  const deleteFixedCost = async (id: string) => {
    setError(null);
    try {
      await apiFetch<{ deleted: boolean }>(`/api/pricing/fixed-costs/${id}`, { method: 'DELETE' });
      setFixedCosts((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao excluir custo fixo.');
    }
  };

  const upsertCardFee = async (installments: number, feePct: number) => {
    setError(null);
    const feeBps = Math.round(feePct * 100);
    try {
      await apiFetch<{ ok: boolean }>('/api/pricing/card-fees', {
        method: 'PUT',
        body: JSON.stringify({ fees: [{ installments, feeBps }] }),
      });
      setCardFees((prev) => {
        const filtered = prev.filter((f) => f.installments !== installments);
        return feeBps > 0 ? [...filtered, { installments, feePct }].sort((a, b) => a.installments - b.installments) : filtered;
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao salvar taxa da maquininha.');
    }
  };

  async function saveProcedure(payload: SaveProcedureInput) {
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const created = await apiFetch<{ id: string }>('/api/pricing/procedures', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setProcedures((prev) => [{
        id: created.id, name: payload.name, duration_min: payload.durationMin,
        hours_per_day: payload.hoursPerDay, days_per_month: payload.daysPerMonth,
        occupancy_pct: payload.occupancyPct, profit_margin_pct: payload.profitMarginPct,
        materials_json: payload.materialsJson, total_cost_cents: payload.totalCostCents,
        suggested_price_cents: payload.suggestedPriceCents,
      }, ...prev]);
      setFeedback('Procedimento salvo na biblioteca.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao salvar procedimento.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteProcedure(id: string) {
    setError(null);
    try {
      await apiFetch<{ deleted: boolean }>(`/api/pricing/procedures/${id}`, { method: 'DELETE' });
      setProcedures((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao excluir procedimento.');
    }
  }

  return {
    loading, saving, error, feedback, setFeedback,
    fixedCosts, cardFees, procedures,
    addFixedCost, deleteFixedCost, upsertCardFee, saveProcedure, deleteProcedure,
  };
}
