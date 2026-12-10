import { jsPDF } from 'jspdf';

export interface ClinicalPdfSection {
  heading: string;
  lines: string[];
}

export interface ClinicalPdfOptions {
  title: string;
  subtitle?: string;
  clinicName?: string | null;
  councilLabel?: string | null;
  patientName?: string | null;
  sections: ClinicalPdfSection[];
  signatures?: string[];
  fileName?: string;
}

function sanitizeFileName(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'documento-clinico';
}

export function generateClinicalPdf(options: ClinicalPdfOptions): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const maxWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  doc.setFillColor(243, 228, 232);
  doc.roundedRect(margin, 12, maxWidth, 24, 3, 3, 'F');
  doc.setTextColor(35, 26, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(options.title, margin + 5, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(110, 93, 99);
  const metaParts = [
    options.clinicName || 'MeuAssistente',
    options.councilLabel || '',
    new Date().toLocaleDateString('pt-BR'),
  ].filter(Boolean);
  doc.text(metaParts.join('  |  '), margin + 5, 30);
  y = 44;

  if (options.subtitle) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.setTextColor(110, 93, 99);
    const subLines = doc.splitTextToSize(options.subtitle, maxWidth) as string[];
    doc.text(subLines, margin, y);
    y += subLines.length * 5 + 3;
  }

  if (options.patientName) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(35, 26, 30);
    doc.text(`Paciente: ${options.patientName}`, margin, y);
    y += 7;
  }

  for (const section of options.sections) {
    ensureSpace(14);
    doc.setDrawColor(184, 107, 128);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(184, 107, 128);
    doc.text(section.heading, margin, y);
    y += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(35, 26, 30);
    for (const line of section.lines) {
      const wrapped = doc.splitTextToSize(line, maxWidth) as string[];
      ensureSpace(wrapped.length * 5 + 2);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 5 + 1.5;
    }
    y += 3;
  }

  if (options.signatures && options.signatures.length > 0) {
    ensureSpace(28);
    y += 8;
    const colW = maxWidth / options.signatures.length;
    options.signatures.forEach((label, idx) => {
      const x = margin + idx * colW;
      doc.setDrawColor(110, 93, 99);
      doc.line(x + 4, y + 10, x + colW - 8, y + 10);
      doc.setFontSize(9);
      doc.setTextColor(110, 93, 99);
      doc.text(label, x + 4, y + 15);
    });
  }

  const name = sanitizeFileName(options.fileName || options.title);
  doc.save(`${name}.pdf`);
}

export const exportClinicalPdf = generateClinicalPdf;
