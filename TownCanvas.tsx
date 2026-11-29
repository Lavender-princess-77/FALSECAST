import React, { useEffect, useRef, useState } from 'react';
import {
  createInitialAnimState,
  renderBellwetherBay,
  RendererAnimState,
} from '../game/isoRenderer';
import { DominoChain, LevelId, WeatherType, WorldState } from '../game/types';

interface TownCanvasProps {
  actualWeather: WeatherType;
  worldState: WorldState;
  levelId: LevelId | null;
  paused?: boolean;
  isFestivalEnding?: boolean;
  selectedTargetId?: string | null;
  relevantTargetIds?: string[];
  investigatedIds?: Set<string>;
  activeDomino?: { chain: DominoChain; activeStepIndex: number } | null;
  onSelectTarget?: (targetId: string | null) => void;
  onCartDelivered?: () => void;
  onBoatDocked?: () => void;
  className?: string;
}

export const TownCanvas: React.FC<TownCanvasProps> = ({
  actualWeather,
  worldState,
  levelId,
  paused = false,
  isFestivalEnding = false,
  selectedTargetId = null,
  relevantTargetIds = [],
  investigatedIds,
  activeDomino = null,
  onSelectTarget,
  onCartDelivered,
  onBoatDocked,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animStateRef = useRef<RendererAnimState>(createInitialAnimState(worldState));
  const [hoveredTargetId, setHoveredTargetId] = useState<string | null>(null);

  const latestPropsRef = useRef({
    actualWeather,
    worldState,
    levelId,
    paused,
    isFestivalEnding,
    hoveredTargetId,
    selectedTargetId,
    relevantTargetIds,
    investigatedIds,
    activeDomino,
    onCartDelivered,
    onBoatDocked,
  });

  latestPropsRef.current = {
    actualWeather,
    worldState,
    levelId,
    paused,
    isFestivalEnding,
    hoveredTargetId,
    selectedTargetId,
    relevantTargetIds,
    investigatedIds,
    activeDomino,
    onCartDelivered,
    onBoatDocked,
  };

  useEffect(() => {
    if (worldState.cartState === 'waiting') {
      animStateRef.current.cartProgress = 0;
    }
    if (worldState.boatState === 'offshore') {
      animStateRef.current.boatProgress = 0;
    }
    animStateRef.current.skiffShift = worldState.harbourSlipClear ? 1 : 0;
  }, [levelId, worldState.cartState, worldState.boatState, worldState.harbourSlipClear]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let frozenTime = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) {
      observer.observe(canvas.parentElement);
    }
    window.addEventListener('resize', resize);

    const tick = (now: number) => {
      const props = latestPropsRef.current;
      const rect = canvas.getBoundingClientRect();
      if (!props.paused) {
        frozenTime = now;
      }

      const { cartFinishedNow, boatFinishedNow } = renderBellwetherBay({
        ctx,
        width: rect.width,
        height: rect.height,
        timeMs: props.paused ? frozenTime : now,
        actualWeather: props.actualWeather,
        worldState: props.worldState,
        levelId: props.levelId,
        isFestivalEnding: props.isFestivalEnding,
        hoveredTargetId: props.hoveredTargetId,
        selectedTargetId: props.selectedTargetId,
        relevantTargetIds: props.relevantTargetIds,
        investigatedIds: props.investigatedIds,
        activeDomino: props.activeDomino,
        animState: animStateRef.current,
      });

      if (cartFinishedNow && props.onCartDelivered) {
        props.onCartDelivered();
      }
      if (boatFinishedNow && props.onBoatDocked) {
        props.onBoatDocked();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  const findHitAt = (clientX: number, clientY: number): string | null => {
    const canvas = canvasRef.current;
    if (!canvas || !onSelectTarget || levelId === null || paused) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // Pick closest hitbox within radius
    let bestId: string | null = null;
    let bestDist = Infinity;
    for (const hb of animStateRef.current.hitboxes) {
      const dx = x - hb.x;
      const dy = y - hb.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= hb.radius && dist < bestDist) {
        bestDist = dist;
        bestId = hb.id;
      }
    }
    return bestId;
  };

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={(e) => {
        if (!onSelectTarget || levelId === null || paused) return;
        const hit = findHitAt(e.clientX, e.clientY);
        if (hit !== hoveredTargetId) {
          setHoveredTargetId(hit);
        }
      }}
      onMouseLeave={() => setHoveredTargetId(null)}
      onClick={(e) => {
        if (!onSelectTarget || levelId === null || paused) return;
        const hit = findHitAt(e.clientX, e.clientY);
        onSelectTarget(hit);
      }}
      className={`block w-full h-full select-none ${
        hoveredTargetId ? 'cursor-pointer' : 'cursor-default'
      } ${className}`}
      aria-label="Isometric view of Bellwether Bay"
    />
  );
};
