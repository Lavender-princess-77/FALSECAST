import { DominoChain, LevelId, WeatherType, WorldState } from './types';

export interface InteractableHitbox {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
}

export interface RenderSceneParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  timeMs: number;
  actualWeather: WeatherType;
  worldState: WorldState;
  levelId: LevelId | null; // null = menu/background showcase
  isFestivalEnding?: boolean;
  hoveredTargetId?: string | null;
  selectedTargetId?: string | null;
  relevantTargetIds?: string[];
  investigatedIds?: Set<string>;
  activeDomino?: { chain: DominoChain; activeStepIndex: number } | null;
  animState: RendererAnimState;
}

export interface RendererAnimState {
  cartProgress: number; // 0 = waiting at bottom of lane, 1 = delivered at bakery
  boatProgress: number; // 0 = offshore, 0.45 = outer channel, 1 = docked at pier
  skiffShift: number; // 0 = blocking pier slip, 1 = lashed aside
  beaconAngle: number;
  npcPositions: Record<string, { gx: number; gy: number }>;
  particles: WeatherParticle[];
  hitboxes: InteractableHitbox[];
  lastTimeMs: number;
}

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

export function createInitialAnimState(worldState: WorldState): RendererAnimState {
  const particles: WeatherParticle[] = [];
  for (let i = 0; i < 110; i++) {
    particles.push({
      x: Math.random(),
      y: Math.random(),
      vx: 0.25 + Math.random() * 0.35,
      vy: 0.65 + Math.random() * 0.45,
      size: 2 + Math.random() * 3,
      alpha: 0.35 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    });
  }

  return {
    cartProgress: worldState.cartState === 'delivered' ? 1 : 0,
    boatProgress:
      worldState.boatState === 'docked' || worldState.boatState === 'harbour_ready_depart'
        ? 1
        : worldState.boatState === 'waiting_channel'
        ? 0.44
        : 0,
    skiffShift: worldState.harbourSlipClear ? 1 : 0,
    beaconAngle: 0.6,
    npcPositions: {
      vendor: { gx: 5.7, gy: 4.1 },
      driver: { gx: 6.1, gy: 5.7 },
      keeper: { gx: 2.1, gy: 7.4 },
      gardener: { gx: 10.1, gy: 3.1 },
      camille: { gx: 8.4, gy: 5.9 },
      elena: { gx: 9.85, gy: 2.9 },
      linnea: { gx: 9.3, gy: 1.95 },
      tomas: { gx: 11.75, gy: 3.05 },
    },
    particles,
    hitboxes: [],
    lastTimeMs: 0,
  };
}

const TILE_W = 62;
const TILE_H = 31;

function isoToScreen(gx: number, gy: number, originX: number, originY: number, scale: number) {
  return {
    x: originX + (gx - gy) * (TILE_W / 2) * scale,
    y: originY + (gx + gy) * (TILE_H / 2) * scale,
  };
}

function drawIsoDiamond(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  w: number,
  h: number,
  originX: number,
  originY: number,
  scale: number,
  fill: string,
  stroke?: string,
  lineWidth = 1
) {
  const p0 = isoToScreen(gx, gy, originX, originY, scale);
  const p1 = isoToScreen(gx + w, gy, originX, originY, scale);
  const p2 = isoToScreen(gx + w, gy + h, originX, originY, scale);
  const p3 = isoToScreen(gx, gy + h, originX, originY, scale);

  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawIsoBox(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  w: number,
  d: number,
  heightPx: number,
  originX: number,
  originY: number,
  scale: number,
  topColor: string,
  leftColor: string,
  rightColor: string,
  outline = '#364454',
  withShadow = false
) {
  if (withShadow) {
    drawIsoDiamond(
      ctx,
      gx + 0.12,
      gy + 0.14,
      w,
      d,
      originX,
      originY,
      scale,
      'rgba(29, 45, 62, 0.14)'
    );
  }

  const h = heightPx * scale;
  const p0 = isoToScreen(gx, gy, originX, originY, scale);
  const p1 = isoToScreen(gx + w, gy, originX, originY, scale);
  const p2 = isoToScreen(gx + w, gy + d, originX, originY, scale);
  const p3 = isoToScreen(gx, gy + d, originX, originY, scale);

  // Left face
  ctx.beginPath();
  ctx.moveTo(p3.x, p3.y - h);
  ctx.lineTo(p2.x, p2.y - h);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.fillStyle = leftColor;
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(0.8, 1.15 * scale);
  ctx.stroke();

  // Right face
  ctx.beginPath();
  ctx.moveTo(p2.x, p2.y - h);
  ctx.lineTo(p1.x, p1.y - h);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.closePath();
  ctx.fillStyle = rightColor;
  ctx.fill();
  ctx.stroke();

  // Top face
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y - h);
  ctx.lineTo(p1.x, p1.y - h);
  ctx.lineTo(p2.x, p2.y - h);
  ctx.lineTo(p3.x, p3.y - h);
  ctx.closePath();
  ctx.fillStyle = topColor;
  ctx.fill();
  ctx.stroke();
}

function drawPitchedRoof(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  w: number,
  d: number,
  baseHeightPx: number,
  ridgeHeightPx: number,
  originX: number,
  originY: number,
  scale: number,
  frontSlopeColor: string,
  sideSlopeColor: string,
  gableColor: string,
  sagOffsetPx = 0
) {
  const bh = baseHeightPx * scale;
  const rh = (baseHeightPx + ridgeHeightPx) * scale;
  const p0 = isoToScreen(gx - 0.08, gy - 0.08, originX, originY, scale);
  const p1 = isoToScreen(gx + w + 0.08, gy - 0.08, originX, originY, scale);
  const p2 = isoToScreen(gx + w + 0.08, gy + d + 0.08, originX, originY, scale);
  const p3 = isoToScreen(gx - 0.08, gy + d + 0.08, originX, originY, scale);

  const ridgeLeft = isoToScreen(gx - 0.05, gy + d / 2, originX, originY, scale);
  const ridgeRight = isoToScreen(gx + w + 0.05, gy + d / 2, originX, originY, scale);

  ctx.strokeStyle = '#364454';
  ctx.lineWidth = Math.max(0.8, 1.15 * scale);

  // Back slope
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y - bh);
  ctx.lineTo(p1.x, p1.y - bh);
  ctx.lineTo(ridgeRight.x, ridgeRight.y - rh);
  ctx.lineTo(ridgeLeft.x, ridgeLeft.y - rh);
  ctx.closePath();
  ctx.fillStyle = sideSlopeColor;
  ctx.fill();
  ctx.stroke();

  // Gable
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y - bh);
  ctx.lineTo(p2.x, p2.y - bh + sagOffsetPx * scale);
  ctx.lineTo(ridgeRight.x, ridgeRight.y - rh);
  ctx.closePath();
  ctx.fillStyle = gableColor;
  ctx.fill();
  ctx.stroke();

  // Front slope
  ctx.beginPath();
  ctx.moveTo(p3.x, p3.y - bh);
  ctx.lineTo(p2.x, p2.y - bh + sagOffsetPx * scale);
  ctx.lineTo(ridgeRight.x, ridgeRight.y - rh);
  ctx.lineTo(ridgeLeft.x, ridgeLeft.y - rh);
  ctx.closePath();
  ctx.fillStyle = frontSlopeColor;
  ctx.fill();
  ctx.stroke();

  // Subtle roof ridge line highlight
  ctx.beginPath();
  ctx.moveTo(ridgeLeft.x, ridgeLeft.y - rh);
  ctx.lineTo(ridgeRight.x, ridgeRight.y - rh);
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.45)';
  ctx.lineWidth = Math.max(0.8, 1.4 * scale);
  ctx.stroke();
}

function drawWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  skewY: number,
  glow: boolean,
  withShutters = false,
  shutterColor = '#57A7B3',
  eveningGlow = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.transform(1, skewY, 0, 1, 0, 0);

  if (eveningGlow && glow) {
    const wg = ctx.createRadialGradient(0, 0, 1, 0, 0, Math.max(w, h) * 1.45);
    wg.addColorStop(0, 'rgba(255, 224, 125, 0.52)');
    wg.addColorStop(1, 'rgba(255, 224, 125, 0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(w, h) * 1.45, 0, Math.PI * 2);
    ctx.fill();
  }

  if (withShutters) {
    ctx.fillStyle = shutterColor;
    ctx.strokeStyle = '#364454';
    ctx.lineWidth = 0.8;
    ctx.fillRect(-w / 2 - w * 0.34, -h / 2, w * 0.3, h);
    ctx.strokeRect(-w / 2 - w * 0.34, -h / 2, w * 0.3, h);
    ctx.fillRect(w / 2 + w * 0.04, -h / 2, w * 0.3, h);
    ctx.strokeRect(w / 2 + w * 0.04, -h / 2, w * 0.3, h);
  }

  ctx.fillStyle = glow ? (eveningGlow ? '#FFD86B' : '#FFE57F') : '#8ECAE6';
  ctx.strokeStyle = '#364454';
  ctx.lineWidth = 1;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.beginPath();
  ctx.moveTo(0, -h / 2);
  ctx.lineTo(0, h / 2);
  ctx.moveTo(-w / 2, 0);
  ctx.lineTo(w / 2, 0);
  ctx.strokeStyle = 'rgba(54, 68, 84, 0.45)';
  ctx.stroke();
  ctx.restore();
}

