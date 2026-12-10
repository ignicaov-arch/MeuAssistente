import { ExternalLink, Library } from 'lucide-react';
import { TOXINA_REFERENCES, type ScientificReference } from '../../../data/toxina-references';
import { ToxinaHeader } from '../components/ToxinaHeader';

interface RefGroup {
  label: string;
  topics: readonly string[];
}

const REFERENCE_GROUPS: readonly RefGroup[] = [
  { label: '1. Farmacologia & Mecanismo de Ação', topics: ['Farmacologia', 'Mecanismo SNARE', 'Imunogenicidade', 'Peptídeos Tópicos'] },
  { label: '2. Marcas & Equivalência Clínica', topics: ['Conversão Dysport', 'IncobotulinumtoxinA', 'PrabotulinumtoxinA', 'LetibotulinumtoxinA'] },
  { label: '3. Anatomia & Técnicas Avançadas', topics: ['Anatomia Facial', 'Terço Inferior', 'Masseter e Bruxismo', 'Sorriso Gengival', 'Hiperidrose', 'Padrões Clínicos Femininos/Masculinos'] },
  { label: '4. Diluição, Difusão & Estabilidade', topics: ['Diluição e Difusão', 'Zinco e Fitase', 'Estabilidade Pós-Diluição'] },
  { label: '5. Segurança & Manejo de Intercorrências', topics: ['Ptose Palpebral', 'Segurança em Injetáveis', 'Consenso Brasileiro'] },
  { label: '6. Regulação ANVISA & Farmacovigilância', topics: ['Regulação ANVISA', 'Farmacovigilância VigiMed', 'Alertas Sanitários 2025/2026', 'Biossegurança'] },
  { label: '7. Prontuário, LGPD & Fotografia', topics: ['Prontuário e Consentimento', 'Avaliação Fotográfica'] },
];

function buildReferenceUrl(ref: ScientificReference): string {
  if (ref.citation.includes('ANVISA')) return 'https://www.gov.br/anvisa/pt-br';
  if (ref.citation.includes('Lei nº 13.709')) return 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm';
  return `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(ref.citation.slice(0, 80))}`;
}

export function ReferenciasPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      <ToxinaHeader
        title="Referências Científicas e Regulatórias"
        subtitle={`${TOXINA_REFERENCES.length} fontes organizadas em ${REFERENCE_GROUPS.length} categorias clínicas e sanitárias.`}
      />
      <div className="space-y-6">
        {REFERENCE_GROUPS.map((group) => {
          const items = TOXINA_REFERENCES.filter((r) => group.topics.includes(r.topic));
          return (
            <div key={group.label} className="rounded-2xl border border-stone-200 bg-white p-5">
              <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-stone-900">
                <Library className="h-4 w-4 text-neutral-900" aria-hidden="true" />
                <span>{group.label}</span>
              </h2>
              <ul className="mt-3 divide-y divide-stone-100">
                {items.map((ref) => (
                  <li key={ref.id} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div className="text-sm text-stone-800">
                      <span className="mr-2 font-semibold text-neutral-900">[{ref.id}]</span>
                      <span className="mr-2 rounded bg-stone-100 px-1.5 py-0.5 text-[11px] font-medium text-stone-600">{ref.topic}</span>
                      <span>{ref.citation}</span>
                    </div>
                    <a
                      href={buildReferenceUrl(ref)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-neutral-900 hover:underline"
                    >
                      <span>Consultar</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
