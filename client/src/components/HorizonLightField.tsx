'use client';

import type { CSSProperties } from 'react';
import { useEffect, useRef } from 'react';
import type { FxPresetId, MoodId } from '@/lib/types';

interface HorizonLightFieldProps {
  mood: MoodId;
  fxPreset: FxPresetId;
  motionPaused: boolean;
  motionAmplitude: number;
  showGrain: boolean;
}

interface SwarmOrbiter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  ring: number;
  orbitR: number;
  orbitSpeed: number;
  size: number;
  colorIdx: number;
  star: boolean;
  alpha: number;
}

interface SparkRay {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  drag: number;
  len: number;
  size: number;
  color: string;
  star: boolean;
}

interface EnergyRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  decay: number;
  inward: boolean;
}

interface RibbonPoint {
  x: number;
  y: number;
  life: number;
}

interface FxPalette {
  cols: [string, string, string, string];
  line: string;
  comp: GlobalCompositeOperation;
}

const FX_PALETTES: Record<MoodId, FxPalette> = {
  dawn: {
    cols: ['#fbbf24', '#fb923c', '#38bdf8', '#fde68a'],
    line: 'rgba(251, 191, 36,',
    comp: 'lighter',
  },
  daylight: {
    cols: ['#d97706', '#0284c7', '#f59e0b', '#059669'],
    line: 'rgba(217, 119, 6,',
    comp: 'source-over',
  },
  dusk: {
    cols: ['#fb923c', '#e879f9', '#c084fc', '#fbbf24'],
    line: 'rgba(251, 146, 60,',
    comp: 'lighter',
  },
  midnight: {
    cols: ['#7dd3fc', '#818cf8', '#38bdf8', '#e2e8f0'],
    line: 'rgba(125, 211, 252,',
    comp: 'lighter',
  },
};

const FLOATING_ARTIFACTS = [
  { id: 'a1', left: '9%', top: '20%', depthX: -34, depthY: -26, anim: 'fl-float-a', glyph: '⌘K' },
  { id: 'a2', left: '84%', top: '18%', depthX: 38, depthY: -22, anim: 'fl-float-b', glyph: '✦' },
  { id: 'a3', left: '12%', top: '74%', depthX: -28, depthY: 32, anim: 'fl-float-c', glyph: '!gh' },
  { id: 'a4', left: '82%', top: '72%', depthX: 32, depthY: 28, anim: 'fl-float-a', glyph: 'Dawn' },
];

function drawFourStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number,
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

