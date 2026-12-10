import { useState } from 'react';
import { AlertTriangle, Camera, CheckCircle2, PenTool, ShieldAlert } from 'lucide-react';
import { evaluateAnamneseAlerts } from '../../../domain/anamnese-alerts';
import { POST_CARE_INSTRUCTIONS } from '../../../data/toxina-catalog';
import { SignatureModal } from '../components/SignatureModal';
import type { AnamneseFormData } from './AnamneseStepsHealth';

const LGPD_TERM_TEXT = `TERMO DE CONSENTIMENTO LIVRE E ESCLARECIDO E PRIVACIDADE (LGPD - LEI 13.709/2018):
Declaro que recebi orientações claras sobre o procedimento com toxina botulínica tipo A, seus benefícios, limitações, durabilidade média (3 a 6 meses), possíveis efeitos transitórios (edema, equimose, cefaleia leve, assimetria temporária) e necessidade de reavaliação em 15 dias. Autorizo o tratamento dos meus dados pessoais e dados sensíveis de saúde exclusivamente para fins de prontuário clínico, rastreabilidade sanitária e acompanhamento assistencial, ciente dos meus direitos de acesso, correção e revogação previstos no art. 18 da LGPD.`;

interface Props {
  step: number;
  data: AnamneseFormData;
  onChange: (patch: Partial<AnamneseFormData>) => void;
}

export function AnamneseStepConsent({ step, data, onChange }: Props) {
  const [signingRole, setSigningRole] = useState<'patient' | 'professional' | null>(null);
  const alerts = evaluateAnamneseAlerts(data);
  const totalAlerts = alerts.redAlerts.length + alerts.yellowAlerts.length;

  if (step === 10) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-teal-900">
            <Camera className="h-4 w-4" />
            Registro Fotográfico Clínico
          </div>
          <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-800">
            <input
              type="checkbox"
              checked={data.recordPhotoAuthorized}
              onChange={(e) => onChange({ recordPhotoAuthorized: e.target.checked })}
              className="mt-1 h-4 w-4 accent-teal-600"
            />
            <span>
              <strong>Autorização obrigatória para prontuário:</strong> autorizo a captura de fotografias
              padronizadas (repouso e contração) para registro médico/odontológico/biomédico e
              comparação evolutiva.
            </span>
          </label>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">Divulgação em redes sociais (opcional)</p>
            <p className="text-xs text-slate-500">
              Opt-in independente para fins educativos e científicos, sem identificação nominal.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={data.imageSocialAuthorized}
            onClick={() => onChange({ imageSocialAuthorized: !data.imageSocialAuthorized })}
            className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
              data.imageSocialAuthorized ? 'bg-teal-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
                data.imageSocialAuthorized ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h4 className="text-sm font-bold text-slate-900">Resumo dos 13 Alertas Clínicos</h4>
        {totalAlerts === 0 ? (
          <p className="flex items-center gap-2 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Nenhuma contraindicação ou alerta identificado na triagem.
          </p>
        ) : (
          <div className="space-y-2">
            {alerts.redAlerts.map((msg) => (
              <div key={msg} className="flex items-start gap-2 rounded-lg bg-red-50 p-2.5 text-xs text-red-800">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{msg}</span>
              </div>
            ))}
            {alerts.yellowAlerts.map((msg) => (
              <div key={msg} className="flex items-start gap-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>{msg}</span>
              </div>
            ))}
            <label className="mt-2 flex cursor-pointer items-center gap-2.5 rounded-lg border border-amber-300 bg-white p-2.5 text-xs font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={data.alertsAcknowledged}
                onChange={(e) => onChange({ alertsAcknowledged: e.target.checked })}
                className="h-4 w-4 accent-amber-600"
              />
              Estou ciente do alerta
            </label>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-bold text-slate-900">Termo de Consentimento LGPD</h4>
        <div className="max-h-36 overflow-y-auto whitespace-pre-line rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
          {LGPD_TERM_TEXT}
        </div>
        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-800">
          <input
            type="checkbox"
            checked={data.lgpdAccepted}
            onChange={(e) => onChange({ lgpdAccepted: e.target.checked })}
            className="h-4 w-4 accent-teal-600"
          />
          Li e concordo com o Termo de Consentimento e tratamento de dados (LGPD).
        </label>
      </div>

      <details className="rounded-lg border border-slate-200 bg-white p-3">
        <summary className="cursor-pointer text-xs font-semibold text-slate-800">
          Cuidados pós-procedimento ({POST_CARE_INSTRUCTIONS.length} orientações)
        </summary>
        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-600">
          {POST_CARE_INSTRUCTIONS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>

      <div className="grid gap-3 sm:grid-cols-2">
        {([
          { role: 'patient', label: 'Assinatura da Paciente', value: data.patientSignature },
          { role: 'professional', label: 'Assinatura da Profissional', value: data.professionalSignature },
        ] as const).map((sig) => (
          <div key={sig.role} className="rounded-xl border border-slate-200 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">{sig.label}</span>
              <button
                type="button"
                onClick={() => setSigningRole(sig.role)}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                <PenTool className="h-3.5 w-3.5" />
                {sig.value ? 'Refazer' : 'Assinar'}
              </button>
            </div>
            {sig.value ? (
              <img src={sig.value} alt={sig.label} className="h-16 w-full rounded border border-slate-100 object-contain" />
            ) : (
              <p className="py-5 text-center text-xs text-slate-400">Sem assinatura</p>
            )}
          </div>
        ))}
      </div>

      <SignatureModal
        open={signingRole !== null}
        title={signingRole === 'patient' ? 'Assinatura da Paciente' : 'Assinatura da Profissional'}
        onClose={() => setSigningRole(null)}
        onConfirm={(dataUrl) => {
          onChange(signingRole === 'patient' ? { patientSignature: dataUrl } : { professionalSignature: dataUrl });
          setSigningRole(null);
        }}
      />
    </div>
  );
}
