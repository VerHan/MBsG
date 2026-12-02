// ============================================================
// RIFTBOUND: SLAYER CORPS — Lore-Accurate ParallaxRenderer
// Atmospheric multi-layer pixel-art backdrop matched to depth:
//   - ruins     (Stage 1 · 0 m · Permukaan):
//       Open Mana-polluted dusk sky with distant Floating Islands
//       above clouds, ruined surface spires & toxic surface mist.
//   - foundry   (Stage 2 · -450 m · Terowongan Bawah Tanah):
//       Enclosed subterranean cavern rock ceiling with stalactites,
//       Slayer Corps mining arches, extractor pipes & glowing seepage.
//   - rift_scar (Stage 3 · -1.100 m · Gua Kristal Abyssal):
//       Deep obsidian cavern ceiling & stalactites, pulsing Abyssal
//       Dragon crystal veins, ancient Hero seal chains & rift seams.
// ============================================================

import { GAME_WIDTH, GAME_HEIGHT } from './GameEngine';

export interface ParallaxLayer {
  speed: number;
  canvas: OffscreenCanvas;
  ctx: OffscreenCanvasRenderingContext2D;
  width: number;
}

type ParallaxTheme = 'ruins' | 'foundry' | 'rift_scar';

interface AmbientMote {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  size: number;
  phase: number;
}

export class ParallaxRenderer {
  private _layers: ParallaxLayer[] = [];
  private _theme: ParallaxTheme = 'ruins';
  private _motes: AmbientMote[] = [];
  private _hazeGrad: CanvasGradient | null = null;
  private _hazeGradTheme: ParallaxTheme | null = null;

  constructor() {
    this._initMotes();
  }

  private _initMotes() {
    this._motes = Array.from({ length: 14 }, (_, i) => ({
      x: (i * 47 + 19) % GAME_WIDTH,
      y: (i * 31 + 11) % GAME_HEIGHT,
      speedX: (i % 3 === 0 ? -1 : 1) * (4 + (i % 5) * 2.2),
      speedY: -5 - (i % 4) * 3,
      size: i % 5 === 0 ? 2 : 1,
      phase: i * 0.7,
    }));
  }

  setTheme(theme: ParallaxTheme) {
    this._theme = theme;
    this._hazeGrad = null;
    this._hazeGradTheme = null;
    this._layers = [];

    const layerConfigs = [
      { speed: 0.05, width: GAME_WIDTH * 2 },
      { speed: 0.18, width: GAME_WIDTH * 2 },
      { speed: 0.42, width: GAME_WIDTH * 2 },
    ];

    for (const cfg of layerConfigs) {
      const offscreen = new OffscreenCanvas(cfg.width, GAME_HEIGHT);
      const ctx = offscreen.getContext('2d')!;
      ctx.imageSmoothingEnabled = false;
      this._drawLayer(ctx, cfg.width, this._layers.length, theme);
      this._layers.push({
        speed: cfg.speed,
        canvas: offscreen,
        ctx,
        width: cfg.width,
      });
    }
  }

  render(mainCtx: CanvasRenderingContext2D, cameraX: number, cameraY: number, animTime = 0) {
    for (let i = 0; i < this._layers.length; i++) {
      const layer = this._layers[i];
      // Surface clouds/sky drift slightly; underground stone layers stay anchored to camera scroll
      const drift = i === 0 && this._theme === 'ruins' ? animTime * 1.8 : 0;
      const scrollX = cameraX * layer.speed + drift;
      const offsetX = ((scrollX % layer.width) + layer.width) % layer.width;
      const scrollY = Math.max(0, Math.min(22, cameraY * layer.speed * 0.2));

      mainCtx.drawImage(layer.canvas, -offsetX, -scrollY);
      mainCtx.drawImage(layer.canvas, layer.width - offsetX, -scrollY);
    }

    this._renderLightShafts(mainCtx, cameraX, animTime);
    this._renderSkyAccents(mainCtx, cameraX, animTime);
    this._renderAmbientMotes(mainCtx, cameraX, animTime);
  }