export function HorizonLightField({
  mood,
  fxPreset,
  motionPaused,
  motionAmplitude,
  showGrain,
}: HorizonLightFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef({
    mood,
    fxPreset,
    motionPaused,
    motionAmp: motionAmplitude / 100,
  });

  useEffect(() => {
    configRef.current = {
      mood,
      fxPreset,
      motionPaused,
      motionAmp: motionAmplitude / 100,
    };
    document.documentElement.style.setProperty('--fl-motion-amp', String(motionAmplitude / 100));
    document.body.classList.toggle('motion-paused', motionPaused);
  }, [mood, fxPreset, motionPaused, motionAmplitude]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rootStyle = document.documentElement.style;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let cw = window.innerWidth || 1440;
    let ch = window.innerHeight || 900;

    const resizeCanvas = () => {
      cw = window.innerWidth || 1440;
      ch = window.innerHeight || 900;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    let targetX = -600;
    let targetY = -600;
    let prevPtrX = -600;
    let prevPtrY = -600;
    let targetNx = 0;
    let targetNy = 0;
    let smoothNx = 0;
    let smoothNy = 0;
    let isPointerActive = false;
    let isHolding = false;
    let holdStart = 0;
    let holdCharge = 0;
    let lastMoveTime = 0;
    let rafId = 0;
    let frameCount = 0;

    const SWARM_COUNT = 34;
    const swarm: SwarmOrbiter[] = Array.from({ length: SWARM_COUNT }, (_, i) => {
      const ring = i % 3;
      return {
        x: Math.random() * cw,
        y: Math.random() * ch,
        vx: (Math.random() - 0.5) * 1.4,
        vy: (Math.random() - 0.5) * 1.4,
        angle: (i / SWARM_COUNT) * Math.PI * 2,
        ring,
        orbitR: 38 + ring * 34 + Math.random() * 18,
        orbitSpeed: (ring % 2 === 0 ? 1 : -1) * (0.022 + Math.random() * 0.026),
        size: 1.8 + Math.random() * 2.4,
        colorIdx: i % 4,
        star: i % 5 === 0,
        alpha: 0,
      };
    });

    const sparks: SparkRay[] = [];
    const rings: EnergyRing[] = [];
    const ribbonPts: RibbonPoint[] = [];
    const timers: number[] = [];

    const canRunMotion = () => !reducedMotion.matches && !configRef.current.motionPaused;
    const getPalette = () => FX_PALETTES[configRef.current.mood] ?? FX_PALETTES.dawn;

    const spawnSparks = (
      x: number,
      y: number,
      count: number,
      speedMin: number,
      speedMax: number,
      opts: {
        baseAngle?: number;
        spread?: number;
        lift?: number;
        decay?: number;
        drag?: number;
        len?: number;
        size?: number;
        star?: boolean;
      } = {},
    ) => {
      if (!canRunMotion()) return;
      const pal = getPalette();
      const amp = configRef.current.motionAmp;
      for (let i = 0; i < count; i++) {
        if (sparks.length >= 150) sparks.shift();
        const ang =
          opts.baseAngle !== undefined
            ? opts.baseAngle + (Math.random() - 0.5) * (opts.spread ?? 0.9)
            : Math.random() * Math.PI * 2;
        const spd = (speedMin + Math.random() * (speedMax - speedMin)) * amp;
        sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + (opts.lift ?? 0),
          life: 1,
          decay: opts.decay ?? 0.018 + Math.random() * 0.022,
          drag: opts.drag ?? 0.955,
          len: (opts.len ?? 1.8) * amp,
          size: opts.size ?? 1.6 + Math.random() * 2.2,
          color: pal.cols[Math.floor(Math.random() * pal.cols.length)],
          star: opts.star ?? Math.random() < 0.24,
        });
      }
    };

    const spawnRing = (x: number, y: number, maxR: number, duration = 0.028, inward = false) => {
      if (!canRunMotion() || rings.length > 12) return;
      rings.push({
        x,
        y,
        r: inward ? maxR : 8,
        maxR: maxR * configRef.current.motionAmp,
        alpha: inward ? 0.55 : 0.72,
        decay: duration,
        inward,
      });
    };

    const stepFx = (now: number) => {
      rafId = 0;
      if (!canRunMotion() || document.hidden) {
        ctx.clearRect(0, 0, cw, ch);
        return;
      }
      frameCount++;

      const amp = configRef.current.motionAmp;
      const preset = configRef.current.fxPreset;
      const pal = getPalette();

      smoothNx += (targetNx - smoothNx) * 0.085;
      smoothNy += (targetNy - smoothNy) * 0.085;
      rootStyle.setProperty('--px', `${targetX}px`);
      rootStyle.setProperty('--py', `${targetY}px`);
      rootStyle.setProperty('--nx', smoothNx.toFixed(4));
      rootStyle.setProperty('--ny', smoothNy.toFixed(4));
      rootStyle.setProperty(
        '--spot-radius',
        isPointerActive ? `${Math.round(520 * Math.max(0.7, amp))}px` : '0px',
      );
      rootStyle.setProperty('--spot-opacity', isPointerActive ? '1' : '0');

      ctx.clearRect(0, 0, cw, ch);

      const idleMs = now - lastMoveTime;
      const isIdle = isPointerActive && !isHolding && idleMs > 400;
      if (isHolding) {
        holdCharge = Math.min(1, (now - holdStart) / 1350);
        if (frameCount % 14 === 0) {
          spawnRing(targetX, targetY, 105 - holdCharge * 38, 0.04, true);
        }
      } else {
        holdCharge *= 0.85;
      }

      ctx.save();
      ctx.globalCompositeOperation = pal.comp;

      if (preset === 'aurora' && ribbonPts.length > 2) {
        for (let i = ribbonPts.length - 1; i >= 0; i--) {
          ribbonPts[i].life -= 0.028;
          if (ribbonPts[i].life <= 0) ribbonPts.splice(i, 1);
        }
        if (ribbonPts.length > 2) {
          for (let layer = 0; layer < 2; layer++) {
            ctx.beginPath();
            for (let i = 0; i < ribbonPts.length; i++) {
              const pt = ribbonPts[i];
              const wave =
                Math.sin(i * 0.45 + frameCount * 0.08 + layer * 2.1) * (10 + layer * 9) * amp;
              const rx = pt.x + wave * 0.6;
              const ry = pt.y + wave;
              if (i === 0) ctx.moveTo(rx, ry);
              else ctx.lineTo(rx, ry);
            }
            ctx.strokeStyle = pal.cols[layer];
            ctx.lineWidth = (layer === 0 ? 5.5 : 2.2) * amp;
            ctx.globalAlpha = layer === 0 ? 0.28 : 0.62;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
      }

      const activeSwarmNodes: SwarmOrbiter[] = [];
      for (let i = 0; i < swarm.length; i++) {
        const p = swarm[i];
        const prevX = p.x;
        const prevY = p.y;
        p.angle += p.orbitSpeed * (isHolding ? 2.8 + holdCharge * 3.2 : 1) * amp;

        if (isPointerActive) {
          p.alpha += (1 - p.alpha) * 0.08;
          if (isHolding) {
            const tightR = Math.max(12, p.orbitR * 0.58 * (1 - holdCharge * 0.72));
            const gx = targetX + Math.cos(p.angle) * tightR;
            const gy = targetY + Math.sin(p.angle) * tightR;
            p.vx += (gx - p.x) * (0.09 + holdCharge * 0.1);
            p.vy += (gy - p.y) * (0.09 + holdCharge * 0.1);
            p.vx *= 0.8;
            p.vy *= 0.8;
          } else if (isIdle) {
            const rad =
              p.orbitR * (0.85 + Math.sin(frameCount * 0.02 + i) * 0.12) * Math.max(0.75, amp);
            const gx = targetX + Math.cos(p.angle) * rad;
            const gy = targetY + Math.sin(p.angle) * rad * 0.78;
            p.vx += (gx - p.x) * 0.048;
            p.vy += (gy - p.y) * 0.048;
            p.vx *= 0.86;
            p.vy *= 0.86;
          } else {
            const trailR = p.orbitR * 1.45 * amp;
            const gx = targetX + Math.cos(p.angle) * trailR;
            const gy = targetY + Math.sin(p.angle) * trailR;
            p.vx += (gx - p.x) * 0.015;
            p.vy += (gy - p.y) * 0.015;
            p.vx *= 0.92;
            p.vy *= 0.92;
          }
        } else {
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.alpha *= 0.93;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.alpha > 0.03) {
          const col = pal.cols[p.colorIdx];
          activeSwarmNodes.push(p);

          if (preset === 'firefly') {
            const r = p.size * 2.8 * (0.8 + 0.35 * Math.sin(frameCount * 0.07 + i));
            const grad = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, r * 2.2);
            grad.addColorStop(0, col);
            grad.addColorStop(1, 'transparent');
            ctx.globalAlpha = p.alpha * 0.78;
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r * 2.2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const tailScale = preset === 'rays' ? 3.2 : 1.8;
            ctx.globalAlpha = p.alpha * 0.82;
            ctx.strokeStyle = col;
            ctx.lineWidth = Math.max(1, p.size * 0.75);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p.x - (p.x - prevX) * tailScale, p.y - (p.y - prevY) * tailScale);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();

            if (p.star && preset === 'rays') {
              drawFourStar(ctx, p.x, p.y, p.size * 2.6, col, p.alpha * 0.9);
            } else {
              ctx.fillStyle = col;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size * 0.85, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      const showWeb = preset === 'constellation' || ((isIdle || isHolding) && preset === 'rays');
      if (showWeb && activeSwarmNodes.length > 1) {
        const maxDist = preset === 'constellation' ? 112 : 68;
        ctx.lineWidth = preset === 'constellation' ? 1.05 : 0.75;
        for (let i = 0; i < activeSwarmNodes.length; i++) {
          const a = activeSwarmNodes[i];
          for (let j = i + 1; j < activeSwarmNodes.length; j++) {
            const b = activeSwarmNodes[j];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < maxDist) {
              const op =
                (1 - d / maxDist) *
                Math.min(a.alpha, b.alpha) *
                (preset === 'constellation' ? 0.52 : 0.3);
              ctx.strokeStyle = `${pal.line}${op.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      if (isHolding && holdCharge > 0.04) {
        const coreR = (18 + holdCharge * 34) * amp;
        const grad = ctx.createRadialGradient(targetX, targetY, 2, targetX, targetY, coreR);
        grad.addColorStop(0, pal.cols[0]);
        grad.addColorStop(0.55, pal.cols[1]);
        grad.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.25 + holdCharge * 0.45;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(targetX, targetY, coreR, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= s.drag;
        s.vy *= s.drag;
        s.x += s.vx;
        s.y += s.vy;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.life * 0.9;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size * s.life;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x - s.vx * s.len, s.y - s.vy * s.len);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        if (s.star && s.life > 0.3) {
          drawFourStar(ctx, s.x, s.y, s.size * 2.2 * s.life, s.color, s.life * 0.85);
        }
      }

      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i];
        if (rg.inward) rg.r = Math.max(4, rg.r - rg.maxR * 0.045);
        else rg.r += (rg.maxR - rg.r) * 0.12;
        rg.alpha -= rg.decay;
        if (rg.alpha <= 0.01) {
          rings.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = rg.alpha;
        ctx.strokeStyle = pal.cols[0];
        ctx.lineWidth = rg.inward ? 1.2 : 1.6;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();

      const stillAlive =
        isPointerActive ||
        sparks.length > 0 ||
        rings.length > 0 ||
        ribbonPts.length > 0 ||
        swarm.some((p) => p.alpha > 0.03) ||
        Math.abs(smoothNx) > 0.002 ||
        Math.abs(smoothNy) > 0.002;
      if (stillAlive) {
        rafId = requestAnimationFrame(stepFx);
      }
    };

    const wakeFxLoop = () => {
      if (!rafId && canRunMotion() && !document.hidden) {
        rafId = requestAnimationFrame(stepFx);
      }
    };

    const triggerScatterBurst = (x: number, y: number, power: number) => {
      const amp = configRef.current.motionAmp;
      const burstCount = Math.round((18 + power * 36) * amp);
      spawnSparks(x, y, burstCount, 4.5 + power * 4, 11 + power * 12, {
        decay: 0.014 + Math.random() * 0.012,
        drag: 0.945,
        len: 2.8 + power * 2.2,
        size: 1.8 + power * 1.4,
      });

      for (const p of swarm) {
        const dx = p.x - x;
        const dy = p.y - y;
        const dist = Math.hypot(dx, dy) || 1;
        const ang = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.45;
        const kick = (7 + power * 15 + Math.random() * 5) * amp;
        p.vx = Math.cos(ang) * kick;
        p.vy = Math.sin(ang) * kick;
        if (dist < 180) p.alpha = 1;
      }

      spawnRing(x, y, 88 + power * 85, 0.028, false);
      const timerId = window.setTimeout(() => {
        if (canRunMotion()) {
          spawnRing(x, y, 136 + power * 115, 0.021, false);
          wakeFxLoop();
        }
      }, 75);
      timers.push(timerId);
      wakeFxLoop();
    };

    const clearVortexHoldClass = () => {
      document.documentElement.classList.remove('fl-vortex-hold');
    };

    const isInteractiveTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          'input, textarea, select, button, a, label, [contenteditable="true"], [draggable="true"], [role="dialog"], [role="menu"]',
        ),
      );
    };

    const deactivatePointer = () => {
      isPointerActive = false;
      isHolding = false;
      holdCharge = 0;
      clearVortexHoldClass();
      targetNx = 0;
      targetNy = 0;
      prevPtrX = -600;
      prevPtrY = -600;
      rootStyle.setProperty('--spot-radius', '0px');
      rootStyle.setProperty('--spot-opacity', '0');
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.clientX <= 0 || e.clientY <= 0 || e.clientX >= cw || e.clientY >= ch) {
        deactivatePointer();
        return;
      }
      const dx = prevPtrX > -500 ? e.clientX - prevPtrX : 0;
      const dy = prevPtrY > -500 ? e.clientY - prevPtrY : 0;
      const speed = Math.hypot(dx, dy);

      targetX = e.clientX;
      targetY = e.clientY;
      targetNx = (e.clientX / cw - 0.5) * 2;
      targetNy = (e.clientY / ch - 0.5) * 2;
      isPointerActive = true;
      lastMoveTime = performance.now();

      const targetTag = (e.target as HTMLElement | null)?.tagName;
      const overText = targetTag === 'INPUT' || targetTag === 'TEXTAREA';
      canvas.style.opacity = overText ? '0.35' : '1';

      if (canRunMotion()) {
        const amp = configRef.current.motionAmp;
        const preset = configRef.current.fxPreset;
        if (preset === 'aurora') {
          ribbonPts.push({ x: targetX, y: targetY, life: 1 });
          if (ribbonPts.length > 26) ribbonPts.shift();
        }
        if (speed > 30) {
          spawnSparks(targetX, targetY, Math.round(7 * amp), 5, 13, {
            baseAngle: Math.atan2(dy, dx),
            spread: 0.55,
            len: 3.4,
            decay: 0.022,
          });
        } else if (speed > 5) {
          spawnSparks(targetX, targetY, preset === 'rays' ? 2 : 1, 1.2, 3.6, {
            baseAngle: Math.atan2(-dy, -dx),
            spread: 1.4,
            lift: -0.65,
            len: preset === 'rays' ? 2.4 : 1.2,
            decay: 0.024,
          });
        }
        wakeFxLoop();
      }

      prevPtrX = e.clientX;
      prevPtrY = e.clientY;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (isInteractiveTarget(e.target)) return;

      document.documentElement.classList.add('fl-vortex-hold');
      window.getSelection()?.removeAllRanges();

      targetX = e.clientX;
      targetY = e.clientY;
      isPointerActive = true;
      isHolding = true;
      holdStart = performance.now();
      holdCharge = 0;
      lastMoveTime = holdStart;
      wakeFxLoop();
    };

    const onPointerUp = (e: PointerEvent) => {
      clearVortexHoldClass();
      if (!isHolding) return;
      const charge = holdCharge;
      isHolding = false;
      triggerScatterBurst(e.clientX || targetX, e.clientY || targetY, charge);
    };

    const onSelectStart = (e: Event) => {
      if (isHolding) {
        e.preventDefault();
      }
    };

    const onPointerOut = (e: PointerEvent) => {
      if (!e.relatedTarget) deactivatePointer();
    };

    const onVisibilityChange = () => {
      if (document.hidden) deactivatePointer();
    };

    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', deactivatePointer, { passive: true });
    document.addEventListener('selectstart', onSelectStart);
    document.addEventListener('pointerout', onPointerOut);
    document.addEventListener('mouseleave', deactivatePointer);
    window.addEventListener('blur', deactivatePointer);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearVortexHoldClass();
      if (rafId) cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', deactivatePointer);
      document.removeEventListener('selectstart', onSelectStart);
      document.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('mouseleave', deactivatePointer);
      window.removeEventListener('blur', deactivatePointer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return (
    <>
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <div
          className="fl-parallax-layer absolute inset-0"
          style={{ '--depth-x': '-68px', '--depth-y': '-54px' } as CSSProperties}
        >
          <div className="ambient-orb orb-1" />
          <div className="ambient-orb orb-2" />
          <div className="ambient-orb orb-3" />
        </div>

        <div
          className="fl-parallax-layer absolute inset-0"
          style={{ '--depth-x': '-22px', '--depth-y': '-16px' } as CSSProperties}
        >
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMax slice"
            fill="none"
          >
            <ellipse
              cx="720"
              cy="1140"
              rx="1120"
              ry="460"
              style={{ fill: 'var(--fl-horizon-fill)', stroke: 'var(--fl-arc-base)' }}
              strokeWidth="1"
            />
            <ellipse
              cx="720"
              cy="1020"
              rx="920"
              ry="430"
              style={{ stroke: 'var(--fl-arc-base)' }}
              strokeWidth="1"
            />
            <ellipse
              cx="720"
              cy="900"
              rx="720"
              ry="380"
              style={{ stroke: 'var(--fl-arc-base)' }}
              strokeWidth="1"
              strokeDasharray="4 8"
            />
            <line
              x1="720"
              y1="0"
              x2="120"
              y2="900"
              style={{ stroke: 'var(--fl-arc-base)' }}
              strokeWidth="0.75"
            />
            <line
              x1="720"
              y1="0"
              x2="1320"
              y2="900"
              style={{ stroke: 'var(--fl-arc-base)' }}
              strokeWidth="0.75"
            />
            <line
              x1="720"
              y1="0"
              x2="420"
              y2="900"
              style={{ stroke: 'var(--fl-arc-base)' }}
              strokeWidth="0.75"
            />
            <line
              x1="720"
              y1="0"
              x2="1020"
              y2="900"
              style={{ stroke: 'var(--fl-arc-base)' }}
              strokeWidth="0.75"
            />
          </svg>

          <svg
            className="absolute inset-0 fl-spotlight-mask w-full h-full"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMax slice"
            fill="none"
          >
            <ellipse
              cx="720"
              cy="1140"
              rx="1120"
              ry="460"
              style={{ stroke: 'var(--fl-arc-lit)' }}
              strokeWidth="1.6"
            />
            <ellipse
              cx="720"
              cy="1020"
              rx="920"
              ry="430"
              style={{ stroke: 'var(--fl-arc-lit)' }}
              strokeWidth="1.6"
            />
            <ellipse
              cx="720"
              cy="900"
              rx="720"
              ry="380"
              style={{ stroke: 'var(--fl-arc-lit)' }}
              strokeWidth="1.3"
              strokeDasharray="4 8"
            />
            <line
              x1="720"
              y1="0"
              x2="120"
              y2="900"
              style={{ stroke: 'var(--fl-arc-lit)' }}
              strokeWidth="1.1"
            />
            <line
              x1="720"
              y1="0"
              x2="1320"
              y2="900"
              style={{ stroke: 'var(--fl-arc-lit)' }}
              strokeWidth="1.1"
            />
            <line
              x1="720"
              y1="0"
              x2="420"
              y2="900"
              style={{ stroke: 'var(--fl-arc-lit)' }}
              strokeWidth="1.1"
            />
            <line
              x1="720"
              y1="0"
              x2="1020"
              y2="900"
              style={{ stroke: 'var(--fl-arc-lit)' }}
              strokeWidth="1.1"
            />
          </svg>
        </div>

        <div className="fl-cursor-halo" />

        <div className="absolute inset-0 hidden lg:block opacity-75">
          {FLOATING_ARTIFACTS.map((art) => (
            <div
              key={art.id}
              className="fl-parallax-layer absolute"
              style={
                {
                  left: art.left,
                  top: art.top,
                  '--depth-x': `${art.depthX}px`,
                  '--depth-y': `${art.depthY}px`,
                } as CSSProperties
              }
            >
              <div
                className={`${art.anim} mono text-xs px-2.5 py-1.5 rounded-xl border`}
                style={{
                  background: 'var(--fl-tile-bg)',
                  borderColor: 'var(--fl-border)',
                  color: 'var(--fl-text-muted)',
                }}
              >
                {art.glyph}
              </div>
            </div>
          ))}
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="fl-fx-canvas fixed inset-0 w-screen h-screen pointer-events-none z-[2] transition-opacity duration-300"
        aria-hidden="true"
      />
      {showGrain ? <div className="film-grain" aria-hidden="true" /> : null}
    </>
  );
}
