export interface AnamneseAnswers {
  pregnantOrLactating?: boolean;
  neuromuscularDisease?: boolean;
  allergyToComponents?: boolean;
  activeLocalInfection?: boolean;
  aminoglycosidesUse?: boolean;
  uncontrolledCoagulopathy?: boolean;
  anticoagulantsOrAntiplatelets?: boolean;
  recentVaccineUnder15Days?: boolean;
  previousBotoxComplication?: boolean;
  recentFacialProcedure?: boolean;
  chronicSmokingOrAlcohol?: boolean;
  autoimmuneDiseaseControlled?: boolean;
  unrealisticExpectations?: boolean;
  complaints?: readonly string[];
  aestheticGoals?: readonly string[];
  skinConcerns?: readonly string[];
  interestedAreas?: readonly string[];
  budgetTier?: string;
}

export interface AnamneseAlertResult {
  redAlerts: string[];
  yellowAlerts: string[];
  opportunities: string[];
}

export function evaluateAnamneseAlerts(answers: AnamneseAnswers): AnamneseAlertResult {
  const redAlerts: string[] = [];
  const yellowAlerts: string[] = [];

  if (answers.pregnantOrLactating) {
    redAlerts.push('Gestante ou lactante: contraindicação absoluta para toxina botulínica.');
  }
  if (answers.neuromuscularDisease) {
    redAlerts.push(
      'Doença neuromuscular (Miastenia Gravis, Eaton-Lambert, ELA): contraindicação absoluta pelo risco de fraqueza sistêmica.',
    );
  }
  if (answers.allergyToComponents) {
    redAlerts.push(
      'Hipersensibilidade conhecida à toxina botulínica, albumina humana ou lactose/sacarose da formulação.',
    );
  }
  if (answers.activeLocalInfection) {
    redAlerts.push('Infecção ativa, herpes em atividade ou lesão cutânea na área de aplicação.');
  }
  if (answers.aminoglycosidesUse) {
    redAlerts.push(
      'Uso atual de antibióticos aminoglicosídeos ou bloqueadores neuromusculares: potencialização grave de efeito.',
    );
  }
  if (answers.uncontrolledCoagulopathy) {
    redAlerts.push('Coagulopatia não controlada ou plaquetopenia severa: risco elevado de hematoma.');
  }

  if (answers.anticoagulantsOrAntiplatelets) {
    yellowAlerts.push(
      'Uso de anticoagulantes, AAS ou anti-inflamatórios: maior risco de equimoses e hematomas; avaliar compressão local.',
    );
  }
  if (answers.recentVaccineUnder15Days) {
    yellowAlerts.push(
      'Vacinação recente há menos de 15 dias: recomenda-se aguardar janela imunológica para reduzir risco de resposta cruzada.',
    );
  }
  if (answers.previousBotoxComplication) {
    yellowAlerts.push(
      'Histórico de intercorrência prévia (ptose, assimetria ou resistência): revisar mapa de pontos e dose conservadora.',
    );
  }
  if (answers.recentFacialProcedure) {
    yellowAlerts.push(
      'Procedimento facial recente (peeling, laser ou preenchimento < 15 dias): confirmar intervalo seguro entre técnicas.',
    );
  }
  if (answers.chronicSmokingOrAlcohol) {
    yellowAlerts.push(
      'Tabagismo intenso ou etilismo frequente: possível redução na durabilidade e qualidade cicatricial.',
    );
  }
  if (answers.autoimmuneDiseaseControlled) {
    yellowAlerts.push(
      'Doença autoimune controlada: exigir liberação médica por escrito e monitoramento próximo.',
    );
  }
  if (answers.unrealisticExpectations) {
    yellowAlerts.push(
      'Expectativa desalinhada quanto ao resultado ou durabilidade: alinhar termo de consentimento antes da aplicação.',
    );
  }

  const opportunities = extractOpportunities(answers);
  return { redAlerts, yellowAlerts, opportunities };
}

function extractOpportunities(answers: AnamneseAnswers): string[] {
  const opps: string[] = [];
  const textBag = [
    ...(answers.complaints ?? []),
    ...(answers.aestheticGoals ?? []),
    ...(answers.skinConcerns ?? []),
    ...(answers.interestedAreas ?? []),
  ]
    .join(' ')
    .toLowerCase();

  if (/flacidez|contorno|sustenta|bigode|sulco/.test(textBag)) {
    opps.push('Bioestimuladores de Colágeno / Fios de PDO (firmeza e sustentação facial)');
  }
  if (/lábio|labio|olheira|maçã|maca|mento|mandíbula|mandibula|volume/.test(textBag)) {
    opps.push('Preenchimento com Ácido Hialurônico (reposição de volume e contorno)');
  }
  if (/mancha|melasma|poro|textura|viço|vico|glow|acne/.test(textBag)) {
    opps.push('Skinbooster, Microagulhamento ou Peeling Químico (qualidade de pele e luminosidade)');
  }
  if (/papada|gordura|emagrecimento|bochecha/.test(textBag)) {
    opps.push('Esvaziadores de Papada / Tecnologias de Contorno Submentual');
  }
  if (/cabelo|queda|calvície|calvicie|capilar/.test(textBag)) {
    opps.push('Intradermoterapia Capilar / MMP Capilar (estímulo folicular)');
  }

  if (opps.length === 0 && textBag.trim().length > 0) {
    opps.push('Protocolo Personalizado de Manutenção (Skinbooster + Home Care direcionado)');
  }

  return opps;
}
