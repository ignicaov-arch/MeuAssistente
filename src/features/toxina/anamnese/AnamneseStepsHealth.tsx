import { AppleSelect } from '../../../components/AppleSelect';
import type { AnamneseAnswers } from '../../../domain/anamnese-alerts';

export interface AnamneseFormData extends AnamneseAnswers {
  patientName: string;
  birthDate: string;
  phone: string;
  email: string;
  profession: string;
  mainComplaint: string;
  hadPreviousBotox: boolean;
  lastBotoxDate: string;
  previousNotes: string;
  hypertensionOrDiabetes: boolean;
  keloidOrHealingIssue: boolean;
  medicationsList: string;
  intenseExercise: boolean;
  sunExposure: boolean;
  tryingToConceive: boolean;
  expectationsNotes: string;
  recordPhotoAuthorized: boolean;
  imageSocialAuthorized: boolean;
  alertsAcknowledged: boolean;
  lgpdAccepted: boolean;
  patientSignature: string;
  professionalSignature: string;
}

const CATEGORIES: ReadonlyArray<{ title: string; items: readonly string[] }> = [
  { title: 'Terço Superior', items: ['Rugas na glabela', 'Linhas na testa', 'Pés de galinha'] },
  { title: 'Contorno & Volume', items: ['Lábios finos', 'Olheiras profundas', 'Mandíbula ou mento', 'Maçã do rosto'] },
  { title: 'Flacidez & Sustentação', items: ['Flacidez facial', 'Sulco nasogeniano (bigode chinês)', 'Pescoço e contorno'] },
  { title: 'Qualidade de Pele', items: ['Manchas ou melasma', 'Poros e textura', 'Acne ou cicatrizes', 'Falta de viço e glow'] },
  { title: 'Capilar & Corporal', items: ['Queda capilar', 'Gordura na papada', 'Hiperidrose axilar'] },
];

type BoolKey = keyof { [K in keyof AnamneseFormData as AnamneseFormData[K] extends boolean | undefined ? K : never]: true };

const HEALTH_QS: ReadonlyArray<{ key: BoolKey; label: string }> = [
  { key: 'neuromuscularDisease', label: 'Doença neuromuscular (Miastenia Gravis, ELA, Eaton-Lambert)?' },
  { key: 'allergyToComponents', label: 'Alergia à toxina botulínica, albumina humana ou lactose?' },
  { key: 'activeLocalInfection', label: 'Infecção ativa, herpes em atividade ou lesão na área?' },
  { key: 'uncontrolledCoagulopathy', label: 'Coagulopatia não controlada ou plaquetopenia?' },
  { key: 'autoimmuneDiseaseControlled', label: 'Doença autoimune (lúpus, artrite reumatoide, tireoidite)?' },
  { key: 'recentVaccineUnder15Days', label: 'Recebeu alguma vacina nos últimos 15 dias?' },
  { key: 'recentFacialProcedure', label: 'Peeling, laser ou preenchimento há menos de 15 dias?' },
  { key: 'hypertensionOrDiabetes', label: 'Hipertensão ou diabetes sem controle medicamentoso?' },
  { key: 'keloidOrHealingIssue', label: 'Histórico de queloide ou alteração de cicatrização?' },
];

const BOOL_STEPS: Record<number, ReadonlyArray<{ key: BoolKey; label: string }>> = {
  4: [
    { key: 'hadPreviousBotox', label: 'Já realizou aplicação de toxina botulínica anteriormente?' },
    { key: 'previousBotoxComplication', label: 'Teve intercorrência prévia (ptose, assimetria ou resistência)?' },
  ],
  5: HEALTH_QS,
  6: [
    { key: 'aminoglycosidesUse', label: 'Usa antibióticos aminoglicosídeos ou relaxantes musculares?' },
    { key: 'anticoagulantsOrAntiplatelets', label: 'Usa anticoagulantes, AAS, Ginkgo biloba ou anti-inflamatórios?' },
  ],
  7: [
    { key: 'chronicSmokingOrAlcohol', label: 'Tabagismo intenso ou consumo frequente de bebidas alcoólicas?' },
    { key: 'intenseExercise', label: 'Pratica atividade física de alta intensidade diariamente?' },
    { key: 'sunExposure', label: 'Exposição solar frequente sem fotoproteção?' },
  ],
  8: [
    { key: 'pregnantOrLactating', label: 'Está gestante ou em período de amamentação (lactante)?' },
    { key: 'tryingToConceive', label: 'Está tentando engravidar no momento?' },
  ],
};

