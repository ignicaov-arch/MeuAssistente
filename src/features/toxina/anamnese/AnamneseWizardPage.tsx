import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, FileDown } from 'lucide-react';
import { evaluateAnamneseAlerts } from '../../../domain/anamnese-alerts';
import { apiFetch } from '../../../lib/api-client';
import { generateClinicalPdf } from '../../../lib/pdf-export';
import { ToxinaHeader } from '../components/ToxinaHeader';
import { AnamneseStepConsent } from './AnamneseStepConsent';
import { AnamneseStepsHealth, type AnamneseFormData } from './AnamneseStepsHealth';

const STEP_TITLES: readonly string[] = [
  'Identificação',
  'Queixa principal',
  'Mais incômodos (5 categorias)',
  'Histórico de toxina',
  'Saúde geral (9 perguntas)',
  'Medicamentos em uso',
  'Hábitos de vida',
  'Gestação e amamentação',
  'Expectativas e plano',
  'Uso de imagem',
  'Alertas, LGPD e assinaturas',
];

const INITIAL_DATA: AnamneseFormData = {
  patientName: '',
  birthDate: '',
  phone: '',
  email: '',
  profession: '',
  mainComplaint: '',
  complaints: [],
  interestedAreas: [],
  hadPreviousBotox: false,
  lastBotoxDate: '',
  previousNotes: '',
  hypertensionOrDiabetes: false,
  keloidOrHealingIssue: false,
  medicationsList: '',
  intenseExercise: false,
  sunExposure: false,
  tryingToConceive: false,
  budgetTier: 'Intermediário',
  expectationsNotes: '',
  recordPhotoAuthorized: false,
  imageSocialAuthorized: false,
  alertsAcknowledged: false,
  lgpdAccepted: false,
  patientSignature: '',
  professionalSignature: '',
};

export function AnamneseWizardPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<AnamneseFormData>(INITIAL_DATA);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function updateData(patch: Partial<AnamneseFormData>) {
    setData((prev) => ({ ...prev, ...patch }));
    setError(null);
  }

  function validateStep(current: number): string | null {
    if (current === 1 && data.patientName.trim().length < 3) {
      return 'Informe o nome completo da paciente para prosseguir.';
    }
    if (current === 10 && !data.recordPhotoAuthorized) {
      return 'A autorização de registro fotográfico para prontuário é obrigatória.';
    }
    if (current === 11) {
      const alerts = evaluateAnamneseAlerts(data);
      if (alerts.redAlerts.length + alerts.yellowAlerts.length > 0 && !data.alertsAcknowledged) {
        return 'Marque "Estou ciente do alerta" para confirmar ciência dos alertas clínicos.';
      }
      if (!data.lgpdAccepted) {
        return 'Aceite o Termo de Consentimento LGPD para finalizar a anamnese.';
      }
    }
    return null;
  }

  function handleNext() {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setStep((s) => Math.min(11, s + 1));
  }

  async function handleFinish() {
    const err = validateStep(11);
    if (err) {
      setError(err);
      return;
    }
    setSaving(true);
    setError(null);
    const alerts = evaluateAnamneseAlerts(data);
    try {
      const payloadJson = JSON.stringify(data);
      const alertsJson = JSON.stringify({ redAlerts: alerts.redAlerts, yellowAlerts: alerts.yellowAlerts });
      const opportunitiesJson = JSON.stringify(alerts.opportunities);
      const res = await apiFetch<{ id: string }>('/api/toxina/anamneses', {
        method: 'POST',
        body: JSON.stringify({
          patientName: data.patientName.trim(),
          payloadJson,
          alertsJson,
          opportunitiesJson,
          imageSocialAuthorized: data.imageSocialAuthorized,
        }),
      });
      generateClinicalPdf({
        title: 'Ficha de Anamnese Clínica - Toxina Botulínica',
        patientName: data.patientName.trim(),
        fileName: `anamnese-${data.patientName.trim()}`,
        signatures: ['Assinatura da Paciente', 'Assinatura da Profissional'],
        sections: [
          { heading: 'Identificação & Queixa', lines: [`Paciente: ${data.patientName}`, `WhatsApp: ${data.phone || '-'}`, `Queixa: ${data.mainComplaint || '-'}`] },
          { heading: 'Alertas Clínicos', lines: [...alerts.redAlerts, ...alerts.yellowAlerts, ...(alerts.redAlerts.length + alerts.yellowAlerts.length === 0 ? ['Sem contraindicações registradas'] : [])] },
          { heading: 'Oportunidades Mapeadas', lines: alerts.opportunities },
        ],
      });
      navigate(`/app/toxina/anamnese/oportunidades?anamneseId=${res.id}`, {
        state: { anamnesis: { id: res.id, patient_name: data.patientName.trim(), payload_json: payloadJson, alerts_json: alertsJson, opportunities_json: opportunitiesJson, image_social_authorized: data.imageSocialAuthorized ? 1 : 0, created_at: new Date().toISOString() } },
      });
    } catch (errSave) {
      setError(errSave instanceof Error ? errSave.message : 'Erro ao salvar anamnese.');
    } finally {
      setSaving(false);
    }
  }

  const progressPct = Math.round((step / 11) * 100);

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6">
      <ToxinaHeader title="Ficha de Anamnese (11 Etapas)" subtitle={`Etapa ${step} de 11 - ${STEP_TITLES[step - 1]}`} backTo="/app/toxina/anamnese" />
      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
          <span>{STEP_TITLES[step - 1]}</span>
          <span>{progressPct}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-teal-600 transition-all" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        {step <= 9 ? (
          <AnamneseStepsHealth step={step} data={data} onChange={updateData} />
        ) : (
          <AnamneseStepConsent step={step} data={data} onChange={updateData} />
        )}
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="flex items-center justify-between">
        <button type="button" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1))} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40">
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </button>
        {step < 11 ? (
          <button type="button" onClick={handleNext} className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700">
            Avançar
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button type="button" disabled={saving} onClick={() => void handleFinish()} className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50">
            {saving ? 'Salvando...' : (
              <>
                <Check className="h-4 w-4" />
                <FileDown className="h-4 w-4" />
                Salvar, gerar PDF e ver oportunidades
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
