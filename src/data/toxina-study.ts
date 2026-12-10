export interface StudyChapter {
  chapter: number;
  title: string;
  summary: string;
  keyPoints: readonly string[];
}

export const TOXINA_STUDY_CHAPTERS: readonly StudyChapter[] = [
  {
    chapter: 1,
    title: 'Mecanismo de Ação Molecular',
    summary:
      'A toxina botulínica tipo A bloqueia a liberação de acetilcolina na junção neuromuscular ao clivar a proteína SNAP-25 do complexo SNARE.',
    keyPoints: [
      'Ligação às terminações nervosas colinérgicas pré-sinápticas.',
      'Internalização por endocitose mediada por receptor.',
      'Clivagem da proteína SNAP-25 impedindo a exocitose das vesículas de acetilcolina.',
      'Reinervação funcional gradual por brotamento axonal em 3 a 6 meses.',
    ],
  },
  {
    chapter: 2,
    title: 'Anatomia Aplicada da Mímica Facial',
    summary:
      'O equilíbrio entre músculos elevadores (frontal) e depressores (glabela, orbicular dos olhos, depressor do ângulo da boca) define a harmonia do resultado.',
    keyPoints: [
      'Complexo glabelar: prócero, corrugadores do supercílio e depressor do supercílio.',
      'Músculo frontal: único elevador do terço superior; exige margem de segurança acima da sobrancelha.',
      'Orbicular dos olhos: porção lateral responsável pelos pés de galinha e apoio da cauda do supercílio.',
      'Terço inferior e platisma: exigem microdoses e plano superficial rigoroso.',
    ],
  },
  {
    chapter: 3,
    title: 'Farmacologia Comparada das 8 Marcas',
    summary:
      'Apesar de compartilharem o sorotipo A (150 kDa), as formulações diferem em proteínas complexantes, excipientes e equivalência de unidades.',
    keyPoints: [
      'OnabotulinumtoxinA (Botox), PrabotulinumtoxinA (Nabota) e LetibotulinumtoxinA (Botulim/Letybo): proporção clínica 1:1.',
      'IncobotulinumtoxinA (Xeomin): neurotoxina pura sem proteínas complexantes.',
      'AbobotulinumtoxinA (Dysport): conversão prática 2,5:1 em relação às unidades padrão.',
    ],
  },
  {
    chapter: 4,
    title: 'Reconstituição, Diluição e Halo de Difusão',
    summary:
      'A concentração escolhida (seca 100U/mL ou molhada 50U/mL) altera o volume aplicado e o raio de dispersão no tecido.',
    keyPoints: [
      'Diluição seca (100U/mL): menor volume por ponto, maior precisão em áreas pequenas.',
      'Diluição molhada (50U/mL): maior volume, útil em áreas amplas como hiperidrose ou fronte extensa.',
      'Preservar o vácuo ou aliviá-lo suavemente sem agitação mecânica evita desnaturação proteica.',
    ],
  },
  {
    chapter: 5,
    title: 'Planejamento Individualizado e Doses Masculinas vs Femininas',
    summary:
      'A força muscular, espessura dérmica e o desenho desejado da sobrancelha determinam doses e vetorização distintos.',
    keyPoints: [
      'Homens apresentam maior massa muscular em glabela e masseter, demandando doses 20% a 40% superiores.',
      'Mulheres geralmente preservam leve arqueamento lateral; homens preferem sobrancelha retilínea.',
      'Avaliação dinâmica em contração máxima e repouso é indispensável antes de marcar os pontos.',
    ],
  },
  {
    chapter: 6,
    title: 'Avaliação Clínica, Anamnese e Contraindicações',
    summary:
      'Triagem rigorosa protege o paciente e o profissional, identificando contraindicações absolutas, interações e expectativas irreais.',
    keyPoints: [
      'Contraindicações absolutas: gestação, lactação, doenças neuromusculares e infecção ativa no local.',
      'Atenção especial ao uso de aminoglicosídeos, anticoagulantes e vacinação recente.',
      'Registro fotográfico padronizado (repouso e contração) com termo LGPD assinado.',
    ],
  },
  {
    chapter: 7,
    title: 'Técnicas Avançadas: Terço Médio, Inferior e Hiperidrose',
    summary:
      'Indicações além do terço superior ampliam os resultados clínicos quando executadas no plano anatômico correto.',
    keyPoints: [
      'Sorriso gengival: músculo levantador do lábio superior e da asa do nariz (2U por lado).',
      'Mento celulítico e DAO: plano profundo no mentual e superficial no DAO para evitar sorriso assimétrico.',
      'Masseter (bruxismo/afinamento): aplicação profunda respeitando a linha de segurança acima da borda mandibular.',
    ],
  },
  {
    chapter: 8,
    title: 'Prevenção e Manejo de Intercorrências',
    summary:
      'Conhecer as zonas de risco e agir com protocolo rápido garante segurança e confiança no acompanhamento pós-procedimento.',
    keyPoints: [
      'Respeitar 1 cm acima da borda orbital lateral e medial para prevenir ptose palpebral.',
      'Reavaliação em 15 dias corrige assimetrias leves com segurança.',
      'Reconhecer sinais sistêmicos raros e acionar suporte hospitalar e VigiMed imediatamente.',
    ],
  },
  {
    chapter: 9,
    title: 'Cadeia Fria, Frasco 24h e Biossegurança Sanitária',
    summary:
      'A conservação térmica entre 2 °C e 8 °C e o controle rigoroso após abertura preservam potência e conformidade com a ANVISA.',
    keyPoints: [
      'Monitorar temperatura mínima, atual e máxima diariamente em geladeira exclusiva.',
      'Seguir recomendações de uso após reconstituição com rastreabilidade de paciente e horário.',
      'Conferir registro sanitário, lote e nota fiscal de distribuidor autorizado.',
    ],
  },
];
