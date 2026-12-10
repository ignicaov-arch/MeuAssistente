import { jsPDF } from 'jspdf';
import type { DilutionMode, SyringeType, ToxinaBrand } from '../../../domain/toxina-calc';
import { renderAnnotatedMapDataUrl } from './mapa-export';
import { DOSE_PALETTE, type MapPoint } from './mapa-presets';

export interface MapaPdfParams {
  photoUrl: string | null;
  showGuide: boolean;
  points: readonly MapPoint[];
  patientName: string;
  brand: ToxinaBrand;
  batchCode: string;
  expiryLabel: string;
  dilutionMode: DilutionMode;
  syringeType: SyringeType;
  totalUnits: number;
  syringesNeeded: number;
  volumeMl: number;
  syringeMarks: number;
  patientSignature: string | null;
  professionalSignature: string | null;
  professionalName: string;
  professionalCouncil: string;
}

const SYRINGE_LABEL_MAP: Record<SyringeType, string> = {
  '0.3mL': '0,3 mL',
  '0.5mL': '0,5 mL',
  '1mL_1by1': '1 mL (1 em 1)',
  '1mL_2by2': '1 mL (2 em 2)',
};

export async function generateMapaClinicalPdf(params: MapaPdfParams): Promise<void> {
  const doc = new jsPDF();
  const slug = (params.patientName || 'paciente').toLowerCase().replace(/\s+/g, '-');
  const todayBr = new Date().toLocaleDateString('pt-BR');

  doc.setFontSize(16);
  doc.setTextColor(29, 29, 31);
  doc.text('Plano de aplicação - Toxina botulínica', 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(90, 90, 96);
  doc.text(`Paciente: ${params.patientName || 'Não informado'}`, 14, 26);
  doc.text(`Data: ${todayBr}`, 160, 26);
  doc.setDrawColor(225, 225, 230);
  doc.line(14, 30, 196, 30);

  const mapPng = await renderAnnotatedMapDataUrl(params.photoUrl, params.points, params.showGuide);
  if (mapPng) doc.addImage(mapPng, 'PNG', 14, 34, 78, 104);

  doc.setFontSize(11);
  doc.setTextColor(29, 29, 31);
  doc.text('Legenda (unidades)', 104, 40);
  let ly = 48;
  for (const d of DOSE_PALETTE) {
    doc.setFillColor(d.color);
    doc.circle(107, ly - 1.2, 2.2, 'F');
    doc.setFontSize(9.5);
    doc.setTextColor(50, 50, 55);
    doc.text(`${d.units}U - ${d.label}`, 113, ly);
    ly += 7;
  }

  const grouped = DOSE_PALETTE
    .map((d) => ({ ...d, count: params.points.filter((p) => p.units === d.units).length }))
    .filter((i) => i.count > 0);

  let ty = 146;
  doc.setFontSize(10);
  doc.setTextColor(29, 29, 31);
  doc.text('Cor', 14, ty);
  doc.text('N° pontos', 62, ty);
  doc.text('Unidades', 100, ty);
  doc.text('Subtotais', 140, ty);
  doc.line(14, ty + 2, 196, ty + 2);
  ty += 8;

  for (const g of grouped) {
    doc.setFontSize(9.5);
    doc.text(`${g.units}U ${g.label}`, 14, ty);
    doc.text(`${g.count} ponto(s)`, 62, ty);
    doc.text(`${g.units}U/pt`, 100, ty);
    doc.text(`${g.count * g.units}U`, 140, ty);
    ty += 6.5;
  }

  ty += 2;
  doc.setFontSize(10.5);
  doc.text(
    `Total: ${params.totalUnits}U padrão · ${params.points.length} pontos · ${params.syringesNeeded} seringa(s) · ${params.volumeMl} mL`,
    14,
    ty,
  );

  ty += 10;
  doc.setFontSize(10);
  doc.text(
    `Aplicação: Seringa ${SYRINGE_LABEL_MAP[params.syringeType]} · Diluição ${params.dilutionMode} · Aspirar ${params.volumeMl} mL (${params.syringeMarks} risquinhos)`,
    14,
    ty,
  );
  ty += 6.5;
  doc.setTextColor(90, 90, 96);
  doc.text(
    `Produto: ${params.brand} · Lote: ${params.batchCode || '-'} · Validade: ${params.expiryLabel || '-'}`,
    14,
    ty,
  );

  if (params.professionalName || params.professionalCouncil) {
    ty += 7;
    doc.text(
      `Profissional: ${params.professionalName || '-'} ${params.professionalCouncil ? `(${params.professionalCouncil})` : ''}`,
      14,
      ty,
    );
  }

  const sigY = Math.max(ty + 14, 240);
  doc.setTextColor(29, 29, 31);
  doc.setFontSize(9.5);
  if (params.patientSignature) doc.addImage(params.patientSignature, 'PNG', 14, sigY - 22, 58, 20);
  else doc.line(14, sigY, 84, sigY);
  doc.text('Assinatura do paciente', 14, sigY + 5);

  if (params.professionalSignature) doc.addImage(params.professionalSignature, 'PNG', 114, sigY - 22, 58, 20);
  else doc.line(114, sigY, 186, sigY);
  doc.text('Assinatura do profissional', 114, sigY + 5);

  doc.save(`plano-aplicacao-${slug}.pdf`);
}
