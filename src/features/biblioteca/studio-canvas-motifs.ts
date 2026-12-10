import type { StudioCategory } from '../../data/studio-templates';

export function drawCategoryMotif(
  ctx: CanvasRenderingContext2D,
  category: StudioCategory,
  w: number,
  startY: number,
  accent: string,
  textCol: string,
  offer: string,
): void {
  ctx.save();
  if (category === 'Cartão Fidelidade Clube do Botox') {
    const r = Math.min(w * 0.055, 42);
    const gap = r * 2.7;
    const startX = w / 2 - gap * 1.5;
    for (let i = 0; i < 4; i++) {
      const cx = startX + i * gap;
      ctx.beginPath();
      ctx.arc(cx, startY + r, r, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.setLineDash(i === 3 ? [] : [6, 5]);
      ctx.stroke();
      ctx.fillStyle = i === 3 ? accent : textCol;
      ctx.font = `600 ${Math.round(r * 0.48)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(i === 3 ? 'VIP' : `${i + 1}a`, cx, startY + r + 6);
    }
    ctx.restore();
    return;
  }

  if (category === 'Calendário Desafio 21 Dias') {
    const cols = 7;
    const r = Math.min(w * 0.036, 28);
    const stepX = r * 2.6;
    const stepY = r * 2.4;
    const originX = w / 2 - ((cols - 1) * stepX) / 2;
    for (let d = 1; d <= 21; d++) {
      const cx = originX + ((d - 1) % cols) * stepX;
      const cy = startY + Math.floor((d - 1) / cols) * stepY;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = textCol;
      ctx.font = `600 ${Math.round(r * 0.65)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(String(d), cx, cy + 6);
    }
    ctx.restore();
    return;
  }

  if (category === 'Cartela de Bingo') {
    const cellW = Math.min(w * 0.22, 180);
    const cellH = Math.round(cellW * 0.42);
    const originX = w / 2 - cellW * 1.5;
    const labels = [
      'HIDRATAÇÃO', 'PROTETOR', 'RETORNO',
      'COLÁGENO', 'MIMO VIP', 'LIMPEZA',
      'TOXINA', 'GLOW', 'INDICAÇÃO',
    ];
    ctx.font = `600 ${Math.round(cellW * 0.11)}px sans-serif`;
    ctx.textAlign = 'center';
    for (let i = 0; i < 9; i++) {
      const x = originX + (i % 3) * cellW;
      const y = startY + Math.floor(i / 3) * cellH;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, cellW, cellH);
      ctx.fillStyle = textCol;
      ctx.fillText(labels[i], x + cellW / 2, y + cellH / 2 + 5);
    }
    ctx.restore();
    return;
  }

  const pillW = Math.min(w * 0.72, 620);
  const pillH = Math.max(54, Math.round(w * 0.065));
  const px = (w - pillW) / 2;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.roundRect(px, startY, pillW, pillH, 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = accent;
  ctx.font = `600 ${Math.round(pillH * 0.36)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(offer || 'BENEFÍCIO EXCLUSIVO', w / 2, startY + pillH * 0.63);
  ctx.restore();
}
