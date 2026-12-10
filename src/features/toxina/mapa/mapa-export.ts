import { getDoseColor, type MapPoint } from './mapa-presets';

function loadCanvasImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Falha ao carregar foto do paciente'));
    img.src = src;
  });
}

function drawFallbackFace(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#fdf8f6';
  ctx.fillRect(0, 0, w, h);

  const sx = w / 300;
  const sy = h / 400;
  ctx.save();
  ctx.scale(sx, sy);

  ctx.fillStyle = '#fffaf8';
  ctx.strokeStyle = '#a8a29e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(150, 38);
  ctx.bezierCurveTo(95, 38, 66, 86, 68, 156);
  ctx.bezierCurveTo(70, 230, 98, 308, 150, 332);
  ctx.bezierCurveTo(202, 308, 230, 230, 232, 156);
  ctx.bezierCurveTo(234, 86, 205, 38, 150, 38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#78716c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(92, 142);
  ctx.quadraticCurveTo(115, 128, 134, 140);
  ctx.moveTo(166, 140);
  ctx.quadraticCurveTo(185, 128, 208, 142);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(114, 158, 16, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(186, 158, 16, 7, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(122, 266);
  ctx.quadraticCurveTo(150, 280, 178, 266);
  ctx.quadraticCurveTo(150, 256, 122, 266);
  ctx.stroke();

  ctx.restore();
}

function drawSafetyGuide(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(190, 18, 60, 0.45)';
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.08);
  ctx.lineTo(w * 0.5, h * 0.9);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(w * 0.24, h * 0.27);
  ctx.lineTo(w * 0.76, h * 0.27);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(190, 18, 60, 0.78)';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Linha Segura 2 cm Supraorbital', w * 0.25, h * 0.26);
  ctx.restore();
}

export async function renderAnnotatedMapDataUrl(
  photoUrl: string | null,
  points: readonly MapPoint[],
  showGuide: boolean,
): Promise<string> {
  const width = 900;
  const height = 1200;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  if (photoUrl) {
    const img = await loadCanvasImage(photoUrl);
    const scale = Math.max(width / img.width, height / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    ctx.drawImage(img, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
  } else {
    drawFallbackFace(ctx, width, height);
  }

  if (showGuide) {
    drawSafetyGuide(ctx, width, height);
  }

  for (const pt of points) {
    const cx = (pt.xPct / 100) * width;
    const cy = (pt.yPct / 100) * height;
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fillStyle = getDoseColor(pt.units);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${pt.units}`, cx, cy + 1);
  }

  return canvas.toDataURL('image/png');
}
