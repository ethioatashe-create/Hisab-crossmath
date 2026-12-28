import type { CrossmathPuzzle, Difficulty, GameMode, Language } from '../types';
import { formatDisplayDate, formatDuration, toGeez } from './geez';
import { getTranslations } from './i18n';

export interface ShareCardOptions {
  puzzle: CrossmathPuzzle;
  language: Language;
  playerName: string;
  score: number;
  durationSec: number;
  mistakes: number;
  hintsUsed: number;
  timedSolvedCount?: number;
  mode: GameMode;
  difficulty: Difficulty;
  dateKey: string;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTibebBorder(ctx: CanvasRenderingContext2D, y: number, width: number) {
  const step = 36;
  const count = Math.ceil(width / step);
  for (let i = 0; i < count; i++) {
    const cx = i * step + step / 2;
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i % 3 === 0 ? '#078930' : i % 3 === 1 ? '#FCDD09' : '#DA121A';
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  }
}

export async function renderScoreCardBlob(opts: ShareCardOptions): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;

  // Wait briefly for loaded custom fonts (Ge'ez / Display) so canvas typography is crisp
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback system fonts if font readiness rejects
    }
  }

  const size = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const t = getTranslations(opts.language);
  const isAm = opts.language === 'am';
  const geezFont = isAm
    ? '"Noto Sans Ethiopic", "Nyala", system-ui, sans-serif'
    : '"Plus Jakarta Sans", "Outfit", system-ui, sans-serif';
  const numFont = '"Outfit", "Plus Jakarta Sans", system-ui, sans-serif';

  // Background deep Ethiopian coffee gradient
  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, '#2B180D');
  bg.addColorStop(0.55, '#1D1008');
  bg.addColorStop(1, '#120A05');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle warm radial glow behind score area
  const glow = ctx.createRadialGradient(size / 2, 430, 40, size / 2, 430, 460);
  glow.addColorStop(0, 'rgba(245, 200, 120, 0.14)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Ethiopian flag tricolor top ribbon
  const stripeH = 16;
  ctx.fillStyle = '#078930';
  ctx.fillRect(0, 0, size / 3, stripeH);
  ctx.fillStyle = '#FCDD09';
  ctx.fillRect(size / 3, 0, size / 3, stripeH);
  ctx.fillStyle = '#DA121A';
  ctx.fillRect((size / 3) * 2, 0, size / 3, stripeH);

  // Inner framed card
  const pad = 64;
  roundRect(ctx, pad, 76, size - pad * 2, size - 152, 40);
  ctx.fillStyle = 'rgba(255, 245, 228, 0.04)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(245, 230, 204, 0.22)';
  ctx.stroke();

  // Brand title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5E6CC';
  ctx.font = `800 54px ${geezFont}`;
  ctx.fillText(t.brand, size / 2, 168);

  // Mode + difficulty badge
  const modeLabel =
    opts.mode === 'timed'
      ? `${t.crossmath.timedPracticeTitle} · ${t.difficulty[opts.difficulty]}`
      : opts.mode === 'daily'
      ? t.crossmath.dailyChallenge
      : t.crossmath.modeTitle(t.difficulty[opts.difficulty]);

  ctx.font = `700 26px ${geezFont}`;
  const badgeW = Math.min(680, Math.max(280, ctx.measureText(modeLabel).width + 64));
  const badgeX = (size - badgeW) / 2;
  roundRect(ctx, badgeX, 198, badgeW, 56, 28);
  ctx.fillStyle = '#63422A';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(245, 230, 204, 0.35)';
  ctx.stroke();
  ctx.fillStyle = '#F5E6CC';
  ctx.fillText(modeLabel, size / 2, 235);

  // Miniature stylized grid preview
  const rows = opts.puzzle.rows;
  const cols = opts.puzzle.cols;
  const cellSize = rows <= 5 ? 36 : 26;
  const gap = rows <= 5 ? 6 : 5;
  const gridW = cols * cellSize + (cols - 1) * gap;
  const gridH = rows * cellSize + (rows - 1) * gap;
  const gridStartX = (size - gridW) / 2;
  const gridStartY = 290;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = opts.puzzle.grid[r][c];
      if (cell.kind === 'empty') continue;
      const x = gridStartX + c * (cellSize + gap);
      const y = gridStartY + r * (cellSize + gap);
      if (cell.kind === 'operator') {
        ctx.fillStyle = cell.op === '=' ? '#078930' : '#C88E56';
      } else if (cell.isGiven) {
        ctx.fillStyle = 'rgba(245, 230, 204, 0.85)';
      } else {
        ctx.fillStyle = '#FCDD09';
      }
      roundRect(ctx, x, y, cellSize, cellSize, 6);
      ctx.fill();
    }
  }

  // Score hero block
  const scoreY = gridStartY + gridH + 104;
  ctx.fillStyle = 'rgba(245, 230, 204, 0.72)';
  ctx.font = `700 24px ${geezFont}`;
  ctx.fillText(t.crossmath.score, size / 2, scoreY - 62);

  ctx.fillStyle = '#FCDD09';
  ctx.font = `800 108px ${numFont}`;
  ctx.fillText(opts.score.toLocaleString(), size / 2, scoreY + 34);

  ctx.fillStyle = 'rgba(245, 230, 204, 0.88)';
  ctx.font = `700 40px "Noto Sans Ethiopic", "Nyala", system-ui, sans-serif`;
  ctx.fillText(toGeez(Math.max(1, opts.score)), size / 2, scoreY + 90);

  // Tibeb diamond divider
  drawTibebBorder(ctx, scoreY + 132, size - pad * 2 - 80);

  // Three-column stat footer inside card
  const statsY = scoreY + 206;
  const colPositions = [size * 0.25, size * 0.5, size * 0.75];
  const heartsRemaining = Math.max(0, 3 - opts.mistakes);
  const stats = [
    { label: t.crossmath.time, value: formatDuration(opts.durationSec) },
    {
      label: isAm ? 'ልቦች' : 'Hearts',
      value: `${'♥'.repeat(heartsRemaining)}${'♡'.repeat(3 - heartsRemaining)}`,
    },
    opts.mode === 'timed' && (opts.timedSolvedCount ?? 0) > 0
      ? {
          label: isAm ? 'የተፈቱ' : 'Drills',
          value: String(opts.timedSolvedCount),
        }
      : {
          label: isAm ? 'ቀን' : 'Date',
          value: formatDisplayDate(opts.dateKey, opts.language),
        },
  ];

  stats.forEach((item, idx) => {
    const cx = colPositions[idx];
    ctx.fillStyle = 'rgba(245, 230, 204, 0.65)';
    ctx.font = `600 22px ${geezFont}`;
    ctx.fillText(item.label, cx, statsY);

    ctx.fillStyle = idx === 1 ? '#C88E56' : '#F5E6CC';
    ctx.font = `800 32px ${idx === 1 ? 'system-ui, sans-serif' : geezFont}`;
    ctx.fillText(item.value, cx, statsY + 46);
  });

  // Player credit footer
  ctx.fillStyle = 'rgba(245, 230, 204, 0.55)';
  ctx.font = `600 22px ${geezFont}`;
  const cleanName = opts.playerName.trim() || 'Explorer';
  ctx.fillText(cleanName, size / 2, size - 118);

  // Ethiopian flag tricolor bottom ribbon
  ctx.fillStyle = '#078930';
  ctx.fillRect(0, size - stripeH, size / 3, stripeH);
  ctx.fillStyle = '#FCDD09';
  ctx.fillRect(size / 3, size - stripeH, size / 3, stripeH);
  ctx.fillStyle = '#DA121A';
  ctx.fillRect((size / 3) * 2, size - stripeH, size / 3, stripeH);

  return await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
  });
}

export async function shareOrDownloadScoreCard(
  opts: ShareCardOptions
): Promise<'shared' | 'downloaded' | 'failed'> {
  try {
    const blob = await renderScoreCardBlob(opts);
    if (!blob) return 'failed';

    const fileName = `geez-crossmath-${opts.mode}-${opts.score}.png`;
    const file = new File([blob], fileName, { type: 'image/png' });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      await navigator.share({
        title: getTranslations(opts.language).brand,
        files: [file],
      });
      return 'shared';
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return 'downloaded';
  } catch (err) {
    // Ignore user-cancelled share sheets gracefully
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'shared';
    }
    return 'failed';
  }
}
