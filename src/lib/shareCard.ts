// Shareable progress card, drawn with the Canvas API only.
// Pure data builders (buildCardData, pngFileName) run anywhere and are
// unit tested in Node. The rendering and download helpers use the
// browser canvas, Path2D, and anchor download. Nothing leaves the
// browser except the PNG file the user downloads.

import {
  COSTUMES,
  currentStreak,
  nextLockedCostume,
  todayKey,
  type Costume,
  type SavedState,
} from './store.ts';

/** Everything the card shows, derived from a progress state. */
export interface CardNextGoal {
  name: string;
  treatsHeld: number;
  treatsNeeded: number;
  progressPct: number; // 0 to 100, rounded
}

export interface ShareCardData {
  date: string; // YYYY-MM-DD, local time
  costumeId: string;
  costumeName: string;
  streak: number;
  focusToday: number; // minutes
  totalFocus: number; // minutes
  treats: number;
  next: CardNextGoal | null; // null when every costume is unlocked
}

/**
 * Builds the text and numbers the card displays for a progress state.
 * `costumeId` is the costume the ghost is wearing right now (the
 * effective costume, or the one picked in the wardrobe).
 */
export function buildCardData(
  state: SavedState,
  costumeId: string,
  d = new Date(),
): ShareCardData {
  const def = COSTUMES.find((c) => c.id === costumeId);
  const nextCostume: Costume | null = nextLockedCostume(state.unlocked);
  const today = state.days[todayKey(d)] ?? { sessions: 0, focusMinutes: 0 };
  const treats = state.treats;
  return {
    date: todayKey(d),
    costumeId: def ? def.id : 'witch',
    costumeName: def ? def.name : 'Witch',
    streak: currentStreak(state.days),
    focusToday: today.focusMinutes,
    totalFocus: state.totalFocusMinutes,
    treats,
    next: nextCostume
      ? {
        name: nextCostume.name,
        treatsHeld: Math.min(treats, nextCostume.cost),
        treatsNeeded: nextCostume.cost,
        progressPct: Math.round((Math.min(treats, nextCostume.cost) / nextCostume.cost) * 100),
      }
      : null,
  };
}

/** File name for the download: focus-familiar-card-YYYY-MM-DD.png, local date. */
export function pngFileName(d = new Date()): string {
  return `focus-familiar-card-${todayKey(d)}.png`;
}

// ---------------------------------------------------------------------------
// Download helper. The DOM pieces are injected so tests can pass fakes.
// ---------------------------------------------------------------------------

export interface DownloadDom {
  makeAnchor(): { href: string; download: string; click(): void; remove(): void };
  createObjectURL(blob: Blob): string;
  revokeObjectURL(url: string): void;
}

function browserDom(): DownloadDom {
  return {
    makeAnchor() {
      return document.createElement('a');
    },
    createObjectURL(blob) {
      return URL.createObjectURL(blob);
    },
    revokeObjectURL(url) {
      URL.revokeObjectURL(url);
    },
  };
}

/**
 * Saves a blob as a browser download with the given file name.
 * Returns the file name so callers can flash it in a notice.
 */
export function saveBlobAsDownload(blob: Blob, fileName: string, dom?: DownloadDom): string {
  const d = dom ?? browserDom();
  const url = d.createObjectURL(blob);
  const a = d.makeAnchor();
  a.href = url;
  a.download = fileName;
  a.click();
  a.remove();
  // Give the click a moment to start before the URL is revoked.
  setTimeout(() => d.revokeObjectURL(url), 4000);
  return fileName;
}

/**
 * Renders the card canvas to a PNG and downloads it as
 * focus-familiar-card-YYYY-MM-DD.png. Resolves with the file name.
 */
export async function downloadShareCard(
  canvas: HTMLCanvasElement,
  d = new Date(),
  dom?: DownloadDom,
): Promise<string> {
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png');
  });
  if (!blob) throw new Error('Could not encode the card as PNG.');
  return saveBlobAsDownload(blob, pngFileName(d), dom);
}

