import type { StudioTemplatePreset } from '../../data/studio-templates';
import { drawCategoryMotif } from './studio-canvas-motifs';

export type ThemePresetId = 'template' | 'rose' | 'gold' | 'sage' | 'plum';

export interface ThemePalette {
  label: string;
  bg: string;
  accent: string;
  text: string;
}

export const THEME_PRESETS: Record<Exclude<ThemePresetId, 'template'>, ThemePalette> = {
  rose: { label: 'Rose', bg: '#FFF7F5', accent: '#B86B80', text: '#231A1E' },
  gold: { label: 'Gold', bg: '#FAF6EE', accent: '#B5894B', text: '#231F1A' },
  sage: { label: 'Sage', bg: '#F4F8F5', accent: '#4A6151', text: '#1B2A20' },
  plum: { label: 'Plum', bg: '#F7F3FF', accent: '#7B5EA7', text: '#211B2E' },
};

export interface StudioDrawInput {
  template: StudioTemplatePreset;
  title: string;
  subtitle: string;
  offer: string;
  validity: string;
  clinicName: string;
  whatsapp: string;
  themeId: ThemePresetId;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return startY;
  let line = '';
  let y = startY;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, centerX, y);
      line = word;
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, centerX, y);
    y += lineHeight;
  }
  return y;
}

export function drawStudioMaterial(canvas: HTMLCanvasElement, input: StudioDrawInput): void {
  const { template, title, subtitle, offer, validity, clinicName, whatsapp, themeId } = input;
  const w = template.widthPx;
  const h = template.heightPx;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const palette = themeId === 'template' ? template.palette : THEME_PRESETS[themeId];
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, w, h);

  const pad = Math.round(Math.min(w, h) * 0.055);
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad + 10, pad + 10, w - (pad + 10) * 2, h - (pad + 10) * 2);
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  ctx.fillStyle = palette.accent;
  const badgeSize = Math.max(16, Math.round(Math.min(w, h) * 0.025));
  ctx.font = `600 ${badgeSize}px sans-serif`;
  ctx.fillText(template.category.toUpperCase(), w / 2, pad + badgeSize * 2.1);

  const titleSize = Math.max(26, Math.round(Math.min(w, h) * 0.058));
  ctx.fillStyle = palette.text;
  ctx.font = `700 ${titleSize}px Georgia, serif`;
  let y = wrapText(
    ctx,
    title || template.defaultTitle,
    w / 2,
    pad + badgeSize * 2.1 + titleSize * 1.45,
    w - pad * 3.4,
    titleSize * 1.2,
  );

  const subSize = Math.max(17, Math.round(Math.min(w, h) * 0.029));
  ctx.font = `400 ${subSize}px sans-serif`;
  ctx.globalAlpha = 0.86;
  y = wrapText(ctx, subtitle || template.defaultSubtitle, w / 2, y + subSize * 0.7, w - pad * 3.8, subSize * 1.38);
  ctx.globalAlpha = 1;

  drawCategoryMotif(ctx, template.category, w, y + Math.round(h * 0.03), palette.accent, palette.text, offer);

  const footerSize = Math.max(15, Math.round(Math.min(w, h) * 0.024));
  ctx.fillStyle = palette.text;
  ctx.font = `500 ${footerSize}px sans-serif`;
  ctx.fillText(validity || template.defaultFooter, w / 2, h - pad - footerSize * 2.4);

  ctx.fillStyle = palette.accent;
  ctx.font = `700 ${footerSize}px sans-serif`;
  const brandLine = [clinicName.trim(), whatsapp.trim()].filter(Boolean).join('  •  ');
  ctx.fillText(brandLine || template.defaultCta, w / 2, h - pad - footerSize * 0.9);
}
