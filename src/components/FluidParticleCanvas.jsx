import { useEffect, useRef } from 'react';

const PARTICLE_COUNT = 220;

function seeded(i) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const CONFETTI_COLORS = ['#1D4ED8', '#39A0ED', '#C825B2', '#141413', '#8C8C86'];

/**
 * Fluid particles for the two signature moments:
 * 1) Opening 4-phase choreography:
 *    - 0.00 -> 0.12: Jumble of 220 swirling particles at center (50vw, 50vh)
 *    - 0.12 -> 0.36: Burst outward into open spaces across the viewport
 *    - 0.36 -> 0.68: Hover gently around the screen while the centered bio is visible
 *    - 0.68 -> 1.00: Pull together into a horizontal dotted line at y=50vh and transition into the line
 * 2) Contact:
 *    - Wide celebratory confetti burst across the Contact viewport on arrival.
 */
export function FluidParticleCanvas({ state, contactTopRef }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cols = 20;
    const rows = Math.ceil(PARTICLE_COUNT / cols);

    const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const r1 = seeded(i + 11);
      const r2 = seeded(i + 211);
      const r3 = seeded(i + 411);
      const r4 = seeded(i + 611);
      const r5 = seeded(i + 811);

      const normX = (col + 0.15 + r1 * 0.7) / cols;
      const normY = (row + 0.15 + r2 * 0.7) / rows;
      const confNormX = -0.1 + r3 * 1.05;
      const confNormY = -0.46 + r4 * 0.92;

      return {
        x: window.innerWidth * 0.5 + (r1 - 0.5) * 40,
        y: window.innerHeight * 0.5 + (r2 - 0.5) * 40,
        vx: 0,
        vy: 0,
        angle: r1 * Math.PI * 2,
        orbR: 3 + Math.pow(r2, 1.3) * 38,
        speed: (0.8 + r3 * 1.2) * (r4 > 0.5 ? 1 : -1),
        normX,
        normY,
        linePos: i / (PARTICLE_COUNT - 1),
        confNormX,
        confNormY,
        w: r5 > 0.6 ? 3.8 : r5 > 0.3 ? 2.6 : 1.8,
        h: r5 > 0.6 ? 1.8 : r5 > 0.3 ? 1.6 : 1.8,
        isRect: r5 > 0.35,
        rot: r1 * Math.PI * 2,
        rotSpeed: (r2 - 0.5) * 0.08,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        openingColor: r4 > 0.66 ? '#1D4ED8' : r4 > 0.25 ? '#141413' : '#767670',
        alpha: 0.34 + r3 * 0.46,
        phase: r5 * Math.PI * 2,
      };
    });

    let rafId = 0;
    let time = 0;
    let wasAnchored = false;
    let contactBurstT = 0;

    const render = () => {
      time += 0.018;
      const s = stateRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = s.vw;
      const h = s.vh;

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const contactRect = contactTopRef?.current?.getBoundingClientRect();
      const contactTopViewport = contactRect ? contactRect.top : h + 200;

      const isContactBurst = s.inContact && s.contactAnchored;
      if (isContactBurst && !wasAnchored) {
        const originX = s.leftRailX;
        const originY = contactTopViewport + s.contactAnchorY;
        for (let i = 0; i < particles.length; i++) {
          particles[i].x = originX;
          particles[i].y = originY;
          particles[i].vx = 0;
          particles[i].vy = 0;
        }
        contactBurstT = 0;
      }
      wasAnchored = isContactBurst;

      if (isContactBurst) {
        contactBurstT = Math.min(1, contactBurstT + 0.018);
      } else {
        contactBurstT = 0;
      }

      // Mode 1: 4-Phase Opening (Jumble -> Burst -> Hover -> Long Natural Convergence to One Dot)
      if (!s.isMobile && s.inBurst) {
        const bp = s.burstProgress;
        const coreX = w * 0.5;
        const coreY = h * 0.5;

        // 0.06 -> 0.30: Burst outward from center jumble to hover spaces
        const burstOutRaw = Math.min(1, Math.max(0, (bp - 0.06) / 0.24));
        const burstOutEase = 1 - Math.pow(1 - burstOutRaw, 3);

        // 0.60 -> 0.98: Long, natural inward spiral convergence into one single point (50vw, 50vh)
        const gatherRaw = Math.min(1, Math.max(0, (bp - 0.6) / 0.38));
        const gatherEase =
          gatherRaw < 0.5
            ? 4 * gatherRaw * gatherRaw * gatherRaw
            : 1 - Math.pow(-2 * gatherRaw + 2, 3) / 2;

        const fadeOut = bp <= 0.92 ? 1 : Math.max(0, 1 - (bp - 0.92) / 0.08);

        // Single crisp center dot emerges smoothly as particles finish converging
        if (gatherEase > 0.55 && fadeOut > 0.02) {
          ctx.globalAlpha = Math.min(1, (gatherEase - 0.55) / 0.35) * fadeOut;
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.arc(coreX, coreY, 2.75, 0, Math.PI * 2);
          ctx.fill();
        }

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.angle += 0.018 * p.speed;

          // 1. Center jumble position
          const jumbleX = coreX + Math.cos(p.angle) * p.orbR;
          const jumbleY = coreY + Math.sin(p.angle) * p.orbR * 0.85;

          // 2. Hovering open-space position
          const hoverX = p.normX * w + Math.sin(time * 0.9 + p.phase) * 10;
          const hoverY = p.normY * h + Math.cos(time * 0.8 + p.phase) * 10;

          // Interpolate jumble -> hover
          const midX = jumbleX + (hoverX - jumbleX) * burstOutEase;
          const midY = jumbleY + (hoverY - jumbleY) * burstOutEase;

          // 3. Natural inward spiral convergence into one center point (coreX, coreY)
          const swirlAmp = Math.sin(gatherRaw * Math.PI) * (p.orbR * 0.65);
          const targetX = midX + (coreX - midX) * gatherEase + Math.cos(p.angle * 1.4) * swirlAmp;
          const targetY = midY + (coreY - midY) * gatherEase + Math.sin(p.angle * 1.4) * swirlAmp;

          const ax = (targetX - p.x) * 0.14;
          const ay = (targetY - p.y) * 0.14;
          p.vx = (p.vx + ax) * 0.74;
          p.vy = (p.vy + ay) * 0.74;
          p.x += p.vx;
          p.y += p.vy;

          const pAlpha = p.alpha * fadeOut;
          if (pAlpha > 0.02) {
            ctx.globalAlpha = pAlpha;
            ctx.fillStyle = p.openingColor;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.h * 0.85, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (isContactBurst) {
        // Mode 2: Wide celebratory confetti burst across the Contact viewport
        const originX = s.leftRailX;
        const originY = contactTopViewport + s.contactAnchorY;
        const ease = 1 - Math.pow(1 - contactBurstT, 3);
        const settleAlpha = contactBurstT < 0.55 ? 1 : 0.45 + (1 - contactBurstT) * 0.55;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.rot += p.rotSpeed;

          const flutterX = Math.sin(time * 1.4 + p.phase) * 10;
          const flutterY = Math.cos(time * 1.1 + p.phase) * 10 + contactBurstT * 18;
          const targetX = originX + p.confNormX * w * ease + flutterX;
          const targetY = originY + p.confNormY * h * ease + flutterY;

          const ax = (targetX - p.x) * 0.12;
          const ay = (targetY - p.y) * 0.12;
          p.vx = (p.vx + ax) * 0.76;
          p.vy = (p.vy + ay) * 0.76;
          p.x += p.vx;
          p.y += p.vy;

          const pAlpha = p.alpha * settleAlpha * 0.85;
          if (pAlpha > 0.02) {
            ctx.save();
            ctx.globalAlpha = pAlpha;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            if (p.isRect) {
              ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
            } else {
              ctx.beginPath();
              ctx.arc(0, 0, p.h * 0.85, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [contactTopRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 3,
      }}
    />
  );
}