export function renderBellwetherBay({
  ctx,
  width,
  height,
  timeMs,
  actualWeather,
  worldState,
  levelId,
  isFestivalEnding = false,
  hoveredTargetId = null,
  selectedTargetId = null,
  relevantTargetIds = [],
  investigatedIds,
  activeDomino = null,
  animState,
}: RenderSceneParams): {
  cartFinishedNow: boolean;
  boatFinishedNow: boolean;
} {
  let cartFinishedNow = false;
  let boatFinishedNow = false;

  const dt =
    animState.lastTimeMs > 0 ? Math.min(0.05, (timeMs - animState.lastTimeMs) / 1000) : 0.016;
  animState.lastTimeMs = timeMs;

  // Smooth object animations
  if (worldState.cartState === 'moving') {
    animState.cartProgress = Math.min(1, animState.cartProgress + dt * 0.58);
    if (animState.cartProgress >= 1) {
      cartFinishedNow = true;
    }
  } else if (worldState.cartState === 'waiting') {
    animState.cartProgress = 0;
  } else if (worldState.cartState === 'delivered') {
    animState.cartProgress = 1;
  }

  const boatTarget =
    worldState.boatState === 'docked' || worldState.boatState === 'harbour_ready_depart'
      ? 1
      : worldState.boatState === 'sailing'
      ? 1
      : worldState.boatState === 'waiting_channel'
      ? 0.44
      : 0;

  if (worldState.boatState === 'sailing') {
    animState.boatProgress = Math.min(1, animState.boatProgress + dt * 0.46);
    if (animState.boatProgress >= 1) {
      boatFinishedNow = true;
    }
  } else {
    animState.boatProgress += (boatTarget - animState.boatProgress) * Math.min(1, dt * 3.2);
  }

  const skiffTarget = worldState.harbourSlipClear ? 1 : 0;
  animState.skiffShift += (skiffTarget - animState.skiffShift) * Math.min(1, dt * 3.8);

  if (worldState.beaconActive || isFestivalEnding) {
    animState.beaconAngle = (animState.beaconAngle + dt * 0.9) % (Math.PI * 2);
  }

  // NPC walking targets
  const defaultTargets: Record<string, { gx: number; gy: number }> = isFestivalEnding
    ? {
        vendor: { gx: 8.35, gy: 5.05 },
        driver: { gx: 9.25, gy: 4.85 },
        keeper: { gx: 3.75, gy: 7.15 },
        gardener: { gx: 10.45, gy: 3.65 },
        camille: { gx: 8.9, gy: 5.65 },
        elena: { gx: 4.55, gy: 7.55 },
        linnea: { gx: 9.75, gy: 2.35 },
        tomas: { gx: 11.45, gy: 2.95 },
      }
    : {
        vendor:
          levelId === 1 && worldState.merchandiseState === 'sheltered'
            ? { gx: 4.9, gy: 3.6 }
            : levelId === 2 && worldState.harbourSlipClear
            ? { gx: 5.1, gy: 7.1 }
            : levelId === 2
            ? { gx: 4.5, gy: 6.9 }
            : levelId === 3 && worldState.bannersState === 'secured'
            ? { gx: 8.8, gy: 4.5 }
            : levelId === 3
            ? { gx: 9.0, gy: 4.8 }
            : { gx: 5.8, gy: 4.1 },
        driver: {
          gx: 6.1,
          gy: 5.7 - animState.cartProgress * 3.1,
        },
        keeper:
          worldState.beaconActive
            ? { gx: 1.9, gy: 7.4 }
            : { gx: 2.3, gy: 7.1 },
        gardener:
          worldState.plantsState === 'in_greenhouse'
            ? { gx: 11.2, gy: 2.2 }
            : { gx: 10.1, gy: 3.1 },
        camille:
          worldState.seatingState === 'arranged'
            ? { gx: 9.0, gy: 5.8 }
            : { gx: 8.3, gy: 6.0 },
        elena:
          worldState.waterChannelState === 'filled'
            ? { gx: 10.25, gy: 2.9 }
            : worldState.roofLouversState === 'closed'
            ? { gx: 11.45, gy: 2.85 }
            : { gx: 9.85, gy: 2.9 },
        linnea:
          worldState.bloomState === 'blooming'
            ? { gx: 9.5, gy: 1.95 }
            : { gx: 9.3, gy: 1.95 },
        tomas:
          worldState.heaterState === 'warming'
            ? { gx: 12.55, gy: 2.75 }
            : { gx: 11.75, gy: 3.05 },
      };

  Object.entries(defaultTargets).forEach(([id, tgt]) => {
    const cur = animState.npcPositions[id] || { ...tgt };
    const override = worldState.npcOverrides[id];
    const destGx = override?.targetGx ?? tgt.gx;
    const destGy = override?.targetGy ?? tgt.gy;
    cur.gx += (destGx - cur.gx) * Math.min(1, dt * 3.6);
    cur.gy += (destGy - cur.gy) * Math.min(1, dt * 3.6);
    animState.npcPositions[id] = cur;
  });

  // Compute responsive scale and center from the world bounding box
  const scaleX = Math.max(0.45, (width - 48) / 740);
  const scaleY = Math.max(0.45, (height - 40) / 405);
  const scale = Math.max(0.48, Math.min(1.65, Math.min(scaleX, scaleY)));
  const baseOriginX = width * 0.5 - 45 * scale;
  const originX =
    levelId === null && !isFestivalEnding && width >= 1024
      ? Math.min(width - 410 * scale, width * 0.6 - 45 * scale)
      : baseOriginX;
  const originY = height * 0.5 - 154 * scale;

  const windFactor = actualWeather === 'WIND' ? 2.6 : 1.0;
  const tSec = timeMs / 1000;

  const hitboxes: InteractableHitbox[] = [];
  const registerHitbox = (id: string, label: string, x: number, y: number, radius: number) => {
    hitboxes.push({ id, label, x, y, radius });
  };

  // 1. SKY BACKGROUND & DISTANT COASTLINE
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  if (isFestivalEnding) {
    skyGrad.addColorStop(0, '#101B33');
    skyGrad.addColorStop(0.42, '#22335A');
    skyGrad.addColorStop(0.75, '#4A4B74');
    skyGrad.addColorStop(1, '#C97B6D');
  } else if (actualWeather === 'RAIN') {
    skyGrad.addColorStop(0, '#8BA9C0');
    skyGrad.addColorStop(0.6, '#B4CEDF');
    skyGrad.addColorStop(1, '#D5E5EE');
  } else if (actualWeather === 'FOG') {
    skyGrad.addColorStop(0, '#C2D6DF');
    skyGrad.addColorStop(0.6, '#DAE7EC');
    skyGrad.addColorStop(1, '#EBF2F4');
  } else {
    skyGrad.addColorStop(0, '#90CDF2');
    skyGrad.addColorStop(0.55, '#C6E7F8');
    skyGrad.addColorStop(1, '#EFF6F8');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Distant atmospheric hills (background depth)
  ctx.save();
  ctx.fillStyle = isFestivalEnding
    ? 'rgba(20, 32, 56, 0.58)'
    : actualWeather === 'FOG'
    ? 'rgba(176, 198, 206, 0.45)'
    : 'rgba(128, 178, 185, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.36);
  ctx.quadraticCurveTo(width * 0.22, height * 0.24, width * 0.48, height * 0.34);
  ctx.quadraticCurveTo(width * 0.78, height * 0.22, width, height * 0.35);
  ctx.lineTo(width, height * 0.48);
  ctx.lineTo(0, height * 0.48);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Sun / Moon & Stars
  if (isFestivalEnding) {
    ctx.save();
    const moonX = width * 0.84;
    const moonY = height * 0.16;
    const moonHalo = ctx.createRadialGradient(moonX, moonY, 8 * scale, moonX, moonY, 82 * scale);
    moonHalo.addColorStop(0, 'rgba(255, 240, 190, 0.75)');
    moonHalo.addColorStop(0.4, 'rgba(255, 224, 150, 0.22)');
    moonHalo.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 82 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 243, 196, 0.96)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 24 * scale, 0, Math.PI * 2);
    ctx.fill();
    for (let s = 0; s < 38; s++) {
      const sx = ((s * 197 + 31) % 100) * 0.01 * width;
      const sy = ((s * 83 + 11) % 36) * 0.01 * height;
      const tw = 0.3 + 0.7 * Math.abs(Math.sin(tSec * 2.1 + s));
      ctx.fillStyle = `rgba(255, 248, 220, ${tw * 0.85})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (s % 4 === 0 ? 2.1 : 1.4) * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (actualWeather === 'SUNNY' || actualWeather === 'WIND') {
    ctx.save();
    const sunX = width * 0.13;
    const sunY = height * 0.14;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 8 * scale, sunX, sunY, 96 * scale);
    sunGlow.addColorStop(0, 'rgba(255, 242, 178, 0.95)');
    sunGlow.addColorStop(0.35, 'rgba(255, 229, 140, 0.36)');
    sunGlow.addColorStop(1, 'rgba(255, 229, 140, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 96 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Drifting clouds
  for (let c = 0; c < 6; c++) {
    const speed = (9 + c * 3.5) * (actualWeather === 'WIND' ? 2.5 : 1);
    const cx = ((c * 240 + tSec * speed) % (width + 260)) - 130;
    const cy = height * (0.07 + (c % 3) * 0.055);
    ctx.save();
    ctx.fillStyle = isFestivalEnding
      ? 'rgba(130, 140, 185, 0.16)'
      : actualWeather === 'RAIN'
      ? 'rgba(220, 232, 242, 0.65)'
      : 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(cx, cy, 20 * scale, 0, Math.PI * 2);
    ctx.arc(cx + 18 * scale, cy - 6 * scale, 25 * scale, 0, Math.PI * 2);
    ctx.arc(cx + 42 * scale, cy, 19 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. OCEAN & HARBOUR WATER BASE
  const seaTop = isoToScreen(0, 12, originX, originY, scale);
  const seaGrad = ctx.createLinearGradient(0, height * 0.33, 0, height);
  if (isFestivalEnding) {
    seaGrad.addColorStop(0, '#1B4460');
    seaGrad.addColorStop(0.5, '#13344C');
    seaGrad.addColorStop(1, '#0B2133');
  } else if (actualWeather === 'RAIN') {
    seaGrad.addColorStop(0, '#4B8AA1');
    seaGrad.addColorStop(1, '#33687E');
  } else {
    seaGrad.addColorStop(0, '#5EC0D4');
    seaGrad.addColorStop(0.45, '#46A5BC');
    seaGrad.addColorStop(1, '#2C86A3');
  }
  ctx.fillStyle = seaGrad;
  ctx.beginPath();
  ctx.moveTo(0, seaTop.y - 170 * scale);
  ctx.lineTo(width, seaTop.y - 170 * scale);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Lighter coastal shallows around harbour shore
  ctx.save();
  drawIsoDiamond(
    ctx,
    1.8,
    7.4,
    10.8,
    1.4,
    originX,
    originY,
    scale,
    isFestivalEnding ? 'rgba(56, 122, 148, 0.22)' : 'rgba(148, 226, 232, 0.28)'
  );
  ctx.restore();

  // Animated water ripples & seafoam
  ctx.save();
  ctx.strokeStyle = isFestivalEnding ? 'rgba(180, 220, 240, 0.22)' : 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1.5 * scale;
  for (let w = 0; w < 24; w++) {
    const gx = 0.4 + (w % 6) * 2.15;
    const gy = 8.1 + Math.floor(w / 6) * 0.92;
    const wp = isoToScreen(gx, gy, originX, originY, scale);
    const waveShift = Math.sin(tSec * 2.0 + w) * 6 * scale;
    ctx.beginPath();
    ctx.moveTo(wp.x - 14 * scale + waveShift, wp.y);
    ctx.quadraticCurveTo(wp.x + waveShift, wp.y - 3 * scale, wp.x + 14 * scale + waveShift, wp.y);
    ctx.stroke();
  }

  // Night Festival Water Reflections & Floating Harbour Paper Lanterns
  if (isFestivalEnding) {
    // Shimmering moonlight reflections on the right harbour water
    for (let r = 0; r < 9; r++) {
      const rx = width * 0.8 + Math.sin(tSec * 1.7 + r) * (6 + r * 1.2) * scale;
      const ry = height * 0.56 + r * 14 * scale;
      const rw = (22 - r * 1.1) * scale;
      ctx.fillStyle = `rgba(255, 232, 165, ${0.28 - r * 0.022})`;
      ctx.beginPath();
      ctx.ellipse(rx, ry, rw, 2.2 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pier, lighthouse, and boat warm reflections on water
    const reflectionSources = [
      { gx: 2.3, gy: 8.6, color: '255, 226, 130' },
      { gx: 4.3, gy: 9.2, color: '255, 198, 108' },
      { gx: 6.4, gy: 8.2, color: '255, 180, 120' },
      { gx: 8.8, gy: 7.9, color: '110, 225, 210' },
    ];
    reflectionSources.forEach((src, sIdx) => {
      const sp = isoToScreen(src.gx, src.gy, originX, originY, scale);
      for (let band = 0; band < 4; band++) {
        const shimmer = Math.sin(tSec * 2.4 + band * 1.1 + sIdx) * 4 * scale;
        ctx.fillStyle = `rgba(${src.color}, ${0.32 - band * 0.06})`;
        ctx.beginPath();
        ctx.ellipse(
          sp.x + shimmer,
          sp.y + band * 7 * scale,
          (14 - band * 2) * scale,
          2.2 * scale,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    });

    // Floating Paper Lanterns gently bobbing in the harbour cove
    const waterLanterns = [
      { gx: 2.9, gy: 9.5, color: '#FFD166' },
      { gx: 5.4, gy: 9.4, color: '#FF9F7A' },
      { gx: 6.7, gy: 8.9, color: '#FFE082' },
      { gx: 7.9, gy: 8.5, color: '#7EE8DF' },
      { gx: 9.3, gy: 8.2, color: '#FFD166' },
    ];
    waterLanterns.forEach((ln, idx) => {
      const lp = isoToScreen(ln.gx, ln.gy, originX, originY, scale);
      const bobX = Math.sin(tSec * 1.1 + idx * 1.7) * 3 * scale;
      const bobY = Math.cos(tSec * 1.8 + idx) * 1.8 * scale;
      const lx = lp.x + bobX;
      const ly = lp.y + bobY;

      // Water reflection below lantern
      ctx.fillStyle = 'rgba(255, 215, 120, 0.34)';
      ctx.beginPath();
      ctx.ellipse(lx, ly + 5 * scale, 6 * scale, 2 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Warm lantern halo
      const halo = ctx.createRadialGradient(lx, ly - 3 * scale, 1, lx, ly - 3 * scale, 14 * scale);
      halo.addColorStop(0, 'rgba(255, 226, 130, 0.85)');
      halo.addColorStop(1, 'rgba(255, 226, 130, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, ly - 3 * scale, 14 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Wooden lotus base + paper lantern body
      ctx.fillStyle = '#7A543E';
      ctx.fillRect(lx - 3.5 * scale, ly - 1 * scale, 7 * scale, 2 * scale);
      ctx.fillStyle = ln.color;
      ctx.strokeStyle = '#364454';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.roundRect(lx - 2.6 * scale, ly - 6 * scale, 5.2 * scale, 5 * scale, 1.5 * scale);
      ctx.fill();
      ctx.stroke();
    });

    // Decorative second festive sailboat anchored in outer bay
    const guestPos = isoToScreen(7.4, 9.75, originX, originY, scale);
    const guestBob = Math.sin(tSec * 1.7 + 0.5) * 2.2 * scale;
    ctx.save();
    ctx.translate(guestPos.x, guestPos.y + guestBob);
    ctx.fillStyle = 'rgba(255, 220, 140, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 10 * scale, 16 * scale, 3 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F6E9D8';
    ctx.strokeStyle = '#364454';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-13 * scale, -1 * scale);
    ctx.lineTo(13 * scale, -1 * scale);
    ctx.lineTo(8 * scale, 6 * scale);
    ctx.lineTo(-8 * scale, 6 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -1 * scale);
    ctx.lineTo(0, -22 * scale);
    ctx.stroke();
    ctx.fillStyle = '#FFE4A3';
    ctx.beginPath();
    ctx.moveTo(0, -21 * scale);
    ctx.lineTo(11 * scale, -8 * scale);
    ctx.lineTo(0, -6 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(9 * scale, -3 * scale, 2.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Gentle red-white channel buoy offshore
  const buoyPos = isoToScreen(1.25, 9.75, originX, originY, scale);
  const buoyBob = Math.sin(tSec * 2.1) * 2.2 * scale;
  ctx.fillStyle = '#E06D53';
  ctx.strokeStyle = '#364454';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(buoyPos.x, buoyPos.y + buoyBob, 4.2 * scale, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(buoyPos.x - 1 * scale, buoyPos.y - 7 * scale + buoyBob, 2 * scale, 5 * scale);
  ctx.restore();

  // 3. ISLAND LANDMASS & CLIFF SIDES
  const landColor =
    actualWeather === 'RAIN' ? '#92C397' : isFestivalEnding ? '#7BB184' : '#A9D6A4';
  const landAlt =
    actualWeather === 'RAIN' ? '#86B88C' : isFestivalEnding ? '#6EA378' : '#9ACA95';

  const cliffH = 20 * scale;
  const cLeft = isoToScreen(2, 7.5, originX, originY, scale);
  const cFront = isoToScreen(13, 7.5, originX, originY, scale);
  const cRight = isoToScreen(13, 0.5, originX, originY, scale);

  // Left-front cliff face + seafoam strip
  ctx.beginPath();
  ctx.moveTo(cLeft.x, cLeft.y);
  ctx.lineTo(cFront.x, cFront.y);
  ctx.lineTo(cFront.x, cFront.y + cliffH);
  ctx.lineTo(cLeft.x, cLeft.y + cliffH);
  ctx.closePath();
  ctx.fillStyle = '#D9C3A5';
  ctx.fill();
  ctx.strokeStyle = '#6E6354';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Seafoam along left cliff base
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2.2 * scale;
  ctx.beginPath();
  ctx.moveTo(cLeft.x, cLeft.y + cliffH + 2 * scale);
  ctx.lineTo(cFront.x, cFront.y + cliffH + 2 * scale);
  ctx.stroke();

  // Right-front cliff face
  ctx.beginPath();
  ctx.moveTo(cFront.x, cFront.y);
  ctx.lineTo(cRight.x, cRight.y);
  ctx.lineTo(cRight.x, cRight.y + cliffH);
  ctx.lineTo(cFront.x, cFront.y + cliffH);
  ctx.closePath();
  ctx.fillStyle = '#C4AD8E';
  ctx.fill();
  ctx.strokeStyle = '#6E6354';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Main island grass tiles
  for (let gx = 2; gx < 13; gx++) {
    for (let gy = 0.5; gy < 7.5; gy += 1) {
      const checker = (gx + Math.floor(gy)) % 2 === 0;
      drawIsoDiamond(
        ctx,
        gx,
        gy,
        1,
        1,
        originX,
        originY,
        scale,
        checker ? landColor : landAlt,
        'rgba(255,255,255,0.08)',
        0.5
      );
    }
  }

  // Lighthouse rocky promontory
  drawIsoBox(
    ctx,
    1.1,
    6.7,
    1.4,
    1.5,
    10,
    originX,
    originY,
    scale,
    '#BFC6B8',
    '#9CA397',
    '#858D80',
    '#575D53',
    true
  );

  // Sandy beach strip near harbour
  drawIsoDiamond(ctx, 2.5, 6.8, 3.8, 0.7, originX, originY, scale, '#F4DFB6');

  // 4. ROADS, DELIVERY LANE & FESTIVAL SQUARE PAVING
  const roadColor = actualWeather === 'RAIN' ? '#C4BCB0' : '#EAE0CF';
  const roadStroke = '#C9BCA7';

  // Coastal promenade
  drawIsoDiamond(ctx, 3.0, 5.6, 9.0, 0.9, originX, originY, scale, roadColor, roadStroke, 1);

  // Delivery lane
  drawIsoDiamond(ctx, 6.1, 2.1, 0.85, 3.6, originX, originY, scale, '#E5D5BF', '#BFA98B', 1);

  // Marketplace cobblestone pad
  drawIsoDiamond(ctx, 3.8, 2.9, 2.2, 2.1, originX, originY, scale, '#EBDAC7', '#CCB69E', 1);

  // Festival Square plaza
  drawIsoDiamond(ctx, 8.1, 3.3, 2.8, 2.3, originX, originY, scale, '#F1E5D3', '#CBB69C', 1.2);
  drawIsoDiamond(ctx, 8.9, 4.0, 1.2, 1.0, originX, originY, scale, '#FAD3C4', '#E3A691', 1);

  // Marked Outdoor Café Seating Zone
  drawIsoDiamond(
    ctx,
    8.4,
    5.25,
    1.85,
    0.8,
    originX,
    originY,
    scale,
    'rgba(255, 224, 178, 0.6)',
    '#E09F7D',
    1.3
  );

  // FLOODWATER PUDDLE & DRAINAGE CONTROL (Domino Rain Chain)
  if (worldState.drainageState !== 'drained') {
    const puddleAlpha = worldState.drainageState === 'covered' ? 0.55 : 0.35;
    drawIsoDiamond(
      ctx,
      8.55,
      3.35,
      1.75,
      1.25,
      originX,
      originY,
      scale,
      `rgba(86, 178, 212, ${puddleAlpha})`,
      'rgba(58, 134, 168, 0.65)',
      1.1
    );
    const rp = isoToScreen(9.42, 3.95, originX, originY, scale);
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.2 * scale;
    ctx.beginPath();
    ctx.ellipse(
      rp.x,
      rp.y,
      (12 + Math.sin(tSec * 2.6) * 2.5) * scale,
      (5 + Math.sin(tSec * 2.6) * 1) * scale,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();
  }

  // Stone Drainage Grate & Brass Control Wheel at (9.5, 3.5)
  if (worldState.plantsState === 'in_greenhouse' || worldState.drainageState !== 'covered') {
    const dp = isoToScreen(9.5, 3.5, originX, originY, scale);
    ctx.save();
    ctx.fillStyle = '#7E8D9B';
    ctx.strokeStyle = '#364454';
    ctx.lineWidth = 1.2 * scale;
    ctx.beginPath();
    ctx.ellipse(dp.x, dp.y, 11 * scale, 5.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = worldState.drainageState === 'drained' ? '#2A4356' : '#4E8CA6';
    ctx.beginPath();
    ctx.ellipse(dp.x, dp.y, 7 * scale, 3.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    // Brass valve stem & handwheel
    ctx.strokeStyle = '#5C4033';
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.moveTo(dp.x + 8 * scale, dp.y - 2 * scale);
    ctx.lineTo(dp.x + 8 * scale, dp.y - 12 * scale);
    ctx.stroke();
    ctx.strokeStyle = worldState.drainageState === 'drained' ? '#2A9D8F' : '#E59819';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.ellipse(dp.x + 8 * scale, dp.y - 13 * scale, 5.5 * scale, 2.5 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Harbour wooden pier + wooden pilings
  drawIsoBox(
    ctx,
    4.1,
    7.4,
    0.8,
    1.65,
    4,
    originX,
    originY,
    scale,
    '#D5A373',
    '#A9784C',
    '#8E623A',
    '#5C3D22'
  );
  // Pier mooring bollards & glowing festival pier lanterns
  [
    [4.15, 8.2],
    [4.15, 8.9],
    [4.85, 8.9],
  ].forEach(([bx, by]) => {
    const bp = isoToScreen(bx, by, originX, originY, scale);
    ctx.fillStyle = '#5C3D22';
    ctx.fillRect(bp.x - 2 * scale, bp.y - (isFestivalEnding ? 14 : 8) * scale, 4 * scale, (isFestivalEnding ? 11 : 5) * scale);
    if (isFestivalEnding) {
      const lg = ctx.createRadialGradient(bp.x, bp.y - 16 * scale, 1, bp.x, bp.y - 16 * scale, 16 * scale);
      lg.addColorStop(0, 'rgba(255, 224, 128, 0.92)');
      lg.addColorStop(1, 'rgba(255, 224, 128, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(bp.x, bp.y - 16 * scale, 16 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath();
      ctx.arc(bp.x, bp.y - 16 * scale, 3.2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // 5. COLLECT DEPTH-SORTED DRAWABLES
  interface Drawable {
    depth: number;
    draw: () => void;
  }
  const drawables: Drawable[] = [];

  // Picket fences helper
  const addFence = (gx0: number, gy0: number, gx1: number, gy1: number) => {
    drawables.push({
      depth: (gx0 + gx1) / 2 + (gy0 + gy1) / 2,
      draw: () => {
        const p0 = isoToScreen(gx0, gy0, originX, originY, scale);
        const p1 = isoToScreen(gx1, gy1, originX, originY, scale);
        ctx.strokeStyle = '#FFFDF7';
        ctx.lineWidth = 2 * scale;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y - 6 * scale);
        ctx.lineTo(p1.x, p1.y - 6 * scale);
        ctx.stroke();
        const posts = 5;
        for (let i = 0; i <= posts; i++) {
          const u = i / posts;
          const px = p0.x + (p1.x - p0.x) * u;
          const py = p0.y + (p1.y - p0.y) * u;
          ctx.fillStyle = '#FFFDF7';
          ctx.strokeStyle = '#6D7A86';
          ctx.lineWidth = 0.8;
          ctx.fillRect(px - 1.5 * scale, py - 9 * scale, 3 * scale, 9 * scale);
          ctx.strokeRect(px - 1.5 * scale, py - 9 * scale, 3 * scale, 9 * scale);
        }
      },
    });
  };
  addFence(9.8, 2.4, 11.0, 2.4);
  addFence(4.4, 2.35, 5.7, 2.35);

  // Trees
  const addTree = (gx: number, gy: number, treeScale = 1, kind: 'round' | 'pine' = 'round') => {
    drawables.push({
      depth: gx + gy,
      draw: () => {
        const p = isoToScreen(gx, gy, originX, originY, scale);
        const sway =
          Math.sin(tSec * 2.2 * windFactor + gx) * (actualWeather === 'WIND' ? 4.5 : 1.2) * scale;
        ctx.fillStyle = 'rgba(35, 55, 45, 0.2)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 12 * scale * treeScale, 6 * scale * treeScale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#8B5E3C';
        ctx.fillRect(
          p.x - 2.5 * scale,
          p.y - 16 * scale * treeScale,
          5 * scale,
          16 * scale * treeScale
        );

        if (kind === 'pine') {
          ctx.fillStyle = '#5B9868';
          ctx.strokeStyle = '#364454';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x + sway, p.y - 44 * scale * treeScale);
          ctx.lineTo(p.x + 13 * scale * treeScale, p.y - 14 * scale * treeScale);
          ctx.lineTo(p.x - 13 * scale * treeScale, p.y - 14 * scale * treeScale);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = '#70B477';
          ctx.strokeStyle = '#364454';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x + sway, p.y - 24 * scale * treeScale, 13 * scale * treeScale, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#92CE94';
          ctx.beginPath();
          ctx.arc(
            p.x - 3 * scale + sway,
            p.y - 27 * scale * treeScale,
            7 * scale * treeScale,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      },
    });
  };

  addTree(2.4, 3.2, 1.0, 'round');
  addTree(3.1, 4.9, 0.9, 'pine');
  addTree(5.8, 1.1, 0.95, 'round');
  addTree(9.6, 1.4, 1.05, 'pine');
  addTree(12.2, 3.6, 1.0, 'round');
  addTree(12.3, 6.7, 0.85, 'pine');
  addTree(7.1, 6.9, 0.9, 'round');

  // Streetlamps
  const lamps = [
    { gx: 3.6, gy: 5.5 },
    { gx: 7.4, gy: 5.5 },
    { gx: 10.9, gy: 5.5 },
    { gx: 8.2, gy: 3.3 },
  ];
  lamps.forEach((l) => {
    drawables.push({
      depth: l.gx + l.gy,
      draw: () => {
        const p = isoToScreen(l.gx, l.gy, originX, originY, scale);
        ctx.strokeStyle = '#364454';
        ctx.lineWidth = 2 * scale;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, p.y - 22 * scale);
        ctx.stroke();
        const lit = actualWeather === 'FOG' || actualWeather === 'RAIN' || isFestivalEnding;
        if (lit) {
          const glow = ctx.createRadialGradient(
            p.x,
            p.y - 24 * scale,
            1,
            p.x,
            p.y - 24 * scale,
            19 * scale
          );
          glow.addColorStop(0, 'rgba(255, 230, 128, 0.92)');
          glow.addColorStop(1, 'rgba(255, 230, 128, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y - 24 * scale, 19 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = lit ? '#FFE066' : '#F6E7C1';
        ctx.beginPath();
        ctx.arc(p.x, p.y - 24 * scale, 3.5 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      },
    });
  });

  // RADIO BROADCAST STATION
  drawables.push({
    depth: 2.5 + 1.4 + 1,
    draw: () => {
      drawIsoBox(
        ctx,
        2.5,
        1.2,
        1.4,
        1.2,
        28,
        originX,
        originY,
        scale,
        '#FDF4E7',
        '#F5E5D0',
        '#DEC8AE',
        '#364454',
        true
      );
      drawPitchedRoof(
        ctx,
        2.5,
        1.2,
        1.4,
        1.2,
        28,
        16,
        originX,
        originY,
        scale,
        '#E27D60',
        '#C9664C',
        '#EBCFB2'
      );
      const winPos = isoToScreen(3.15, 2.42, originX, originY, scale);
      drawWindow(ctx, winPos.x, winPos.y - 13 * scale, 10 * scale, 9 * scale, -0.45, true, true, '#2A9D8F', isFestivalEnding);

      const towerBase = isoToScreen(3.2, 1.75, originX, originY, scale);
      const topY = towerBase.y - 78 * scale;
      ctx.strokeStyle = '#364454';
      ctx.lineWidth = 1.7 * scale;
      ctx.beginPath();
      ctx.moveTo(towerBase.x - 6 * scale, towerBase.y - 42 * scale);
      ctx.lineTo(towerBase.x, topY);
      ctx.lineTo(towerBase.x + 6 * scale, towerBase.y - 42 * scale);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(towerBase.x - 4 * scale, towerBase.y - 52 * scale);
      ctx.lineTo(towerBase.x + 4 * scale, towerBase.y - 52 * scale);
      ctx.moveTo(towerBase.x - 2.5 * scale, towerBase.y - 64 * scale);
      ctx.lineTo(towerBase.x + 2.5 * scale, towerBase.y - 64 * scale);
      ctx.stroke();

      ctx.fillStyle = '#FF6F61';
      ctx.beginPath();
      ctx.arc(towerBase.x, topY, 3.8 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Rotating anemometer crossbar showing real coastal wind speed
      const vaneAngle = tSec * (actualWeather === 'WIND' ? 7.5 : 1.6);
      const vx = Math.cos(vaneAngle) * 7 * scale;
      const vy = Math.sin(vaneAngle) * 2.6 * scale;
      ctx.strokeStyle = '#364454';
      ctx.lineWidth = 1.2 * scale;
      ctx.beginPath();
      ctx.moveTo(towerBase.x - vx, topY - 5 * scale - vy);
      ctx.lineTo(towerBase.x + vx, topY - 5 * scale + vy);
      ctx.stroke();

      const elapsedSinceBroadcast = (timeMs - worldState.broadcastPulseAt) / 1000;
      if (worldState.broadcastPulseAt > 0 && elapsedSinceBroadcast < 2.6) {
        for (let r = 0; r < 4; r++) {
          const prog = (elapsedSinceBroadcast * 0.85 - r * 0.22) % 1;
          if (prog > 0 && prog < 1) {
            ctx.save();
            ctx.strokeStyle = `rgba(38, 166, 154, ${(1 - prog) * 0.9})`;
            ctx.lineWidth = 2.6 * scale;
            ctx.beginPath();
            ctx.arc(towerBase.x, topY, (10 + prog * 78) * scale, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      if (levelId !== null) {
        registerHitbox('station', 'Broadcast Tower', towerBase.x, towerBase.y - 36 * scale, 26 * scale);
      }
    },
  });

  // COASTAL HOUSE 1
  drawables.push({
    depth: 4.5 + 1.2 + 1,
    draw: () => {
      drawIsoBox(
        ctx,
        4.5,
        1.1,
        1.2,
        1.1,
        24,
        originX,
        originY,
        scale,
        '#FFE4D6',
        '#F7CFC0',
        '#DFB2A2',
        '#364454',
        true
      );
      drawPitchedRoof(
        ctx,
        4.5,
        1.1,
        1.2,
        1.1,
        24,
        14,
        originX,
        originY,
        scale,
        '#D96B52',
        '#BE5740',
        '#F7CFC0'
      );
      const w = isoToScreen(5.05, 2.22, originX, originY, scale);
      drawWindow(ctx, w.x, w.y - 12 * scale, 9 * scale, 8 * scale, -0.45, true, true, '#62B6CB', isFestivalEnding);
    },
  });

  // BAKERY
  drawables.push({
    depth: 7.2 + 1.3 + 1.2,
    draw: () => {
      drawIsoBox(
        ctx,
        7.1,
        1.1,
        1.7,
        1.3,
        30,
        originX,
        originY,
        scale,
        '#FFF4DC',
        '#FBE6C2',
        '#E4C99F',
        '#364454',
        true
      );
      drawPitchedRoof(
        ctx,
        7.1,
        1.1,
        1.7,
        1.3,
        30,
        16,
        originX,
        originY,
        scale,
        '#E07A5F',
        '#C56349',
        '#FBE6C2'
      );
      const door = isoToScreen(7.08, 1.95, originX, originY, scale);
      ctx.fillStyle = '#9C5B38';
      ctx.fillRect(door.x - 4 * scale, door.y - 15 * scale, 8 * scale, 15 * scale);
      const bWin = isoToScreen(7.9, 2.42, originX, originY, scale);
      drawWindow(ctx, bWin.x, bWin.y - 14 * scale, 14 * scale, 10 * scale, -0.45, true, true, '#E07A5F', isFestivalEnding);
      const ch = isoToScreen(8.3, 1.4, originX, originY, scale);
      ctx.fillStyle = '#B85D43';
      ctx.fillRect(ch.x - 3 * scale, ch.y - 52 * scale, 6 * scale, 14 * scale);
      for (let p = 0; p < 3; p++) {
        const sp = (tSec * 0.6 + p * 0.33) % 1;
        ctx.fillStyle = `rgba(255, 250, 240, ${(1 - sp) * 0.55})`;
        ctx.beginPath();
        ctx.arc(
          ch.x + Math.sin(tSec + p) * 4 * scale + (actualWeather === 'WIND' ? sp * 18 * scale : 0),
          ch.y - (55 + sp * 22) * scale,
          (3 + sp * 4) * scale,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    },
  });

  // GARDEN & GLASS GREENHOUSE (Enhanced for Level 4: The Glasshouse Mystery)
  drawables.push({
    depth: 10.6 + 1.2 + 1.4,
    draw: () => {
      // Garden soil / plant bed patch
      drawIsoDiamond(ctx, 9.8, 1.1, 1.2, 1.3, originX, originY, scale, '#7BB67D', '#5F9361', 1);

      // Level 4 Water Channel Trough leading from exterior gutter into Glasshouse & Boiler
      if (levelId === 4) {
        const wcStart = isoToScreen(10.1, 2.5, originX, originY, scale);
        const wcEnd = isoToScreen(11.1, 2.05, originX, originY, scale);
        const isFilled = worldState.waterChannelState === 'filled';
        ctx.save();
        ctx.strokeStyle = '#5E6B78';
        ctx.lineWidth = 6 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(wcStart.x, wcStart.y);
        ctx.lineTo(wcEnd.x, wcEnd.y);
        ctx.stroke();

        ctx.strokeStyle = isFilled ? '#4DB8D9' : '#B8AEA0';
        ctx.lineWidth = 3.2 * scale;
        ctx.beginPath();
        ctx.moveTo(wcStart.x, wcStart.y);
        ctx.lineTo(wcEnd.x, wcEnd.y);
        ctx.stroke();
        ctx.restore();

        const wcCenter = isoToScreen(10.5, 2.35, originX, originY, scale);
        registerHitbox('water_channel', 'Glasshouse Water Channels', wcCenter.x, wcCenter.y - 3 * scale, 22 * scale);

        // Rare Nighttime Moonflower Plant Beds
        const bedCenter = isoToScreen(10.35, 1.7, originX, originY, scale);
        const blooming = worldState.bloomState === 'blooming';
        for (let b = -1; b <= 1; b++) {
          const bx = bedCenter.x + b * 8 * scale;
          const by = bedCenter.y + (b % 2) * 3 * scale;
          ctx.fillStyle = '#3E7A56';
          ctx.beginPath();
          ctx.arc(bx, by - 4 * scale, 5.5 * scale, 0, Math.PI * 2);
          ctx.fill();

          if (blooming) {
            const glow = ctx.createRadialGradient(bx, by - 8 * scale, 1, bx, by - 8 * scale, 14 * scale);
            glow.addColorStop(0, 'rgba(255, 246, 178, 0.95)');
            glow.addColorStop(1, 'rgba(255, 246, 178, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(bx, by - 8 * scale, 14 * scale, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#FFFDF0';
            ctx.strokeStyle = '#E5B84B';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(bx, by - 8 * scale, 4.2 * scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillStyle = '#9DB8CF';
            ctx.beginPath();
            ctx.arc(bx, by - 7 * scale, 2.4 * scale, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        registerHitbox('plant_beds', 'Moonflower Plant Beds', bedCenter.x, bedCenter.y - 6 * scale, 24 * scale);
      }

      const glassTint =
        levelId === 4 && worldState.heaterState === 'warming'
          ? 'rgba(218, 245, 232, 0.78)'
          : 'rgba(186, 232, 240, 0.72)';

      drawIsoBox(
        ctx,
        11.0,
        1.1,
        1.5,
        1.3,
        24,
        originX,
        originY,
        scale,
        glassTint,
        'rgba(164, 222, 234, 0.65)',
        'rgba(136, 202, 218, 0.65)',
        '#4C7A82',
        true
      );

      // Canvas Shade Curtains along glasshouse walls in Level 4
      if (levelId === 4 && worldState.ventShadeState === 'drawn') {
        const s0 = isoToScreen(11.02, 2.38, originX, originY, scale);
        const s1 = isoToScreen(12.48, 2.38, originX, originY, scale);
        ctx.save();
        ctx.fillStyle = 'rgba(128, 108, 92, 0.85)';
        ctx.strokeStyle = '#4A3B32';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(s0.x, s0.y - 22 * scale);
        ctx.lineTo(s1.x, s1.y - 22 * scale);
        ctx.lineTo(s1.x, s1.y - 4 * scale);
        ctx.lineTo(s0.x, s0.y - 4 * scale);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      drawPitchedRoof(
        ctx,
        11.0,
        1.1,
        1.5,
        1.3,
        24,
        14,
        originX,
        originY,
        scale,
        'rgba(205, 242, 248, 0.78)',
        'rgba(170, 225, 236, 0.7)',
        'rgba(235, 250, 252, 0.85)'
      );

      // Level 4 Hinged Glass Roof Louvers, Ventilation Pulley & Copper Boiler Heater
      if (levelId === 4) {
        const roofCenter = isoToScreen(11.75, 1.75, originX, originY, scale);
        const louversOpen = worldState.roofLouversState === 'open';
        ctx.save();
        ctx.strokeStyle = '#364454';
        ctx.fillStyle = louversOpen ? 'rgba(255, 224, 130, 0.85)' : 'rgba(150, 218, 232, 0.9)';
        ctx.lineWidth = 1.4 * scale;
        const tiltY = louversOpen ? -40 * scale : -33 * scale;
        ctx.beginPath();
        ctx.rect(roofCenter.x - 10 * scale, roofCenter.y + tiltY, 20 * scale, 5 * scale);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        registerHitbox('roof_louvers', 'Glass Roof Louvers', roofCenter.x, roofCenter.y - 34 * scale, 23 * scale);

        // Ventilation / Shade Lever Box
        const ventPos = isoToScreen(11.2, 2.45, originX, originY, scale);
        ctx.fillStyle = worldState.ventShadeState === 'open' ? '#2A9D8F' : '#D97706';
        ctx.strokeStyle = '#364454';
        ctx.lineWidth = 1.2 * scale;
        ctx.fillRect(ventPos.x - 4 * scale, ventPos.y - 14 * scale, 8 * scale, 12 * scale);
        ctx.strokeRect(ventPos.x - 4 * scale, ventPos.y - 14 * scale, 8 * scale, 12 * scale);
        registerHitbox('ventilation', 'Ventilation & Shades', ventPos.x, ventPos.y - 10 * scale, 21 * scale);

        // Copper Boiler / Heating Equipment
        const heatPos = isoToScreen(12.55, 2.15, originX, originY, scale);
        ctx.fillStyle = '#C97B4B';
        ctx.strokeStyle = '#364454';
        ctx.lineWidth = 1.2 * scale;
        ctx.beginPath();
        ctx.roundRect(heatPos.x - 6 * scale, heatPos.y - 18 * scale, 12 * scale, 16 * scale, 3 * scale);
        ctx.fill();
        ctx.stroke();
        // Boiler firebox / gauge light
        ctx.fillStyle =
          worldState.heaterState === 'warming'
            ? '#FF8A3D'
            : worldState.heaterState === 'primed'
            ? '#4ECDC4'
            : '#52657A';
        ctx.beginPath();
        ctx.arc(heatPos.x, heatPos.y - 8 * scale, 3 * scale, 0, Math.PI * 2);
        ctx.fill();
        if (worldState.heaterState === 'warming') {
          for (let sp = 0; sp < 3; sp++) {
            const p = (tSec * 0.8 + sp * 0.33) % 1;
            ctx.fillStyle = `rgba(255, 255, 255, ${(1 - p) * 0.7})`;
            ctx.beginPath();
            ctx.arc(heatPos.x + Math.sin(tSec + sp) * 3 * scale, heatPos.y - (21 + p * 16) * scale, (2.5 + p * 3) * scale, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        registerHitbox('heater', 'Copper Heating Boiler', heatPos.x, heatPos.y - 10 * scale, 22 * scale);
      }

      if (worldState.plantsState === 'in_greenhouse' && levelId !== 4) {
        const gp = isoToScreen(11.6, 1.9, originX, originY, scale);
        for (let k = -1; k <= 1; k++) {
          ctx.fillStyle = '#D97B59';
          ctx.fillRect(gp.x + k * 9 * scale - 3 * scale, gp.y - 6 * scale, 6 * scale, 5 * scale);
          ctx.fillStyle = '#4E9F68';
          ctx.beginPath();
          ctx.arc(gp.x + k * 9 * scale, gp.y - 10 * scale, 5 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
  });

  // MARKETPLACE & COVERED SHELTER AWNING (with loose vs anchored visual!)
  drawables.push({
    depth: 3.9 + 3.1 + 1.2,
    draw: () => {
      const sw = 1.4;
      const sd = 1.1;
      const sx = 4.1;
      const sy = 2.9;

      // Posts
      [
        [sx, sy],
        [sx + sw, sy],
        [sx + sw, sy + sd],
        [sx, sy + sd],
      ].forEach(([px, py]) => {
        const pt = isoToScreen(px, py, originX, originY, scale);
        ctx.strokeStyle = '#6E4F3A';
        ctx.lineWidth = 2.2 * scale;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x, pt.y - 22 * scale);
        ctx.stroke();
      });

      if (worldState.merchandiseState === 'sheltered') {
        drawIsoBox(
          ctx,
          4.4,
          3.2,
          0.45,
          0.45,
          10,
          originX,
          originY,
          scale,
          '#E3B076',
          '#C8935A',
          '#AA7946'
        );
        drawIsoBox(
          ctx,
          4.9,
          3.3,
          0.4,
          0.4,
          8,
          originX,
          originY,
          scale,
          '#E88B72',
          '#CF735B',
          '#B45D47'
        );
      }

      // Awning roof sags when unsecured!
      const wobble = !worldState.marketAwningSecured
        ? 4.5 + Math.sin(tSec * 4.5) * 1.8
        : 0;

      drawPitchedRoof(
        ctx,
        sx,
        sy,
        sw,
        sd,
        20,
        10,
        originX,
        originY,
        scale,
        worldState.marketAwningSecured ? '#FF8A75' : '#F4A698',
        '#F7C59F',
        '#FFF3E2',
        wobble
      );

      // Loose flapping banner line vs secured banners
      const bannerLoose = worldState.bannersState === 'loose_blocking' || !worldState.marketAwningSecured;
      const bannerLeft = isoToScreen(sx + 0.1, sy + sd + 0.05, originX, originY, scale);
      const bannerRight = isoToScreen(sx + sw, sy + sd + 0.05, originX, originY, scale);
      const bSag = bannerLoose ? 11 * scale + Math.sin(tSec * 4.8) * 3.5 * scale : 2.5 * scale;
      ctx.strokeStyle = '#5C4033';
      ctx.lineWidth = 1.4 * scale;
      ctx.beginPath();
      ctx.moveTo(bannerLeft.x, bannerLeft.y - 19 * scale);
      ctx.quadraticCurveTo(
        (bannerLeft.x + bannerRight.x) / 2,
        (bannerLeft.y + bannerRight.y) / 2 - 19 * scale + bSag,
        bannerRight.x,
        bannerRight.y - 19 * scale
      );
      ctx.stroke();
      const bColors = ['#FF7F6B', '#FFD166', '#4ECDC4', '#E06D53'];
      for (let bi = 1; bi <= 4; bi++) {
        const u = bi / 5;
        const midBx = (bannerLeft.x + bannerRight.x) / 2;
        const midBy = (bannerLeft.y + bannerRight.y) / 2 - 19 * scale + bSag;
        const fx = (1 - u) * (1 - u) * bannerLeft.x + 2 * (1 - u) * u * midBx + u * u * bannerRight.x;
        const fy =
          (1 - u) * (1 - u) * (bannerLeft.y - 19 * scale) +
          2 * (1 - u) * u * midBy +
          u * u * (bannerRight.y - 19 * scale);
        ctx.fillStyle = bColors[bi % bColors.length];
        ctx.beginPath();
        ctx.moveTo(fx - 3 * scale, fy);
        ctx.lineTo(fx + 3 * scale, fy);
        ctx.lineTo(fx, fy + (bannerLoose ? 8 : 5) * scale);
        ctx.closePath();
        ctx.fill();
      }

      // Secondary stall table
      drawIsoBox(
        ctx,
        3.9,
        4.2,
        1.1,
        0.55,
        9,
        originX,
        originY,
        scale,
        '#F3C68F',
        '#D2A068',
        '#B6844E'
      );

      if (isFestivalEnding) {
        for (let fi = 1; fi <= 4; fi++) {
          const u = fi / 5;
          const midBx = (bannerLeft.x + bannerRight.x) / 2;
          const midBy = (bannerLeft.y + bannerRight.y) / 2 - 19 * scale + bSag;
          const fx = (1 - u) * (1 - u) * bannerLeft.x + 2 * (1 - u) * u * midBx + u * u * bannerRight.x;
          const fy =
            (1 - u) * (1 - u) * (bannerLeft.y - 19 * scale) +
            2 * (1 - u) * u * midBy +
            u * u * (bannerRight.y - 19 * scale);
          const lg = ctx.createRadialGradient(fx, fy + 4 * scale, 1, fx, fy + 4 * scale, 11 * scale);
          lg.addColorStop(0, 'rgba(255, 224, 120, 0.9)');
          lg.addColorStop(1, 'rgba(255, 224, 120, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(fx, fy + 4 * scale, 11 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (levelId === 1 || isFestivalEnding) {
        const awningCenter = isoToScreen(sx + sw / 2, sy + sd / 2, originX, originY, scale);
        registerHitbox('awning', 'Festival Market Stall', awningCenter.x, awningCenter.y - 16 * scale, 24 * scale);
      }
    },
  });

  // OVERHEAD PULLEY & DELIVERY PASSAGE GATE (Situation A Domino Mechanism)
  drawables.push({
    depth: 6.45 + 3.75,
    draw: () => {
      const postL = isoToScreen(6.05, 3.65, originX, originY, scale);
      const postR = isoToScreen(6.98, 3.65, originX, originY, scale);
      const archH = 32 * scale;

      // Connecting rope from market banners (5.5, 4.0) to pulley wheel (6.48, 3.65)
      const ropeStart = isoToScreen(5.5, 3.95, originX, originY, scale);
      const pulleyHubX = (postL.x + postR.x) / 2;
      const pulleyHubY = (postL.y + postR.y) / 2 - archH;
      const ropeTaut = worldState.pulleyState === 'engaged' || worldState.ropeState === 'pulled_pulley';
      ctx.save();
      ctx.strokeStyle = ropeTaut ? '#D97706' : '#8A6F5A';
      ctx.lineWidth = (ropeTaut ? 2.2 : 1.5) * scale;
      ctx.beginPath();
      ctx.moveTo(ropeStart.x, ropeStart.y - 18 * scale);
      if (ropeTaut) {
        ctx.lineTo(pulleyHubX, pulleyHubY);
      } else {
        ctx.quadraticCurveTo(
          (ropeStart.x + pulleyHubX) / 2,
          (ropeStart.y - 18 * scale + pulleyHubY) / 2 + 12 * scale,
          pulleyHubX,
          pulleyHubY
        );
      }
      ctx.stroke();
      ctx.restore();

      // Timber arch posts & beam
      ctx.strokeStyle = '#5C3D22';
      ctx.lineWidth = 3 * scale;
      ctx.beginPath();
      ctx.moveTo(postL.x, postL.y);
      ctx.lineTo(postL.x, postL.y - archH);
      ctx.lineTo(postR.x, postR.y - archH);
      ctx.lineTo(postR.x, postR.y);
      ctx.stroke();

      // Overhead brass pulley wheel
      ctx.fillStyle = worldState.pulleyState === 'engaged' ? '#FFD166' : '#C9A255';
      ctx.strokeStyle = '#364454';
      ctx.lineWidth = 1.2 * scale;
      ctx.beginPath();
      ctx.arc(pulleyHubX, pulleyHubY, 5.2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#364454';
      ctx.beginPath();
      ctx.arc(pulleyHubX, pulleyHubY, 1.6 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Passage Barrier Gate Arm (closed horizontal when blocked, raised when open)
      const isOpen = worldState.passageState === 'open';
      const hingeX = postL.x;
      const hingeY = postL.y - 11 * scale;
      const tipX = isOpen ? postL.x + 12 * scale : postR.x;
      const tipY = isOpen ? postL.y - archH - 4 * scale : postR.y - 11 * scale;

      ctx.strokeStyle = '#364454';
      ctx.lineWidth = 5 * scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hingeX, hingeY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      ctx.strokeStyle = isOpen ? '#2A9D8F' : '#E06D53';
      ctx.lineWidth = 3.2 * scale;
      ctx.beginPath();
      ctx.moveTo(hingeX, hingeY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.lineCap = 'butt';

      if (levelId !== null) {
        registerHitbox(
          'pulley',
          'Pulley & Delivery Passage',
          pulleyHubX,
          pulleyHubY + 12 * scale,
          28 * scale
        );
      }
    },
  });

  // HARBOUR SIGNAL BELL (Situation B Domino Mechanism)
  drawables.push({
    depth: 6.2 + 6.9,
    draw: () => {
      const bp = isoToScreen(6.2, 6.9, originX, originY, scale);
      // Connecting bell line when delivery passage is open
      if (worldState.passageState === 'open') {
        const anchor = isoToScreen(5.6, 5.8, originX, originY, scale);
        ctx.save();
        ctx.strokeStyle = worldState.signalBellRung ? '#E59819' : 'rgba(92, 64, 51, 0.55)';
        ctx.lineWidth = (worldState.signalBellRung ? 2 : 1.2) * scale;
        ctx.setLineDash(worldState.signalBellRung ? [] : [3 * scale, 3 * scale]);
        ctx.beginPath();
        ctx.moveTo(anchor.x, anchor.y - 12 * scale);
        ctx.lineTo(bp.x, bp.y - 23 * scale);
        ctx.stroke();
        ctx.restore();
      }

      // Bell post & crossarm
      ctx.strokeStyle = '#5C3D22';
      ctx.lineWidth = 2.6 * scale;
      ctx.beginPath();
      ctx.moveTo(bp.x, bp.y);
      ctx.lineTo(bp.x, bp.y - 27 * scale);
      ctx.lineTo(bp.x + 8 * scale, bp.y - 27 * scale);
      ctx.stroke();

      // Swinging brass bell
      const swing = worldState.signalBellRung ? Math.sin(tSec * 11) * 0.28 : 0;
      ctx.save();
      ctx.translate(bp.x + 7 * scale, bp.y - 26 * scale);
      ctx.rotate(swing);
      ctx.fillStyle = worldState.signalBellRung ? '#FFD166' : '#D4A84F';
      ctx.strokeStyle = '#364454';
      ctx.lineWidth = 1.1 * scale;
      ctx.beginPath();
      ctx.moveTo(-4 * scale, 8 * scale);
      ctx.lineTo(4 * scale, 8 * scale);
      ctx.lineTo(2.6 * scale, 1 * scale);
      ctx.lineTo(-2.6 * scale, 1 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Golden sound wave arcs when rung
      if (worldState.signalBellRung) {
        const wavePhase = (tSec * 1.4) % 1;
        for (let r = 0; r < 2; r++) {
          const p = (wavePhase + r * 0.5) % 1;
          ctx.save();
          ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - p) * 0.85})`;
          ctx.lineWidth = 1.8 * scale;
          ctx.beginPath();
          ctx.arc(bp.x + 7 * scale, bp.y - 21 * scale, (7 + p * 18) * scale, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      if (levelId === 2 || levelId === 3) {
        registerHitbox(
          'signal_bell',
          'Harbour Signal Bell',
          bp.x + 4 * scale,
          bp.y - 16 * scale,
          24 * scale
        );
      }
    },
  });

  // MERCHANDISE BLOCKING LANE (Level 1)
  if (worldState.merchandiseState !== 'sheltered') {
    drawables.push({
      depth: 6.5 + 4.1,
      draw: () => {
        drawIsoBox(
          ctx,
          6.15,
          3.8,
          0.7,
          0.55,
          13,
          originX,
          originY,
          scale,
          '#E8A86B',
          '#CE8D52',
          '#B3743D'
        );
        drawIsoBox(
          ctx,
          6.25,
          3.9,
          0.42,
          0.38,
          21,
          originX,
          originY,
          scale,
          '#FF8570',
          '#E06955',
          '#C25240'
        );
        if (worldState.merchandiseState === 'tarp_tangled') {
          // Messy blue-slate tarp draped over crates
          const tp = isoToScreen(6.48, 4.1, originX, originY, scale);
          ctx.fillStyle = 'rgba(112, 146, 175, 0.9)';
          ctx.strokeStyle = '#364454';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(tp.x - 18 * scale, tp.y - 2 * scale);
          ctx.quadraticCurveTo(tp.x, tp.y - 28 * scale, tp.x + 18 * scale, tp.y - 2 * scale);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      },
    });
  }

  // DELIVERY CART
  drawables.push({
    depth: 6.5 + (5.7 - animState.cartProgress * 3.1),
    draw: () => {
      const cartGy = 5.45 - animState.cartProgress * 3.05;
      drawIsoBox(
        ctx,
        6.25,
        cartGy,
        0.55,
        0.7,
        10,
        originX,
        originY,
        scale,
        '#F7D89C',
        '#DFB775',
        '#C39957'
      );
      const w1 = isoToScreen(6.25, cartGy + 0.55, originX, originY, scale);
      const w2 = isoToScreen(6.75, cartGy + 0.55, originX, originY, scale);
      ctx.fillStyle = '#4A3B32';
      ctx.beginPath();
      ctx.arc(w1.x, w1.y, 3.5 * scale, 0, Math.PI * 2);
      ctx.arc(w2.x, w2.y, 3.5 * scale, 0, Math.PI * 2);
      ctx.fill();
      if (levelId === 1) {
        const cp = isoToScreen(6.5, cartGy + 0.3, originX, originY, scale);
        registerHitbox('driver', 'Milo & Delivery Cart', cp.x, cp.y - 6 * scale, 22 * scale);
      }
    },
  });

  // COASTAL HOUSE 2
  drawables.push({
    depth: 11.4 + 5.0 + 1.2,
    draw: () => {
      drawIsoBox(
        ctx,
        11.3,
        4.7,
        1.25,
        1.1,
        24,
        originX,
        originY,
        scale,
        '#ECE4F6',
        '#DDD1EE',
        '#C1B3D8',
        '#364454',
        true
      );
      drawPitchedRoof(
        ctx,
        11.3,
        4.7,
        1.25,
        1.1,
        24,
        14,
        originX,
        originY,
        scale,
        '#E27D60',
        '#C66449',
        '#DDD1EE'
      );
      const w = isoToScreen(11.85, 5.82, originX, originY, scale);
      drawWindow(ctx, w.x, w.y - 12 * scale, 9 * scale, 8 * scale, -0.45, true, true, '#7C6CA6', isFestivalEnding);
    },
  });

  // CAFÉ
  drawables.push({
    depth: 8.1 + 6.2 + 1.3,
    draw: () => {
      drawIsoBox(
        ctx,
        8.0,
        6.15,
        1.8,
        1.15,
        26,
        originX,
        originY,
        scale,
        '#FFF8EE',
        '#F3E5D3',
        '#D9C4AA',
        '#364454',
        true
      );
      drawPitchedRoof(
        ctx,
        8.0,
        6.15,
        1.8,
        1.15,
        26,
        14,
        originX,
        originY,
        scale,
        '#57A7B3',
        '#418A96',
        '#F3E5D3'
      );
      const cw = isoToScreen(8.9, 7.32, originX, originY, scale);
      drawWindow(ctx, cw.x, cw.y - 13 * scale, 14 * scale, 9 * scale, -0.45, true, true, '#FF8A75', isFestivalEnding);
    },
  });

  // CAFÉ OUTDOOR SEATING
  if (worldState.seatingState === 'arranged' || worldState.cafeUmbrellasOpen) {
    const tables = [
      { gx: 8.75, gy: 5.55 },
      { gx: 9.65, gy: 5.55 },
    ];
    tables.forEach((tb) => {
      drawables.push({
        depth: tb.gx + tb.gy,
        draw: () => {
          const p = isoToScreen(tb.gx, tb.gy, originX, originY, scale);
          ctx.fillStyle = '#7A543E';
          ctx.fillRect(p.x - 1.5 * scale, p.y - 8 * scale, 3 * scale, 8 * scale);
          ctx.fillStyle = '#FFFDF8';
          ctx.strokeStyle = '#364454';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y - 8 * scale, 8 * scale, 4.5 * scale, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = '#6B4E3D';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - 8 * scale);
          ctx.lineTo(p.x, p.y - 22 * scale);
          ctx.stroke();
          ctx.fillStyle = '#FF8A75';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - 25 * scale);
          ctx.lineTo(p.x + 12 * scale, p.y - 17 * scale);
          ctx.lineTo(p.x - 12 * scale, p.y - 17 * scale);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#364454';
          ctx.stroke();
        },
      });
    });
  }

  // POTTED PLANTS BLOCKING ROUTE / COVERING DRAINAGE (Levels 1 & 3)
  if (worldState.plantsState === 'blocking_route') {
    const pots = [
      { gx: 9.5, gy: 3.52 },
      { gx: 8.85, gy: 3.85 },
      { gx: 10.15, gy: 3.85 },
      { gx: 9.3, gy: 4.9 },
    ];
    pots.forEach((pt, idx) => {
      drawables.push({
        depth: pt.gx + pt.gy,
        draw: () => {
          const p = isoToScreen(pt.gx, pt.gy, originX, originY, scale);
          ctx.fillStyle = '#D97B59';
          ctx.strokeStyle = '#364454';
          ctx.lineWidth = 1;
          ctx.fillRect(p.x - 4.5 * scale, p.y - 8 * scale, 9 * scale, 8 * scale);
          ctx.strokeRect(p.x - 4.5 * scale, p.y - 8 * scale, 9 * scale, 8 * scale);
          ctx.fillStyle = '#5BB377';
          ctx.beginPath();
          ctx.arc(p.x, p.y - 13 * scale, 7 * scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FF9AA2';
          ctx.beginPath();
          ctx.arc(p.x - 2.5 * scale, p.y - 15 * scale, 2.1 * scale, 0, Math.PI * 2);
          ctx.arc(p.x + 2.5 * scale, p.y - 12 * scale, 2.1 * scale, 0, Math.PI * 2);
          ctx.fill();

          if (idx === 0 && (levelId === 1 || levelId === 3)) {
            registerHitbox('drainage', 'Drainage & Plants', p.x, p.y - 8 * scale, 24 * scale);
          }
        },
      });
    });
  } else if (levelId === 1 || levelId === 3) {
    drawables.push({
      depth: 9.5 + 3.5,
      draw: () => {
        const dp = isoToScreen(9.5, 3.5, originX, originY, scale);
        registerHitbox('drainage', 'Drainage Control', dp.x, dp.y - 6 * scale, 24 * scale);
      },
    });
  }

  // FESTIVAL SQUARE POLES & BANNERS / LANTERNS
  drawables.push({
    depth: 9.4 + 4.4,
    draw: () => {
      const pole1 = isoToScreen(8.3, 4.0, originX, originY, scale);
      const pole2 = isoToScreen(10.5, 4.0, originX, originY, scale);
      const pole3 = isoToScreen(8.3, 5.1, originX, originY, scale);
      const pole4 = isoToScreen(10.5, 5.1, originX, originY, scale);

      [pole1, pole2, pole3, pole4].forEach((pl) => {
        ctx.strokeStyle = '#6D4C3D';
        ctx.lineWidth = 2.4 * scale;
        ctx.beginPath();
        ctx.moveTo(pl.x, pl.y);
        ctx.lineTo(pl.x, pl.y - 28 * scale);
        ctx.stroke();
      });

      const drawBunting = (a: { x: number; y: number }, b: { x: number; y: number }, loose: boolean) => {
        const sag = loose ? 17 * scale + Math.sin(tSec * 4) * 5 * scale : 6 * scale;
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2 - 26 * scale + sag;
        ctx.strokeStyle = '#5E4B56';
        ctx.lineWidth = 1.2 * scale;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y - 26 * scale);
        ctx.quadraticCurveTo(midX, midY, b.x, b.y - 26 * scale);
        ctx.stroke();

        const colors = ['#FF7F6B', '#FFD166', '#4ECDC4', '#B39CD0'];
        for (let i = 1; i <= 5; i++) {
          const u = i / 6;
          const bx = (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * midX + u * u * b.x;
          const by =
            (1 - u) * (1 - u) * (a.y - 26 * scale) +
            2 * (1 - u) * u * midY +
            u * u * (b.y - 26 * scale);

          if (worldState.festivalLightsOn || isFestivalEnding) {
            const glow = ctx.createRadialGradient(bx, by + 3 * scale, 1, bx, by + 3 * scale, 14 * scale);
            glow.addColorStop(0, 'rgba(255, 224, 110, 0.95)');
            glow.addColorStop(1, 'rgba(255, 224, 110, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(bx, by + 3 * scale, 14 * scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = colors[i % colors.length];
            ctx.beginPath();
            ctx.arc(bx, by + 3 * scale, 3.8 * scale, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = colors[i % colors.length];
            ctx.beginPath();
            ctx.moveTo(bx - 3 * scale, by);
            ctx.lineTo(bx + 3 * scale, by);
            ctx.lineTo(bx, by + (loose ? 11 : 6) * scale);
            ctx.closePath();
            ctx.fill();
          }
        }
      };

      const isLoose = worldState.bannersState === 'loose_blocking';
      drawBunting(pole1, pole2, isLoose);
      drawBunting(pole3, pole4, isLoose);
      if (isLoose) {
        drawBunting(pole1, pole4, true);
      }

      if (levelId === 3 || isFestivalEnding) {
        const bCenter = isoToScreen(9.4, 4.5, originX, originY, scale);
        registerHitbox('banners', 'Festival Square Lanterns', bCenter.x, bCenter.y - 20 * scale, 26 * scale);
      }

      // Extra blooming festival planters in the square if Pip's pots were sheltered during the journey
      if (isFestivalEnding && worldState.plantsState === 'in_greenhouse') {
        [
          { gx: 8.0, gy: 4.45 },
          { gx: 10.75, gy: 4.45 },
        ].forEach((fp) => {
          const pp = isoToScreen(fp.gx, fp.gy, originX, originY, scale);
          ctx.fillStyle = '#D97B59';
          ctx.strokeStyle = '#364454';
          ctx.lineWidth = 1;
          ctx.fillRect(pp.x - 4 * scale, pp.y - 7 * scale, 8 * scale, 7 * scale);
          ctx.strokeRect(pp.x - 4 * scale, pp.y - 7 * scale, 8 * scale, 7 * scale);
          ctx.fillStyle = '#5BB377';
          ctx.beginPath();
          ctx.arc(pp.x, pp.y - 11 * scale, 6 * scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFE082';
          ctx.beginPath();
          ctx.arc(pp.x - 2 * scale, pp.y - 12 * scale, 1.9 * scale, 0, Math.PI * 2);
          ctx.arc(pp.x + 2 * scale, pp.y - 10 * scale, 1.9 * scale, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    },
  });

  // LIGHTHOUSE
  drawables.push({
    depth: 1.7 + 7.4 + 0.5,
    draw: () => {
      const base = isoToScreen(1.75, 7.4, originX, originY, scale);
      const towerH = 68 * scale;
      const bw = 13 * scale;
      const tw = 8.5 * scale;

      ctx.strokeStyle = '#364454';
      ctx.lineWidth = 1.2 * scale;
      const stripes = 4;
      for (let s = 0; s < stripes; s++) {
        const y0 = base.y - (s / stripes) * towerH;
        const y1 = base.y - ((s + 1) / stripes) * towerH;
        const w0 = bw - (bw - tw) * (s / stripes);
        const w1 = bw - (bw - tw) * ((s + 1) / stripes);
        ctx.beginPath();
        ctx.moveTo(base.x - w0, y0);
        ctx.lineTo(base.x + w0, y0);
        ctx.lineTo(base.x + w1, y1);
        ctx.lineTo(base.x - w1, y1);
        ctx.closePath();
        ctx.fillStyle = s % 2 === 0 ? '#FFF6EA' : '#E46A58';
        ctx.fill();
        ctx.stroke();
      }

      const topY = base.y - towerH;
      ctx.fillStyle = '#364454';
      ctx.fillRect(base.x - 11 * scale, topY - 4 * scale, 22 * scale, 4 * scale);

      const beaconOn = worldState.beaconActive || isFestivalEnding;
      ctx.fillStyle = beaconOn ? '#FFE875' : '#A9C8D8';
      ctx.fillRect(base.x - 6.5 * scale, topY - 15 * scale, 13 * scale, 11 * scale);
      ctx.strokeRect(base.x - 6.5 * scale, topY - 15 * scale, 13 * scale, 11 * scale);

      ctx.fillStyle = '#D95D48';
      ctx.beginPath();
      ctx.arc(base.x, topY - 15 * scale, 7.5 * scale, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (beaconOn) {
        const lx = base.x;
        const ly = topY - 9 * scale;
        const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, 38 * scale);
        halo.addColorStop(0, 'rgba(255, 244, 168, 0.95)');
        halo.addColorStop(1, 'rgba(255, 244, 168, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(lx, ly, 38 * scale, 0, Math.PI * 2);
        ctx.fill();

        const sweepAngle = Math.sin(animState.beaconAngle) * 0.55 + 0.65;
        const beamLen = 240 * scale;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(sweepAngle);
        const beamGrad = ctx.createLinearGradient(0, 0, beamLen, 0);
        beamGrad.addColorStop(0, 'rgba(255, 240, 150, 0.68)');
        beamGrad.addColorStop(1, 'rgba(255, 240, 150, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(beamLen, -44 * scale);
        ctx.lineTo(beamLen, 44 * scale);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (levelId === 2 || levelId === 3 || isFestivalEnding) {
        registerHitbox(
          'lighthouse',
          'Lighthouse Beacon',
          base.x,
          topY - 10 * scale,
          22 * scale
        );
      }
    },
  });

  // DRIFTING / MOORED SKIFF & NETS IN HARBOUR SLIP (Blocks pier berth in Level 2 until cleared!)
  const skiffGx = 3.7 + animState.skiffShift * 1.75;
  const skiffGy = 9.05 - animState.skiffShift * 0.45;
  drawables.push({
    depth: skiffGx + skiffGy,
    draw: () => {
      const bob = Math.sin(tSec * 2.5) * 2 * scale;
      const m = isoToScreen(skiffGx, skiffGy, originX, originY, scale);
      ctx.save();
      ctx.translate(m.x, m.y + bob);

      // Loose floating buoy/nets when blocking slip
      if (!worldState.harbourSlipClear) {
        ctx.strokeStyle = '#C87D55';
        ctx.lineWidth = 1.6 * scale;
        ctx.beginPath();
        ctx.moveTo(-18 * scale, 4 * scale);
        ctx.quadraticCurveTo(0, 13 * scale, 18 * scale, 5 * scale);
        ctx.stroke();
        ctx.fillStyle = '#FF9F68';
        ctx.beginPath();
        ctx.arc(-16 * scale, 4 * scale, 3 * scale, 0, Math.PI * 2);
        ctx.arc(17 * scale, 5 * scale, 3 * scale, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#F28B73';
      ctx.strokeStyle = '#364454';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-12 * scale, 0);
      ctx.lineTo(12 * scale, 0);
      ctx.lineTo(8 * scale, 7 * scale);
      ctx.lineTo(-8 * scale, 7 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (levelId === 2) {
        registerHitbox('skiff', 'Pier Berth & Skiff', m.x, m.y, 24 * scale);
      }
    },
  });

  // MAIN PUZZLE SUPPLY BOAT
  const boatGx = 1.55 + animState.boatProgress * 2.25;
  const boatGy = 10.65 - animState.boatProgress * 1.7;
  drawables.push({
    depth: boatGx + boatGy,
    draw: () => {
      const bp = isoToScreen(boatGx, boatGy, originX, originY, scale);
      const bob = Math.sin(tSec * 2.2 + 1) * 2.5 * scale;
      ctx.save();
      ctx.translate(bp.x, bp.y + bob);

      if (worldState.boatState === 'sailing') {
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 1.6 * scale;
        ctx.beginPath();
        ctx.moveTo(-18 * scale, 6 * scale);
        ctx.lineTo(-32 * scale, 14 * scale);
        ctx.moveTo(-12 * scale, 9 * scale);
        ctx.lineTo(-24 * scale, 18 * scale);
        ctx.stroke();
      }

      ctx.fillStyle = '#FFF6EA';
      ctx.strokeStyle = '#364454';
      ctx.lineWidth = 1.2 * scale;
      ctx.beginPath();
      ctx.moveTo(-18 * scale, -2 * scale);
      ctx.lineTo(18 * scale, -2 * scale);
      ctx.lineTo(12 * scale, 8 * scale);
      ctx.lineTo(-12 * scale, 8 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FF7F6B';
      ctx.fillRect(-13 * scale, 1 * scale, 26 * scale, 3 * scale);
      ctx.fillStyle = '#62B6CB';
      ctx.fillRect(-7 * scale, -10 * scale, 12 * scale, 8 * scale);
      ctx.strokeRect(-7 * scale, -10 * scale, 12 * scale, 8 * scale);
      ctx.beginPath();
      ctx.moveTo(2 * scale, -10 * scale);
      ctx.lineTo(2 * scale, -30 * scale);
      ctx.stroke();
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.moveTo(2 * scale, -29 * scale);
      ctx.lineTo(16 * scale, -14 * scale);
      ctx.lineTo(2 * scale, -12 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Departure ready bow lantern & pennant in Level 3 / Festival
      if (worldState.boatState === 'harbour_ready_depart' || worldState.harbourDepartureAvailable) {
        ctx.fillStyle = '#FFD166';
        ctx.beginPath();
        ctx.arc(14 * scale, -4 * scale, 3 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2A9D8F';
        ctx.beginPath();
        ctx.moveTo(2 * scale, -30 * scale);
        ctx.lineTo(-7 * scale, -27 * scale);
        ctx.lineTo(2 * scale, -24 * scale);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      if (levelId === 2 || levelId === 3 || isFestivalEnding) {
        registerHitbox('boat', 'Harbour Festival Boat', bp.x, bp.y - 10 * scale, 26 * scale);
      }
    },
  });

  // NPCS
  const npcSpecs: Array<{
    id: string;
    name: string;
    coat: string;
    accent: string;
    hat: string;
    showInLevel: (lvl: LevelId | null) => boolean;
  }> = [
    { id: 'vendor', name: 'Barnaby', coat: '#38A3A5', accent: '#287D7F', hat: '#F4D58D', showInLevel: (l) => l !== 4 || isFestivalEnding },
    { id: 'driver', name: 'Milo', coat: '#E07A5F', accent: '#B85D43', hat: '#4A5759', showInLevel: (l) => l === 1 || l === null || isFestivalEnding },
    { id: 'keeper', name: 'Mara', coat: '#3D5A80', accent: '#293E59', hat: '#FFD166', showInLevel: (l) => l !== 4 || isFestivalEnding },
    { id: 'gardener', name: 'Pip', coat: '#68B684', accent: '#4C9366', hat: '#F2CC8F', showInLevel: (l) => l === 1 || l === 3 || l === null || isFestivalEnding },
    { id: 'camille', name: 'Camille', coat: '#B5838D', accent: '#8E5E68', hat: '#FFFDF7', showInLevel: (l) => l !== 4 || isFestivalEnding },
    { id: 'elena', name: 'Elena', coat: '#2A9D8F', accent: '#1F7A6E', hat: '#EAE0CF', showInLevel: (l) => l === 4 || isFestivalEnding },
    { id: 'linnea', name: 'Dr. Linnea', coat: '#6D597A', accent: '#52415E', hat: '#F2CC8F', showInLevel: (l) => l === 4 || isFestivalEnding },
    { id: 'tomas', name: 'Tomas', coat: '#C97B4B', accent: '#9B5831', hat: '#4A5759', showInLevel: (l) => l === 4 || isFestivalEnding },
  ];

  npcSpecs.forEach((npc, idx) => {
    if (!npc.showInLevel(levelId)) return;
    const pos = animState.npcPositions[npc.id];
    if (!pos) return;
    drawables.push({
      depth: pos.gx + pos.gy + 0.1,
      draw: () => {
        const p = isoToScreen(pos.gx, pos.gy, originX, originY, scale);
        const hop = isFestivalEnding
          ? Math.abs(Math.sin(tSec * 5.2 + idx * 1.1)) * 6 * scale
          : Math.abs(Math.sin(tSec * 2.5 + idx)) * 1.5 * scale;

        const isHovered = hoveredTargetId === npc.id;
        const isSelected = selectedTargetId === npc.id;

        if (isHovered || isSelected) {
          ctx.save();
          ctx.strokeStyle = isSelected ? '#E06D53' : '#FFD166';
          ctx.lineWidth = 2.2 * scale;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, 12 * scale, 6.5 * scale, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Ground shadow
        ctx.fillStyle = 'rgba(30, 45, 62, 0.22)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 6.5 * scale, 3.2 * scale, 0, 0, Math.PI * 2);
        ctx.fill();

        const y = p.y - hop;
        // Legs
        ctx.fillStyle = '#364454';
        ctx.fillRect(p.x - 3 * scale, y - 4 * scale, 2.2 * scale, 4 * scale);
        ctx.fillRect(p.x + 0.8 * scale, y - 4 * scale, 2.2 * scale, 4 * scale);

        // Coat / torso
        ctx.fillStyle = npc.coat;
        ctx.strokeStyle = '#2B3A4A';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(p.x - 5 * scale, y - 15 * scale, 10 * scale, 12 * scale, 3 * scale);
        ctx.fill();
        ctx.stroke();

        // Apron / scarf detail
        ctx.fillStyle = npc.accent;
        ctx.fillRect(p.x - 3 * scale, y - 13 * scale, 6 * scale, 5 * scale);

        // Head
        ctx.fillStyle = '#FFE0C8';
        ctx.beginPath();
        ctx.arc(p.x, y - 19 * scale, 4.8 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tiny eyes
        ctx.fillStyle = '#1D2D3E';
        ctx.beginPath();
        ctx.arc(p.x - 1.4 * scale, y - 19 * scale, 0.9 * scale, 0, Math.PI * 2);
        ctx.arc(p.x + 1.4 * scale, y - 19 * scale, 0.9 * scale, 0, Math.PI * 2);
        ctx.fill();

        // Hat
        ctx.fillStyle = npc.hat;
        ctx.beginPath();
        ctx.ellipse(p.x, y - 23 * scale, 6.5 * scale, 2.4 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isFestivalEnding ? 'rgba(255, 250, 240, 0.94)' : 'rgba(29, 45, 62, 0.84)';
        ctx.font = `600 ${Math.max(9.5, Math.round(9.5 * scale))}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(npc.name, p.x, y + 10 * scale);

        if (levelId !== null || isFestivalEnding) {
          registerHitbox(npc.id, npc.name, p.x, y - 11 * scale, 21 * scale);
        }
      },
    });
  });

  // Sort back-to-front and render!
  drawables.sort((a, b) => a.depth - b.depth);
  drawables.forEach((d) => d.draw());

  // Save computed hitboxes
  animState.hitboxes = hitboxes;

  // Draw subtle investigation clue indicators on relevant targets
  if (levelId !== null && !isFestivalEnding) {
    hitboxes.forEach((hb) => {
      const isRelevant = relevantTargetIds.includes(hb.id);
      if (!isRelevant) return;

      const isHovered = hoveredTargetId === hb.id;
      const isSelected = selectedTargetId === hb.id;
      const alreadyChecked = investigatedIds?.has(hb.id) ?? false;

      if (isHovered || isSelected) {
        ctx.save();
        ctx.strokeStyle = isSelected ? '#E06D53' : '#FFD166';
        ctx.lineWidth = 2 * scale;
        ctx.setLineDash([4 * scale, 3 * scale]);
        ctx.beginPath();
        ctx.arc(hb.x, hb.y, hb.radius * 0.95, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (!alreadyChecked) {
        // Subtle bobbing '?' investigation badge above un-inspected relevant targets
        const bob = Math.sin(tSec * 3.2 + hb.x) * 2.5 * scale;
        const bx = hb.x + hb.radius * 0.48;
        const by = hb.y - hb.radius * 0.85 + bob;
        ctx.save();
        ctx.fillStyle = '#FFE082';
        ctx.strokeStyle = '#1D2D3E';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(bx, by, 7.5 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1D2D3E';
        ctx.font = `700 ${Math.max(9, Math.round(9.5 * scale))}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', bx, by + 0.5);
        ctx.restore();
      }
    });
  }

  // SPARKLE BURSTS (Objective completion animations)
  worldState.sparkleBursts.forEach((burst) => {
    const age = (timeMs - burst.createdAt) / 1000;
    if (age < 0 || age > 1.6) return;
    const p = isoToScreen(burst.gx, burst.gy, originX, originY, scale);
    const alpha = Math.max(0, 1 - age / 1.6);
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + age * 1.5;
      const dist = age * 36 * scale;
      const sx = p.x + Math.cos(ang) * dist;
      const sy = p.y - 16 * scale + Math.sin(ang) * dist * 0.65 - age * 12 * scale;
      ctx.fillStyle = i % 2 === 0 ? '#FFD166' : '#4ECDC4';
      ctx.beginPath();
      ctx.arc(sx, sy, (3.2 - age * 1.4) * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  // 6. WEATHER PARTICLES & ATMOSPHERE OVERLAYS (Handled by CSS-based <WeatherParticles /> over TownCanvas)

  // ACTIVE DOMINO PROTOCOL VISUAL CAUSAL CHAIN OVERLAY
  if (activeDomino && !isFestivalEnding) {
    const { chain, activeStepIndex } = activeDomino;
    const maxStep = Math.min(activeStepIndex, chain.steps.length - 1);
    for (let i = 0; i <= maxStep; i++) {
      const st = chain.steps[i];
      const pFrom = isoToScreen(st.fromGx, st.fromGy, originX, originY, scale);
      const pTo = isoToScreen(st.toGx, st.toGy, originX, originY, scale);
      const yOff = -16 * scale;
      const sx = pFrom.x;
      const sy = pFrom.y + yOff;
      const ex = pTo.x;
      const ey = pTo.y + yOff;
      const ctrlX = (sx + ex) / 2;
      const ctrlY = Math.min(sy, ey) - 28 * scale;
      const isCurrent = i === maxStep;

      ctx.save();
      // Soft outer glow
      ctx.strokeStyle = isCurrent ? 'rgba(255, 209, 102, 0.55)' : 'rgba(42, 157, 143, 0.35)';
      ctx.lineWidth = (isCurrent ? 6 : 4) * scale;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(ctrlX, ctrlY, ex, ey);
      ctx.stroke();

      // Animated dashed core line
      ctx.strokeStyle = isCurrent ? '#E06D53' : '#2A9D8F';
      ctx.lineWidth = 2.4 * scale;
      ctx.setLineDash([6 * scale, 4 * scale]);
      ctx.lineDashOffset = -tSec * 42 * scale;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(ctrlX, ctrlY, ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving energy pulse along current step arc
      if (isCurrent) {
        const u = (tSec * 1.9) % 1;
        const px = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * ctrlX + u * u * ex;
        const py = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * ctrlY + u * u * ey;
        ctx.fillStyle = '#FFE066';
        ctx.strokeStyle = '#1D2D3E';
        ctx.lineWidth = 1.2 * scale;
        ctx.beginPath();
        ctx.arc(px, py, 4.5 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Target halo + numbered step badge
      const pulse = 1 + Math.sin(tSec * 7) * 0.14;
      ctx.strokeStyle = isCurrent ? '#E06D53' : '#2A9D8F';
      ctx.lineWidth = 2.2 * scale;
      ctx.beginPath();
      ctx.arc(ex, ey, (isCurrent ? 18 * pulse : 14) * scale, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = isCurrent ? '#E06D53' : '#2A9D8F';
      ctx.strokeStyle = '#FFFDF7';
      ctx.lineWidth = 1.6 * scale;
      ctx.beginPath();
      ctx.arc(ex, ey - 18 * scale, 9 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFDF7';
      ctx.font = `700 ${Math.max(10, Math.round(10 * scale))}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(st.stepNumber), ex, ey - 18 * scale + 0.5);
      ctx.restore();
    }
  }

  // 7. SPEECH BUBBLES (drawn last on top of weather)
  worldState.speechBubbles.forEach((bubble) => {
    if (timeMs > bubble.expiresAt) return;
    const pos = animState.npcPositions[bubble.npcId];
    if (!pos) return;
    const p = isoToScreen(pos.gx, pos.gy, originX, originY, scale);
    const fade = Math.min(1, (bubble.expiresAt - timeMs) / 600);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.font = `600 ${Math.max(11, Math.round(11.5 * scale))}px "Plus Jakarta Sans", sans-serif`;
    const textW = ctx.measureText(bubble.text).width;
    const boxW = textW + 18 * scale;
    const boxH = 26 * scale;
    const bx = Math.max(12, Math.min(width - boxW - 12, p.x - boxW / 2));
    const by = Math.max(12, p.y - 60 * scale);

    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = '#1D2D3E';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 8 * scale);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1D2D3E';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bubble.text, bx + boxW / 2, by + boxH / 2 + 0.5);
    ctx.restore();
  });

  // Rising warm paper sky lanterns during the Harbour Lights Festival
  if (isFestivalEnding) {
    ctx.save();
    for (let fl = 0; fl < 9; fl++) {
      const cycle = ((tSec * (0.045 + (fl % 3) * 0.012) + fl * 0.13) % 1);
      const lx = width * (0.1 + ((fl * 13) % 82) * 0.01) + Math.sin(tSec * 0.8 + fl) * 16 * scale;
      const ly = height * (0.68 - cycle * 0.65);
      const alpha = Math.sin(cycle * Math.PI) * 0.88;
      if (alpha <= 0.02) continue;

      const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, 15 * scale);
      glow.addColorStop(0, `rgba(255, 218, 128, ${alpha * 0.85})`);
      glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, 15 * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 206, 112, ${alpha})`;
      ctx.beginPath();
      ctx.roundRect(lx - 3.2 * scale, ly - 4.2 * scale, 6.4 * scale, 8.2 * scale, 2 * scale);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 248, 210, ${alpha})`;
      ctx.beginPath();
      ctx.arc(lx, ly + 1.5 * scale, 1.8 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Hover tooltip label on canvas
  if (hoveredTargetId && (levelId !== null || isFestivalEnding)) {
    const hb = hitboxes.find((h) => h.id === hoveredTargetId);
    if (hb) {
      const prefix = isFestivalEnding ? 'Visit' : 'Inspect';
      ctx.save();
      ctx.font = `600 11px "Plus Jakarta Sans", sans-serif`;
      const tw = ctx.measureText(`${prefix}: ${hb.label}`).width + 16;
      const tx = Math.max(10, Math.min(width - tw - 10, hb.x - tw / 2));
      const ty = Math.max(10, hb.y - hb.radius - 26);
      ctx.fillStyle = '#1D2D3E';
      ctx.beginPath();
      ctx.roundRect(tx, ty, tw, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#FFFDF7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${prefix}: ${hb.label}`, tx + tw / 2, ty + 11.5);
      ctx.restore();
    }
  }

  return { cartFinishedNow, boatFinishedNow };
}