  private _renderLightShafts(ctx: CanvasRenderingContext2D, cameraX: number, animTime: number) {
    const shaftColor =
      this._theme === 'ruins'
        ? 'rgba(134, 239, 172, 0.05)'
        : this._theme === 'foundry'
          ? 'rgba(56, 189, 248, 0.04)'
          : 'rgba(192, 132, 252, 0.05)';

    ctx.save();
    const count = this._theme === 'ruins' ? 4 : 3;
    for (let i = 0; i < count; i++) {
      const baseX =
        (((i * 170 - cameraX * 0.14) % (GAME_WIDTH + 140)) + (GAME_WIDTH + 140)) %
          (GAME_WIDTH + 140) -
        70;
      const pulse = 0.7 + 0.3 * Math.sin(animTime * 0.9 + i * 1.6);
      ctx.fillStyle = shaftColor;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      const topY = this._theme === 'ruins' ? 0 : 28;
      ctx.moveTo(baseX, topY);
      ctx.lineTo(baseX + (this._theme === 'ruins' ? 36 : 22), topY);
      ctx.lineTo(baseX - 24, GAME_HEIGHT);
      ctx.lineTo(baseX - 60, GAME_HEIGHT);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private _renderSkyAccents(ctx: CanvasRenderingContext2D, cameraX: number, animTime: number) {
    ctx.save();
    if (this._theme === 'ruins') {
      // Stage 1 Surface: subtle beacon lights pulsing on distant Floating Islands + Mana haze
      const beaconPulse = 0.45 + 0.4 * Math.sin(animTime * 2.6);
      ctx.fillStyle = `rgba(250, 204, 21, ${beaconPulse})`;
      for (let i = 0; i < 3; i++) {
        const bx = (((i * 210 + 92 - cameraX * 0.05 - animTime * 1.8) % GAME_WIDTH) + GAME_WIDTH) % GAME_WIDTH;
        const by = 26 + (i % 2) * 14;
        ctx.fillRect(Math.round(bx), by, 2, 2);
      }

      // Surface Mana fog drifting near ground (cached gradient — zero per-frame allocation)
      if (!this._hazeGrad || this._hazeGradTheme !== 'ruins') {
        const fogGrad = ctx.createLinearGradient(0, GAME_HEIGHT - 46, 0, GAME_HEIGHT);
        fogGrad.addColorStop(0, 'rgba(74, 222, 128, 0)');
        fogGrad.addColorStop(1, 'rgba(34, 197, 94, 0.10)');
        this._hazeGrad = fogGrad;
        this._hazeGradTheme = 'ruins';
      }
      ctx.fillStyle = this._hazeGrad;
      ctx.fillRect(0, GAME_HEIGHT - 46, GAME_WIDTH, 46);
    } else if (this._theme === 'foundry') {
      // Stage 2 Subterranean Tunnel: foreground dark cavern ceiling rim + pulsing blue/amber seepage
      ctx.fillStyle = '#090B10';
      ctx.fillRect(0, 0, GAME_WIDTH, 14);
      for (let sx = 0; sx < GAME_WIDTH + 32; sx += 26) {
        const offset = Math.round(((sx - cameraX * 0.42) % (GAME_WIDTH + 32) + (GAME_WIDTH + 32)) % (GAME_WIDTH + 32)) - 16;
        const toothH = 8 + ((sx * 7) % 13);
        ctx.fillRect(offset, 14, 14, Math.floor(toothH * 0.55));
        ctx.fillRect(offset + 3, 14 + Math.floor(toothH * 0.55), 7, Math.ceil(toothH * 0.45));
      }

      // Warm subterranean extractor haze near tunnel floor (cached gradient)
      if (!this._hazeGrad || this._hazeGradTheme !== 'foundry') {
        const grad = ctx.createLinearGradient(0, GAME_HEIGHT - 50, 0, GAME_HEIGHT);
        grad.addColorStop(0, 'rgba(14, 165, 233, 0)');
        grad.addColorStop(1, 'rgba(14, 165, 233, 0.14)');
        this._hazeGrad = grad;
        this._hazeGradTheme = 'foundry';
      }
      ctx.fillStyle = this._hazeGrad;
      ctx.fillRect(0, GAME_HEIGHT - 50, GAME_WIDTH, 50);
    } else {
      // Stage 3 Deep Abyssal Cavern: heavy obsidian roof overhang + pulsing Abyssal crystal veins
      ctx.fillStyle = '#07040E';
      ctx.fillRect(0, 0, GAME_WIDTH, 16);
      for (let sx = 0; sx < GAME_WIDTH + 36; sx += 28) {
        const offset = Math.round(((sx - cameraX * 0.42) % (GAME_WIDTH + 36) + (GAME_WIDTH + 36)) % (GAME_WIDTH + 36)) - 18;
        const toothH = 10 + ((sx * 11) % 18);
        ctx.fillRect(offset, 16, 15, Math.floor(toothH * 0.55));
        ctx.fillRect(offset + 4, 16 + Math.floor(toothH * 0.55), 6, Math.ceil(toothH * 0.45));
        if (sx % 56 === 0) {
          ctx.fillStyle = `rgba(192, 132, 252, ${0.35 + 0.25 * Math.sin(animTime * 3 + sx)})`;
          ctx.fillRect(offset + 6, 16 + toothH - 3, 2, 4);
          ctx.fillStyle = '#07040E';
        }
      }

      // Glowing Abyssal Rift crack pulsing on deep cavern wall
      const pulse = 0.28 + 0.2 * Math.sin(animTime * 2.4);
      ctx.strokeStyle = '#C084FC';
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 2;
      const rx = 310 - ((cameraX * 0.06) % 240);
      ctx.beginPath();
      ctx.moveTo(rx, 24);
      ctx.lineTo(rx - 14, 58);
      ctx.lineTo(rx + 8, 86);
      ctx.lineTo(rx - 12, 124);
      ctx.stroke();
    }
    ctx.restore();
  }

  private _renderAmbientMotes(ctx: CanvasRenderingContext2D, cameraX: number, animTime: number) {
    const color =
      this._theme === 'ruins'
        ? '#86EFAC'
        : this._theme === 'foundry'
          ? '#38BDF8'
          : '#C084FC';
    const altColor =
      this._theme === 'ruins'
        ? '#E0F2FE'
        : this._theme === 'foundry'
          ? '#FB923C'
          : '#F472B6';

    ctx.save();
    for (let i = 0; i < this._motes.length; i++) {
      const m = this._motes[i];
      const rawX =
        m.x + animTime * m.speedX - cameraX * 0.25 + Math.sin(animTime * 1.5 + m.phase) * 6;
      const rawY = m.y + animTime * m.speedY;
      const px = ((rawX % GAME_WIDTH) + GAME_WIDTH) % GAME_WIDTH;
      const py = ((rawY % GAME_HEIGHT) + GAME_HEIGHT) % GAME_HEIGHT;
      // Keep underground motes below the solid ceiling band
      if (this._theme !== 'ruins' && py < 22) continue;
      const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(animTime * 3.2 + m.phase));

      ctx.globalAlpha = alpha;
      ctx.fillStyle = i % 3 === 0 ? altColor : color;
      ctx.fillRect(Math.round(px), Math.round(py), m.size, m.size);
    }
    ctx.restore();
  }

  private _drawLayer(
    ctx: OffscreenCanvasRenderingContext2D,
    width: number,
    layerIndex: number,
    theme: ParallaxTheme
  ) {
    const h = GAME_HEIGHT;
    if (layerIndex === 0) this._drawSky(ctx, width, h, theme);
    else if (layerIndex === 1) this._drawMidFar(ctx, width, h, theme);
    else this._drawMidNear(ctx, width, h, theme);
  }

  private _drawSky(
    ctx: OffscreenCanvasRenderingContext2D,
    w: number,
    h: number,
    theme: ParallaxTheme
  ) {
    if (theme === 'ruins') {
      // ── STAGE 1: SURFACE (0 m) — Open Mana-polluted dusk sky + Floating Islands above clouds
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#091521');
      grad.addColorStop(0.45, '#132833');
      grad.addColorStop(0.82, '#1A3434');
      grad.addColorStop(1, '#122224');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Soft upper-atmosphere Mana glow behind cloud sea
      const sunX = Math.floor(w * 0.28);
      const sunY = 48;
      const glow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 84);
      glow.addColorStop(0, 'rgba(186, 230, 253, 0.24)');
      glow.addColorStop(0.5, 'rgba(134, 239, 172, 0.10)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(sunX - 84, sunY - 84, 168, 168);

      // High cloud deck separating sky islands from polluted surface
      ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
      for (let cx = 0; cx < w; cx += 92) {
        const cy = 54 + ((cx * 13) % 16);
        ctx.fillRect(cx, cy, 74, 7);
        ctx.fillRect(cx + 14, cy - 4, 46, 4);
      }

      // Distant Floating Islands above clouds (Humanity's Sky Sanctuaries at +2.400 m)
      const islands = [
        { x: 96, y: 28, width: 76, depth: 26 },
        { x: 310, y: 40, width: 52, depth: 18 },
        { x: 545, y: 24, width: 92, depth: 30 },
        { x: 790, y: 38, width: 60, depth: 20 },
      ];
      for (const isl of islands) {
        // Tapered floating rock underside
        ctx.fillStyle = '#0F1B26';
        ctx.fillRect(isl.x, isl.y, isl.width, 7);
        ctx.fillRect(isl.x + 8, isl.y + 7, isl.width - 16, 7);
        ctx.fillRect(isl.x + 18, isl.y + 14, isl.width - 36, 7);
        ctx.fillRect(isl.x + Math.floor(isl.width * 0.4), isl.y + 21, Math.max(8, isl.width - 56), isl.depth - 18);

        // Sky-city towers atop the Floating Island
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(isl.x + 12, isl.y - 10, 8, 10);
        ctx.fillRect(isl.x + 24, isl.y - 16, 10, 16);
        ctx.fillRect(isl.x + 38, isl.y - 8, 12, 8);
        if (isl.width > 70) {
          ctx.fillRect(isl.x + 56, isl.y - 13, 8, 13);
        }

        // Subtle cyan Core glow underneath the floating island (hinting at Abyssal Core tech!)
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.fillRect(isl.x + Math.floor(isl.width * 0.35), isl.y + 10, Math.floor(isl.width * 0.3), 2);

        // Tiny warm city lights on top of the sky island
        ctx.fillStyle = '#FDE68A';
        ctx.fillRect(isl.x + 15, isl.y - 6, 2, 2);
        ctx.fillRect(isl.x + 28, isl.y - 11, 2, 2);
        ctx.fillRect(isl.x + 42, isl.y - 5, 2, 2);
      }

      // Distant ruined pre-war surface towers along horizon
      ctx.fillStyle = '#0E1C20';
      for (let sx = 40; sx < w; sx += 155) {
        const sh = 74 + ((sx * 17) % 52);
        ctx.fillRect(sx, h - sh, 24, sh);
        ctx.fillRect(sx + 5, h - sh - 18, 14, 18);
        ctx.fillRect(sx + 9, h - sh - 30, 6, 12);
      }

      // Low surface Mana pollution mist band
      ctx.fillStyle = 'rgba(34, 197, 94, 0.14)';
      for (let cx = 0; cx < w; cx += 110) {
        ctx.fillRect(cx, 118 + (cx % 18), 88, 7);
      }
      return;
    }

    // ── STAGE 2 (-450 m) & STAGE 3 (-1.100 m): ENCLOSED UNDERGROUND CAVERN BACKWALL (NO SKY / NO MOON)
    const isDeep = theme === 'rift_scar';
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (!isDeep) {
      grad.addColorStop(0, '#070A10');
      grad.addColorStop(0.42, '#101824');
      grad.addColorStop(1, '#192231');
    } else {
      grad.addColorStop(0, '#07040F');
      grad.addColorStop(0.45, '#150B26');
      grad.addColorStop(1, '#231038');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Rock strata bands in the deep cavern wall
    ctx.fillStyle = isDeep ? 'rgba(46, 16, 101, 0.25)' : 'rgba(30, 41, 59, 0.32)';
    for (let y = 32; y < h; y += 34) {
      ctx.fillRect(0, y, w, 6);
    }

    // Distant subterranean rock ceiling + stalactite silhouettes
    ctx.fillStyle = isDeep ? '#0A0514' : '#0B1018';
    ctx.fillRect(0, 0, w, 34);
    for (let sx = 0; sx < w; sx += 34) {
      const sh = 18 + ((sx * 19) % 28);
      ctx.fillRect(sx, 34, 22, Math.floor(sh * 0.55));
      ctx.fillRect(sx + 5, 34 + Math.floor(sh * 0.55), 11, Math.ceil(sh * 0.45));
      ctx.fillRect(sx + 9, 34 + sh, 4, 8);
    }

    // Embedded glowing mineral / Mana seepage veins in cavern rock wall
    const veinColor = isDeep ? 'rgba(192, 132, 252, 0.34)' : 'rgba(56, 189, 248, 0.28)';
    ctx.fillStyle = veinColor;
    for (let vx = 36; vx < w; vx += 118) {
      const vy = 76 + ((vx * 13) % 85);
      ctx.fillRect(vx, vy, 2, 24);
      ctx.fillRect(vx + 2, vy + 10, 12, 2);
      ctx.fillRect(vx + 12, vy + 12, 2, 16);
      if (isDeep) {
        // Pulsing Abyssal crystal cluster on backwall
        ctx.fillStyle = 'rgba(244, 114, 182, 0.3)';
        ctx.fillRect(vx - 3, vy + 4, 3, 9);
        ctx.fillRect(vx + 14, vy + 18, 3, 11);
        ctx.fillStyle = veinColor;
      }
    }
  }

  private _drawMidFar(
    ctx: OffscreenCanvasRenderingContext2D,
    w: number,
    h: number,
    theme: ParallaxTheme
  ) {
    const rockCol =
      theme === 'ruins' ? '#0C171B' : theme === 'foundry' ? '#0E1520' : '#120820';
    const archCol =
      theme === 'ruins' ? '#14252B' : theme === 'foundry' ? '#1B2638' : '#1F1135';
    const accent =
      theme === 'ruins' ? '#4ADE80' : theme === 'foundry' ? '#38BDF8' : '#C084FC';

    // For subterranean stages, draw mid-distance cavern rock roof & hanging stalactites
    if (theme !== 'ruins') {
      ctx.fillStyle = rockCol;
      ctx.fillRect(0, 0, w, 24);
      for (let x = 0; x < w; x += 44) {
        const drop = 14 + ((x * 23) % 26);
        ctx.fillRect(x, 24, 24, Math.floor(drop * 0.55));
        ctx.fillRect(x + 6, 24 + Math.floor(drop * 0.55), 10, Math.ceil(drop * 0.45));
      }
    }

    // Lower ridges / subterranean floor crags
    ctx.fillStyle = rockCol;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 48) {
      const peak = 52 + ((x * 31) % 62);
      ctx.lineTo(x, h - peak);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Architectural structures matched to biome
    for (let ax = 30; ax < w; ax += 190) {
      ctx.fillStyle = archCol;
      if (theme === 'ruins') {
        // Broken surface ruins arches & hanging ancient bells
        ctx.fillRect(ax, h - 175, 16, 175);
        ctx.fillRect(ax + 86, h - 165, 16, 165);
        ctx.fillRect(ax - 4, h - 184, 110, 10);
        ctx.fillRect(ax + 14, h - 194, 74, 10);

        ctx.fillStyle = '#090B10';
        ctx.fillRect(ax + 50, h - 174, 2, 22);
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(ax + 42, h - 152, 18, 12);
        ctx.fillRect(ax + 39, h - 140, 24, 5);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.28;
        ctx.fillRect(ax + 40, h - 137, 22, 1);
        ctx.globalAlpha = 1;
      } else if (theme === 'foundry') {
        // Stage 2: Subterranean tunnel support ribs & Slayer Corps extractor pipes going floor-to-ceiling
        ctx.fillRect(ax, 22, 18, h - 22);
        ctx.fillRect(ax + 96, 22, 18, h - 22);
        ctx.fillRect(ax - 6, 36, 126, 14);
        ctx.fillRect(ax + 16, 50, 82, 8);
        // Horizontal Mana conduit pipe
        ctx.fillStyle = '#24344D';
        ctx.fillRect(ax + 18, 116, 78, 8);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.45;
        ctx.fillRect(ax + 22, 119, 70, 2);
        ctx.globalAlpha = 1;
      } else {
        // Stage 3: Deep Abyssal seal pillars & glowing chained monoliths reaching cavern roof
        ctx.fillRect(ax, 24, 18, h - 24);
        ctx.fillRect(ax + 92, 24, 18, h - 24);
        ctx.fillRect(ax - 4, 42, 118, 10);
        // Hero seal rune strip down pillar center
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.45;
        ctx.fillRect(ax + 7, 56, 4, 96);
        ctx.fillRect(ax + 99, 56, 4, 96);
        // Suspended ancient seal chain across cavern
        ctx.fillStyle = '#3B1C63';
        ctx.globalAlpha = 0.7;
        for (let cx = ax + 22; cx < ax + 88; cx += 8) {
          ctx.fillRect(cx, 72 + Math.round(Math.sin((cx - ax) * 0.06) * 8), 5, 3);
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  private _drawMidNear(
    ctx: OffscreenCanvasRenderingContext2D,
    w: number,
    h: number,
    theme: ParallaxTheme
  ) {
    const pillarCol =
      theme === 'ruins' ? '#17262B' : theme === 'foundry' ? '#1B2434' : '#211138';
    const pillarHi =
      theme === 'ruins' ? '#233A40' : theme === 'foundry' ? '#2B3B54' : '#381D5E';
    const glow =
      theme === 'ruins' ? '#4ADE80' : theme === 'foundry' ? '#38BDF8' : '#C084FC';

    for (let px = 44; px < w; px += 220) {
      // Foreground pillar (reaches full roof underground, broken spire on surface)
      const pillarTop = theme === 'ruins' ? h - 168 : 16;
      const pillarH = h - pillarTop;
      ctx.fillStyle = pillarCol;
      ctx.fillRect(px, pillarTop, 22, pillarH);
      ctx.fillRect(px - 6, pillarTop - 4, 34, 8);
      ctx.fillRect(px - 4, h - 14, 30, 14);
      ctx.fillStyle = pillarHi;
      ctx.fillRect(px + 2, pillarTop, 4, pillarH);

      // Hanging lantern (from upper arch/roof)
      ctx.fillStyle = '#1E2430';
      for (let cy = 14; cy < 96; cy += 6) {
        ctx.fillRect(px + 98, cy, 2, 4);
      }
      ctx.fillStyle = '#0F131A';
      ctx.fillRect(px + 94, 96, 10, 12);
      ctx.fillStyle = glow;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(px + 96, 99, 6, 6);
      ctx.globalAlpha = 0.14;
      ctx.beginPath();
      ctx.arc(px + 99, 102, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      if (theme === 'ruins') {
        // Surface moss & weathered vines
        ctx.fillStyle = '#166534';
        ctx.fillRect(px - 4, pillarTop + 4, 5, 22);
        ctx.fillRect(px + 18, pillarTop + 4, 4, 34);
        ctx.fillStyle = '#22C55E';
        ctx.fillRect(px + 19, pillarTop + 8, 2, 16);
      } else if (theme === 'foundry') {
        // Subterranean tunnel mining pipe & glowing Mana extractor leak
        ctx.fillStyle = '#2B3A4E';
        ctx.fillRect(px + 126, h - 92, 68, 8);
        ctx.fillStyle = '#38BDF8';
        ctx.globalAlpha = 0.35;
        ctx.fillRect(px + 148, h - 84, 5, 44);
        ctx.fillStyle = '#E0F2FE';
        ctx.fillRect(px + 150, h - 84, 1, 44);
        ctx.globalAlpha = 1;
      } else {
        // Abyssal Dragon crystal cluster erupting from deep cavern base
        ctx.fillStyle = '#7E22CE';
        ctx.fillRect(px + 132, h - 42, 8, 30);
        ctx.fillRect(px + 142, h - 56, 10, 44);
        ctx.fillRect(px + 154, h - 34, 7, 22);
        ctx.fillStyle = '#E9D5FF';
        ctx.globalAlpha = 0.65;
        ctx.fillRect(px + 145, h - 52, 2, 26);
        ctx.globalAlpha = 1;
      }
    }

    // Layered ground haze
    ctx.fillStyle =
      theme === 'ruins'
        ? 'rgba(74, 222, 128, 0.06)'
        : theme === 'foundry'
          ? 'rgba(56, 189, 248, 0.055)'
          : 'rgba(192, 132, 252, 0.065)';
    ctx.fillRect(0, h - 30, w, 30);
    ctx.fillStyle = 'rgba(11, 13, 20, 0.28)';
    ctx.fillRect(0, h - 12, w, 12);
  }
}
