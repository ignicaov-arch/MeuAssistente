export const WHEEL_COLORS: readonly string[] = [
  '#B86B80',
  '#B5894B',
  '#4A6151',
  '#7B5EA7',
  '#C87D6E',
  '#3B6E8C',
  '#9E6D53',
  '#6E5D63',
];

export const DEFAULT_PRIZE_SLICES: readonly string[] = [
  'Hidratação Labial',
  '10% OFF Toxina',
  'Peeling de Diamante',
  'Mimo Skincare',
  'Retorno VIP',
  'Voucher R$ 100',
];

export function resolveWinnerIndex(slicesCount: number, rotationRad: number): number {
  if (slicesCount <= 0) return 0;
  const twoPi = Math.PI * 2;
  const arc = twoPi / slicesCount;
  const pointerAngle = -Math.PI / 2;
  const rel = (((pointerAngle - rotationRad) % twoPi) + twoPi) % twoPi;
  return Math.floor(rel / arc) % slicesCount;
}

export function drawPrizeWheel(
  canvas: HTMLCanvasElement,
  slices: readonly string[],
  rotationRad: number,
): void {
  const size = 480;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx || slices.length === 0) return;

  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 22;
  const arc = (Math.PI * 2) / slices.length;

  ctx.clearRect(0, 0, size, size);

  slices.forEach((label, idx) => {
    const start = rotationRad + idx * arc;
    const end = start + arc;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = WHEEL_COLORS[idx % WHEEL_COLORS.length];
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(start + arc / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 14px sans-serif';
    const text = label.length > 20 ? `${label.slice(0, 18)}...` : label;
    ctx.fillText(text, radius - 18, 5);
    ctx.restore();
  });

  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#231A1E';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - 14, 6);
  ctx.lineTo(cx + 14, 6);
  ctx.lineTo(cx, 32);
  ctx.closePath();
  ctx.fillStyle = '#231A1E';
  ctx.fill();
}