function YesNo({ label, value, onToggle }: { label: string; value?: boolean; onToggle: (v: boolean) => void }) {
  return (
    <div className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center">
      <span className="text-sm text-slate-800">{label}</span>
      <div className="flex shrink-0 gap-2">
        {([true, false] as const).map((opt) => (
          <button
            key={String(opt)}
            type="button"
            onClick={() => onToggle(opt)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold ${value === opt ? (opt ? 'bg-amber-600 text-white' : 'bg-teal-600 text-white') : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
          >
            {opt ? 'Sim' : 'Não'}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AnamneseStepsHealth({ step, data, onChange }: { step: number; data: AnamneseFormData; onChange: (p: Partial<AnamneseFormData>) => void }) {
  const toggleComplaint = (item: string) => {
    const cur = data.complaints ?? [];
    const next = cur.includes(item) ? cur.filter((c) => c !== item) : [...cur, item];
    onChange({ complaints: next, interestedAreas: next });
  };

  if (step === 1) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">Nome completo *</label>
          <input type="text" value={data.patientName} onChange={(e) => onChange({ patientName: e.target.value })} placeholder="Nome completo da paciente" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base" />
        </div>
        <div><label className="mb-1 block text-xs font-semibold text-slate-700">Data de nascimento</label><input type="date" value={data.birthDate} onChange={(e) => onChange({ birthDate: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base" /></div>
        <div><label className="mb-1 block text-xs font-semibold text-slate-700">WhatsApp</label><input type="tel" value={data.phone} onChange={(e) => onChange({ phone: e.target.value })} placeholder="(00) 00000-0000" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base" /></div>
        <div><label className="mb-1 block text-xs font-semibold text-slate-700">E-mail</label><input type="email" value={data.email} onChange={(e) => onChange({ email: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base" /></div>
        <div><label className="mb-1 block text-xs font-semibold text-slate-700">Profissão</label><input type="text" value={data.profession} onChange={(e) => onChange({ profession: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base" /></div>
      </div>
    );
  }
  if (step === 2) {
    return (
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-slate-800">Qual é a principal queixa ou motivo da consulta?</label>
        <textarea rows={4} value={data.mainComplaint} onChange={(e) => onChange({ mainComplaint: e.target.value })} placeholder="Descreva o que mais incomoda ao se olhar no espelho..." className="w-full rounded-lg border border-slate-300 p-3 text-base" />
      </div>
    );
  }
  if (step === 3) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-slate-600">Selecione os incômodos em cada categoria para gerar oportunidades personalizadas:</p>
        {CATEGORIES.map((cat) => (
          <div key={cat.title} className="space-y-2 rounded-lg border border-slate-200 p-3">
            <h4 className="text-xs font-bold uppercase tracking-wide text-teal-700">{cat.title}</h4>
            <div className="flex flex-wrap gap-2">
              {cat.items.map((item) => {
                const active = (data.complaints ?? []).includes(item);
                return <button key={item} type="button" onClick={() => toggleComplaint(item)} className={`rounded-full px-3 py-1.5 text-xs font-medium ${active ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{item}</button>;
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (step >= 4 && step <= 8) {
    return (
      <div className="space-y-3">
        {(BOOL_STEPS[step] ?? []).map((q) => (
          <YesNo key={q.key} label={q.label} value={Boolean(data[q.key])} onToggle={(v) => onChange({ [q.key]: v })} />
        ))}
        {step === 4 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <input type="text" value={data.lastBotoxDate} onChange={(e) => onChange({ lastBotoxDate: e.target.value })} placeholder="Última aplicação (ex: há 6 meses)" className="rounded-lg border border-slate-300 px-3 py-2 text-base" />
            <input type="text" value={data.previousNotes} onChange={(e) => onChange({ previousNotes: e.target.value })} placeholder="Observações anteriores" className="rounded-lg border border-slate-300 px-3 py-2 text-base" />
          </div>
        )}
        {step === 6 && <textarea rows={2} value={data.medicationsList} onChange={(e) => onChange({ medicationsList: e.target.value })} placeholder="Outros medicamentos ou suplementos em uso contínuo..." className="w-full rounded-lg border border-slate-300 p-2.5 text-base" />}
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <YesNo label="Espera resultado definitivo/permanente ou paralisia total sem manutenção?" value={data.unrealisticExpectations} onToggle={(v) => onChange({ unrealisticExpectations: v })} />
      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">Perfil de investimento desejado</label>
        <AppleSelect
          value={data.budgetTier ?? 'Intermediário'}
          onChange={(v) => onChange({ budgetTier: v })}
          options={[
            { value: 'Essencial', label: 'Essencial (foco na queixa principal)' },
            { value: 'Intermediário', label: 'Intermediário (protocolo combinado)' },
            { value: 'Completo', label: 'Completo (plano 30 dias full face)' },
          ]}
        />
      </div>
      <textarea rows={3} value={data.expectationsNotes} onChange={(e) => onChange({ expectationsNotes: e.target.value })} placeholder="Alinhamento de expectativas..." className="w-full rounded-lg border border-slate-300 p-2.5 text-base" />
    </div>
  );
}