// ---------------------------------------------------------------------------
// Canvas rendering, in the cabin palette from src/index.css.
// ---------------------------------------------------------------------------

/**
 * Vertical layout of the stat rows and the progress block, kept as a
 * pure function so tests can assert the bands never overlap. Row
 * baselines are for the big serif numbers; each label shares its row.
 * The treats row is the last one, so the progress line and bar must
 * sit strictly below its text band.
 */
export interface CardLayout {
  /** Baselines (alphabetic) of the four stat numbers, top to bottom. */
  rowBaselines: number[];
  /** Baseline of the "N of M treats to X" line. */
  progressLineY: number;
  /** Top edge of the progress bar. */
  barY: number;
  /** Bottom edge of the stat panel. */
  panelBottom: number;
}

export function cardLayout(): CardLayout {
  const rowBaselines = [200, 268, 336, 404];
  return {
    rowBaselines,
    progressLineY: 452,
    barY: 476,
    panelBottom: 550,
  };
}

const PALETTE = {
  walnut: '#241609',
  walnutDeep: '#17100b',
  panel: '#1e1208',
  panelBorder: 'rgba(201, 163, 92, 0.45)',
  cream: '#f5e9d3',
  muted: '#cbb89a',
  gold: '#c9a35c',
  goldBright: '#f2b95e',
  amber: '#e8a34c',
  purple: '#8b7bb8',
};

export const CARD_W = 1200;
export const CARD_H = 675;

const SERIF = "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif";
const SANS = "system-ui, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

// Ghost body and costume paths, copied from src/components/Ghost.tsx
// so the card matches the in-app companion. Path2D accepts SVG data.
const BODY_D =
  'M110 18 C60 18 38 62 38 118 L38 210 Q50 196 62 212 Q74 226 86 210 Q98 196 110 212 Q122 196 134 210 Q146 226 158 212 Q170 196 182 210 L182 118 C182 62 160 18 110 18 Z';
const CAPE_D =
  'M55 120 L35 235 Q60 215 75 235 Q90 215 110 235 Q130 215 145 235 Q160 215 185 235 L165 120 Z';
const WITCH_HAT_D = 'M110 8 L78 78 Q110 62 142 78 Z';
const PUMPKIN_HAT_D = 'M62 62 Q60 30 110 26 Q160 30 158 62 Q135 48 110 48 Q85 48 62 62 Z';
const PUMPKIN_STEM_D = 'M110 26 Q108 12 120 8 Q114 20 116 28';
const BANDANA_D = 'M58 66 Q60 28 110 26 Q160 28 162 66 Q135 50 110 50 Q85 50 58 66 Z';
const WIZARD_HAT_D = 'M110 2 L86 82 Q110 66 134 82 Z';
const SANTA_HAT_D = 'M110 10 L84 76 Q110 60 136 76 Z';
const SANTA_BEARD_D = 'M82 162 Q110 192 138 162 Q128 178 110 182 Q92 178 82 162 Z';
const ANTLER_L_D = 'M72 72 L52 32 M52 32 L40 16 M52 32 L46 20 M52 32 L60 18';
const ANTLER_R_D = 'M148 72 L168 32 M168 32 L180 16 M168 32 L174 20 M168 32 L160 18';

function path(d: string): Path2D {
  return new Path2D(d);
}

