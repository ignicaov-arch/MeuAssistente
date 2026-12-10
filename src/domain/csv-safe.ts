const CSV_FORMULA_PREFIXES = ['=', '+', '-', '@', '\t', '\r'];

export function formatBrlFromCents(cents: number): string {
  const safeCents = Number.isFinite(cents) ? cents : 0;
  return formatBrl(safeCents / 100);
}

export function formatBrl(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(safeValue);
}

export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const neutralized = CSV_FORMULA_PREFIXES.some((prefix) => raw.startsWith(prefix))
    ? `'${raw}`
    : raw;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function formatDateBr(isoDate: string): string {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.slice(0, 10).split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

export function buildSafeCsv(
  headers: readonly string[],
  rows: readonly (readonly unknown[])[],
): string {
  const headerLine = headers.map((header) => escapeCsvCell(header)).join(';');
  const bodyLines = rows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(';'));
  return '\uFEFF' + [headerLine, ...bodyLines].join('\r\n');
}
