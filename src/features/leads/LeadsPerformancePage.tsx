import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Download, Plus } from 'lucide-react';
import { apiFetch } from '../../lib/api-client';
import { buildSafeCsv } from '../../domain/csv-safe';
import { LEAD_FORM_QUESTIONS } from '../../data/lead-form-schema';
import { LeadsCharts } from './LeadsCharts';
import { LeadsTable, type FunnelStage, type LeadRow } from './LeadsTable';

interface LeadFormRow {
  id: string;
  slug: string;
  title: string;
  active: number;
}

export function LeadsPerformancePage() {
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [forms, setForms] = useState<LeadFormRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [leadsRes, formsRes] = await Promise.all([
        apiFetch<{ leads: LeadRow[] }>('/api/leads'),
        apiFetch<{ forms: LeadFormRow[] }>('/api/lead-forms'),
      ]);
      setLeads(leadsRes.leads);
      setForms(formsRes.forms);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar painel de leads.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleStageChange(id: string, funnelStage: FunnelStage) {
    try {
      await apiFetch(`/api/leads/${id}`, { method: 'PATCH', body: JSON.stringify({ funnelStage }) });
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, funnel_stage: funnelStage } : l)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao atualizar etapa.');
    }
  }

  async function handleCreateDefaultForm() {
    try {
      await apiFetch('/api/lead-forms', {
        method: 'POST',
        body: JSON.stringify({
          slug: 'diagnostico',
          title: 'Diagnóstico Clínico & Gestão Estética',
          description: 'Formulário público de captação com 21 perguntas.',
          schemaJson: JSON.stringify(LEAD_FORM_QUESTIONS),
          active: true,
        }),
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar o formulário.');
    }
  }

  const activeSlug = forms[0]?.slug || 'diagnostico';
  const publicUrl = `${window.location.origin}/f/${activeSlug}`;

  async function handleCopyLink() {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const handleExportCsv = () => {
    const headers = ['Nome', 'WhatsApp', 'UF', 'Formação', 'Maior Dificuldade', 'Oferta Desejada', 'Etapa', 'Data'];
    const rows = leads.map((l) => [
      l.lead_name, l.whatsapp, l.state_uf, l.profession,
      l.main_difficulty, l.desired_offer, l.funnel_stage, l.created_at.slice(0, 10),
    ]);
    const csv = buildSafeCsv(headers, rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const total = leads.length;
  const countStage = (s: FunnelStage) => leads.filter((l) => l.funnel_stage === s).length;
  const convertidos = countStage('convertido');
  const conversionPct = total > 0 ? ((convertidos / total) * 100).toFixed(1) : '0.0';

  const kpis = [
    { label: 'Total Leads', value: total },
    { label: 'Novos', value: countStage('novo') },
    { label: 'Contatados', value: countStage('contato') },
    { label: 'Agendados', value: countStage('agendado') },
    { label: 'Convertidos', value: convertidos },
    { label: 'Conversão %', value: `${conversionPct}%` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Captação & Funil</p>
          <h1 className="font-display text-3xl font-semibold text-[var(--ink)]">Painel de Performance de Leads</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {forms.length === 0 && (
            <button type="button" onClick={() => void handleCreateDefaultForm()} className="btn-primary text-xs">
              <Plus width={15} height={15} /> Ativar /f/diagnostico
            </button>
          )}
          <button type="button" onClick={() => void handleCopyLink()} className="rounded-full border border-[var(--hairline)] bg-white px-4 py-2 text-xs font-medium text-[var(--ink)] inline-flex items-center gap-1.5">
            {copied ? <Check width={14} height={14} className="text-emerald-600" /> : <Copy width={14} height={14} />}
            {copied ? 'Link copiado' : `Copiar /f/${activeSlug}`}
          </button>
          <button type="button" onClick={handleExportCsv} className="btn-primary text-xs min-h-[36px]">
            <Download width={14} height={14} /> Exportar CSV
          </button>
        </div>
      </div>

      {error && <div className="rounded-xl border border-neutral-200 bg-neutral-100 px-4 py-3 text-sm text-neutral-900">{error}</div>}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((k) => (
          <div key={k.label} className="glass-card p-4">
            <p className="text-[11px] uppercase tracking-wider text-[var(--muted)]">{k.label}</p>
            <p className="mt-1 font-display text-2xl font-semibold text-[var(--ink)]">{k.value}</p>
          </div>
        ))}
      </div>

      <LeadsCharts leads={leads} />
      <LeadsTable leads={leads} loading={loading} publicUrl={publicUrl} onStageChange={(id, s) => void handleStageChange(id, s)} />
    </div>
  );
}