/** Draws the ghost companion at (x, y) with the given costume, scaled. */
function drawGhost(ctx: CanvasRenderingContext2D, costumeId: string, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Vampire cape behind the body
  if (costumeId === 'vampire') {
    const cape = path(CAPE_D);
    ctx.fillStyle = '#5b2333';
    ctx.strokeStyle = '#2b0f16';
    ctx.lineWidth = 3;
    ctx.fill(cape);
    ctx.stroke(cape);
  }

  // Reindeer antlers behind the body
  if (costumeId === 'reindeer') {
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 5;
    ctx.stroke(path(ANTLER_L_D));
    ctx.stroke(path(ANTLER_R_D));
  }

  // Body
  const body = path(BODY_D);
  ctx.fillStyle = '#f7f4ff';
  ctx.strokeStyle = '#cfc4f0';
  ctx.lineWidth = 3;
  ctx.fill(body);
  ctx.stroke(body);

  // Cheeks
  ctx.fillStyle = 'rgba(255, 179, 199, 0.8)';
  ctx.beginPath();
  ctx.arc(76, 128, 10, 0, Math.PI * 2);
  ctx.arc(144, 128, 10, 0, Math.PI * 2);
  ctx.fill();

  // Determined eyes
  const eyeFill = costumeId === 'vampire' ? '#e04040' : '#2b2140';
  ctx.fillStyle = eyeFill;
  ctx.beginPath();
  ctx.ellipse(88, 114, 8, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(132, 114, 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(91, 110, 3, 0, Math.PI * 2);
  ctx.arc(135, 110, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = eyeFill;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(78, 100);
  ctx.lineTo(98, 106);
  ctx.moveTo(142, 100);
  ctx.lineTo(122, 106);
  ctx.stroke();

  // Mouth
  ctx.fillStyle = eyeFill;
  ctx.beginPath();
  ctx.ellipse(110, 138, 7, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Vampire fangs and collar
  if (costumeId === 'vampire') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(104, 146);
    ctx.lineTo(110, 156);
    ctx.lineTo(116, 146);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2;
    for (const [ax, bx, cx] of [[70, 48, 84], [150, 172, 136]] as const) {
      ctx.beginPath();
      ctx.moveTo(ax, 96);
      ctx.lineTo(bx, 76);
      ctx.lineTo(cx, 88);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Witch hat
  if (costumeId === 'witch') {
    ctx.fillStyle = '#6d28d9';
    ctx.strokeStyle = '#4c1d95';
    ctx.lineWidth = 3;
    const cone = path(WITCH_HAT_D);
    ctx.fill(cone);
    ctx.stroke(cone);
    ctx.beginPath();
    ctx.ellipse(110, 76, 52, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    const band = path('M82 58 Q110 46 138 58 L136 68 Q110 56 84 68 Z');
    ctx.fill(band);
  }

  // Pumpkin hat
  if (costumeId === 'pumpkin') {
    ctx.fillStyle = '#f97316';
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 3;
    const hat = path(PUMPKIN_HAT_D);
    ctx.fill(hat);
    ctx.stroke(hat);
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 2;
    ctx.stroke(path(PUMPKIN_STEM_D));
    ctx.fillStyle = '#7c2d12';
    ctx.beginPath();
    ctx.arc(88, 44, 4, 0, Math.PI * 2);
    ctx.arc(132, 44, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pirate bandana and eyepatch
  if (costumeId === 'pirate') {
    ctx.fillStyle = '#1f2937';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    const band = path(BANDANA_D);
    ctx.fill(band);
    ctx.stroke(band);
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(132, 112, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chef hat
  if (costumeId === 'chef') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(110, 52, 46, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (const [cx, cy, r] of [[76, 34, 20], [110, 26, 24], [144, 34, 20]] as const) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Wizard hat
  if (costumeId === 'wizard') {
    ctx.fillStyle = '#4c1d95';
    ctx.strokeStyle = '#2e1065';
    ctx.lineWidth = 3;
    const cone = path(WIZARD_HAT_D);
    ctx.fill(cone);
    ctx.stroke(cone);
    ctx.beginPath();
    ctx.ellipse(110, 80, 52, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    const star = path('M108 30 L110 36 L116 36 L111 40 L113 46 L108 42 L103 46 L105 40 L100 36 L106 36 Z');
    ctx.fill(star);
  }

  // Santa hat and beard
  if (costumeId === 'santa') {
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 3;
    const cone = path(SANTA_HAT_D);
    ctx.fill(cone);
    ctx.stroke(cone);
    ctx.fillStyle = '#f1f5f9';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(110, 74, 52, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(110, 10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fill(path(SANTA_BEARD_D));
    ctx.stroke(path(SANTA_BEARD_D));
  }

  // Snowman scarf and nose
  if (costumeId === 'snowman') {
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2;
    roundRect(ctx, 58, 148, 104, 14, 7);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 130, 156, 10, 28, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f97316';
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 1.5;
    const nose = path('M110 132 L102 138 L110 142 L118 138 Z');
    ctx.fill(nose);
    ctx.stroke(nose);
  }

  // Reindeer red nose
  if (costumeId === 'reindeer') {
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(110, 134, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(252, 165, 165, 0.6)';
    ctx.beginPath();
    ctx.arc(107, 131, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Renders the full share card: cabin background, ghost, stats, and the
 * progress line toward the next costume. Returns a canvas the caller
 * can encode as PNG. Canvas only, no images, no dependencies.
 */
export function renderShareCard(data: ShareCardData): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available.');

  // Cabin backdrop: deep walnut with a warm amber glow
  const bg = ctx.createLinearGradient(0, 0, 0, CARD_H);
  bg.addColorStop(0, PALETTE.walnutDeep);
  bg.addColorStop(0.45, PALETTE.walnut);
  bg.addColorStop(1, PALETTE.walnutDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  const glow = ctx.createRadialGradient(180, 200, 20, 180, 200, 460);
  glow.addColorStop(0, 'rgba(232, 163, 76, 0.22)');
  glow.addColorStop(1, 'rgba(232, 163, 76, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // A few stars
  ctx.fillStyle = '#fff8e0';
  for (const [sx, sy, sr] of [
    [960, 70, 2], [1020, 130, 1.5], [1120, 60, 2], [880, 160, 1.5],
    [1150, 220, 1.5], [700, 60, 2], [760, 120, 1.5], [1050, 260, 2],
  ] as const) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Panel behind the stats
  ctx.fillStyle = 'rgba(26, 16, 8, 0.68)';
  ctx.strokeStyle = PALETTE.panelBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, 560, 120, 560, 430, 24);
  ctx.fill();
  ctx.stroke();

  // Header
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = `700 54px ${SERIF}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Focus Familiar', 60, 90);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `400 22px ${SANS}`;
  ctx.fillText('Your little companion for focused days.', 62, 124);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `400 22px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(data.date, CARD_W - 60, 90);
  ctx.textAlign = 'left';

  // Ghost on the left, wearing the current costume
  drawGhost(ctx, data.costumeId, 105, 150, 1.5);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `400 20px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(data.costumeName, 270, 590);
  ctx.textAlign = 'left';

  // Stat rows. The row baselines come from the shared layout so the
  // treats row never runs into the progress block below it.
  const rows: [string, string][] = [
    [`${data.streak} days`, 'Current streak'],
    [`${data.focusToday} min`, 'Focus today'],
    [`${Math.round(data.totalFocus / 60)} h`, 'Lifetime focus'],
    [`${data.treats}`, 'Treats'],
  ];
  const layout = cardLayout();
  rows.forEach(([num, label], i) => {
    const y = layout.rowBaselines[i];
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `700 42px ${SERIF}`;
    ctx.fillText(num, 610, y);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 20px ${SANS}`;
    ctx.fillText(label, 830, y - 2);
  });

  // Progress toward the next costume
  const barY = layout.barY;
  if (data.next) {
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `400 24px ${SANS}`;
    ctx.fillText(
      `${data.next.treatsHeld} of ${data.next.treatsNeeded} treats to ${data.next.name}`,
      610,
      layout.progressLineY,
    );
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    roundRect(ctx, 610, barY, 460, 18, 9);
    ctx.fill();
    ctx.fillStyle = PALETTE.goldBright;
    const w = Math.max(18, (data.next.progressPct / 100) * 460);
    roundRect(ctx, 610, barY, w, 18, 9);
    ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `400 24px ${SANS}`;
    ctx.fillText('All costumes unlocked', 610, layout.progressLineY);
  }

  // Footer
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `400 18px ${SANS}`;
  ctx.fillText('Made by Sherry Rukawa for Kiroween 2026', 60, CARD_H - 36);

  return canvas;
}
