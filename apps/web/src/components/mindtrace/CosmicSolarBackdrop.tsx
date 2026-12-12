"use client";

import { useEffect, useRef } from "react";

interface CosmicSolarBackdropProps {
  orbitAngle: number;
  tiltX: number;
  tiltY: number;
  zoom: number;
}

interface StarParticle {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
}

interface Asteroid {
  radius: number;
  angle: number;
  speed: number;
  yOffset: number;
  size: number;
  color: string;
}

interface GalaxyPoint {
  x: number;
  y: number;
  z: number;
  size: number;
  color: string;
}

interface PlanetDef {
  orbitRadius: number;
  radius: number;
  speed: number;
  initialAngle: number;
  litColor: string;
  darkColor: string;
  glowColor: string;
  hasRing?: boolean;
  ringColor?: string;
  hasMoon?: boolean;
}

const PLANETS: PlanetDef[] = [
  {
    orbitRadius: 42,
    radius: 3.2,
    speed: 0.42,
    initialAngle: 0.8,
    litColor: "#fde68a",
    darkColor: "#78350f",
    glowColor: "rgba(251, 191, 36, 0.35)",
  },
  {
    orbitRadius: 68,
    radius: 5.8,
    speed: 0.28,
    initialAngle: 2.9,
    litColor: "#fb923c",
    darkColor: "#7c2d12",
    glowColor: "rgba(251, 146, 60, 0.4)",
  },
  {
    orbitRadius: 96,
    radius: 5.0,
    speed: 0.2,
    initialAngle: 5.1,
    litColor: "#67e8f9",
    darkColor: "#164e63",
    glowColor: "rgba(34, 211, 238, 0.45)",
    hasMoon: true,
  },
  {
    orbitRadius: 158,
    radius: 7.4,
    speed: 0.11,
    initialAngle: 5.75,
    litColor: "#93c5fd",
    darkColor: "#1e3a8a",
    glowColor: "rgba(96, 165, 250, 0.4)",
  },
  {
    orbitRadius: 204,
    radius: 8.6,
    speed: 0.075,
    initialAngle: 0.55,
    litColor: "#5eead4",
    darkColor: "#134e4a",
    glowColor: "rgba(45, 212, 191, 0.5)",
    hasRing: true,
    ringColor: "rgba(103, 232, 249, 0.55)",
  },
];

// Deterministic PRNG so SSR/client renders never drift
function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const STARS: StarParticle[] = Array.from({ length: 160 }, (_, i) => ({
  x: (seeded(i, 1) - 0.5) * 1100,
  y: (seeded(i, 2) - 0.5) * 650,
  z: (seeded(i, 3) - 0.5) * 500,
  size: seeded(i, 4) > 0.88 ? 1.8 : seeded(i, 5) > 0.5 ? 1.15 : 0.75,
  alpha: 0.2 + seeded(i, 6) * 0.65,
  twinkleSpeed: 0.6 + seeded(i, 7) * 1.8,
  phase: seeded(i, 8) * Math.PI * 2,
}));

const ASTEROIDS: Asteroid[] = Array.from({ length: 240 }, (_, i) => {
  const r = 114 + seeded(i, 11) * 28;
  const palette = ["#e2e8f0", "#fde68a", "#cbd5e1", "#bae6fd"];
  return {
    radius: r,
    angle: seeded(i, 12) * Math.PI * 2,
    speed: 0.045 + seeded(i, 13) * 0.035,
    yOffset: (seeded(i, 14) - 0.5) * 6,
    size: 0.7 + seeded(i, 15) * 1.3,
    color: palette[i % palette.length],
  };
});

const SPIRAL_GALAXY: GalaxyPoint[] = Array.from({ length: 220 }, (_, i) => {
  const arm = i % 2;
  const t = (i / 220) * 3.8;
  const spread = (seeded(i, 21) - 0.5) * (0.28 + t * 0.14);
  const angle = t * 2.1 + arm * Math.PI + spread;
  const dist = 3 + t * 14 + seeded(i, 22) * 5;
  const colors = ["#f5f3ff", "#c4b5fd", "#a78bfa", "#bae6fd"];
  return {
    x: Math.cos(angle) * dist,
    y: (seeded(i, 23) - 0.5) * 4,
    z: Math.sin(angle) * dist,
    size: i < 28 ? 1.6 : 0.75 + seeded(i, 24) * 0.9,
    color: i < 24 ? "#ffffff" : colors[i % colors.length],
  };
});

export function CosmicSolarBackdrop({
  orbitAngle,
  tiltX,
  tiltY,
  zoom,
}: CosmicSolarBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({ orbitAngle, tiltX, tiltY, zoom });

  useEffect(() => {
    propsRef.current = { orbitAngle, tiltX, tiltY, zoom };
  }, [orbitAngle, tiltX, tiltY, zoom]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const startTime = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const project = (
      x: number,
      y: number,
      z: number,
      cx: number,
      cy: number,
      rotY: number,
      rotX: number,
      scale: number
    ) => {
      // Rotate around Y then X
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const fov = 760;
      const perspective = fov / Math.max(120, fov + z2);
      return {
        sx: cx + x1 * perspective * scale,
        sy: cy + y2 * perspective * scale,
        depth: z2,
        p: perspective * scale,
      };
    };

    const drawFrame = (now: number) => {
      const t = (now - startTime) / 1000;
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : 800;
      const h = parent ? parent.clientHeight : 450;

      ctx.clearRect(0, 0, w, h);

      // Subtle deep-space radial nebula vignette
      const bgGrad = ctx.createRadialGradient(
        w * 0.68,
        h * 0.48,
        20,
        w * 0.5,
        h * 0.5,
        w * 0.78
      );
      bgGrad.addColorStop(0, "rgba(15, 23, 42, 0.45)");
      bgGrad.addColorStop(0.5, "rgba(6, 11, 25, 0.25)");
      bgGrad.addColorStop(1, "rgba(2, 5, 13, 0)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      const { orbitAngle: oa, tiltX: tx, tiltY: ty, zoom: zm } = propsRef.current;
      const camYaw = ((oa + ty) * Math.PI) / 180;
      const camPitch = ((22 + tx * 0.7) * Math.PI) / 180;

      // 1. Deep-space parallax starfield
      for (const s of STARS) {
        const pt = project(s.x, s.y, s.z, w * 0.5, h * 0.5, camYaw * 0.25, camPitch * 0.2, zm);
        const twinkle = 0.65 + 0.35 * Math.sin(t * s.twinkleSpeed + s.phase);
        ctx.fillStyle = `rgba(226, 232, 240, ${(s.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, s.size * Math.min(1.4, pt.p), 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Crisp 3D Spiral Galaxy (upper-left)
      const galCx = w * 0.14;
      const galCy = h * 0.27;
      const galCore = ctx.createRadialGradient(galCx, galCy, 1, galCx, galCy, 26);
      galCore.addColorStop(0, "rgba(255, 255, 255, 0.85)");
      galCore.addColorStop(0.35, "rgba(196, 181, 253, 0.32)");
      galCore.addColorStop(1, "rgba(139, 92, 246, 0)");
      ctx.fillStyle = galCore;
      ctx.beginPath();
      ctx.arc(galCx, galCy, 26, 0, Math.PI * 2);
      ctx.fill();

      for (const gp of SPIRAL_GALAXY) {
        const pt = project(
          gp.x,
          gp.y,
          gp.z,
          galCx,
          galCy,
          camYaw * 0.3 + t * 0.04,
          0.95 + tx * 0.01,
          zm
        );
        ctx.fillStyle = gp.color;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, gp.size * Math.min(1.3, pt.p), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 3. Solar System (right-center, tilted 3D orbital plane)
      const solarCx = w * 0.69;
      const solarCy = h * 0.48;
      const solarYaw = camYaw * 0.65;
      const solarPitch = camPitch;

      // Draw 7 crisp elliptical orbital rings
      const orbitRadii = [42, 68, 96, 118, 138, 158, 204];
      for (let i = 0; i < orbitRadii.length; i++) {
        const r = orbitRadii[i];
        ctx.beginPath();
        const steps = 84;
        for (let s = 0; s <= steps; s++) {
          const a = (s / steps) * Math.PI * 2;
          const pt = project(
            Math.cos(a) * r,
            0,
            Math.sin(a) * r,
            solarCx,
            solarCy,
            solarYaw,
            solarPitch,
            zm
          );
          if (s === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.strokeStyle =
          i === 3 || i === 4
            ? "rgba(253, 230, 138, 0.09)"
            : i === 6
              ? "rgba(103, 232, 249, 0.22)"
              : "rgba(148, 163, 184, 0.2)";
        ctx.lineWidth = i === 6 ? 1.1 : 0.85;
        ctx.stroke();
      }

      // Collect depth-sorted renderables (Sun, Asteroids, Planets)
      type Renderable = { depth: number; draw: () => void };
      const queue: Renderable[] = [];

      // Sun
      const sunPt = project(0, 0, 0, solarCx, solarCy, solarYaw, solarPitch, zm);
      queue.push({
        depth: sunPt.depth,
        draw: () => {
          const sunR = 17 * sunPt.p;
          const corona = ctx.createRadialGradient(
            sunPt.sx,
            sunPt.sy,
            sunR * 0.2,
            sunPt.sx,
            sunPt.sy,
            sunR * 3.8
          );
          corona.addColorStop(0, "rgba(255, 251, 235, 1)");
          corona.addColorStop(0.24, "rgba(253, 230, 138, 0.88)");
          corona.addColorStop(0.45, "rgba(245, 158, 11, 0.28)");
          corona.addColorStop(1, "rgba(245, 158, 11, 0)");
          ctx.fillStyle = corona;
          ctx.beginPath();
          ctx.arc(sunPt.sx, sunPt.sy, sunR * 3.8, 0, Math.PI * 2);
          ctx.fill();

          const core = ctx.createRadialGradient(
            sunPt.sx - sunR * 0.2,
            sunPt.sy - sunR * 0.2,
            1,
            sunPt.sx,
            sunPt.sy,
            sunR
          );
          core.addColorStop(0, "#ffffff");
          core.addColorStop(0.65, "#fef3c7");
          core.addColorStop(1, "#f59e0b");
          ctx.fillStyle = core;
          ctx.beginPath();
          ctx.arc(sunPt.sx, sunPt.sy, sunR, 0, Math.PI * 2);
          ctx.fill();
        },
      });

      // Asteroid Belt
      for (const ast of ASTEROIDS) {
        const a = ast.angle + t * ast.speed;
        const pt = project(
          Math.cos(a) * ast.radius,
          ast.yOffset,
          Math.sin(a) * ast.radius,
          solarCx,
          solarCy,
          solarYaw,
          solarPitch,
          zm
        );
        queue.push({
          depth: pt.depth,
          draw: () => {
            ctx.fillStyle = ast.color;
            ctx.globalAlpha = pt.depth < 0 ? 0.85 : 0.45;
            ctx.beginPath();
            ctx.arc(pt.sx, pt.sy, ast.size * Math.min(1.3, pt.p), 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          },
        });
      }

      // Planets (with Sun-facing directional shading + Saturn ring + Moon)
      for (const pl of PLANETS) {
        const a = pl.initialAngle + t * pl.speed;
        const wx = Math.cos(a) * pl.orbitRadius;
        const wz = Math.sin(a) * pl.orbitRadius;
        const pt = project(wx, 0, wz, solarCx, solarCy, solarYaw, solarPitch, zm);

        queue.push({
          depth: pt.depth,
          draw: () => {
            const pr = pl.radius * pt.p;
            // Atmospheric halo
            const halo = ctx.createRadialGradient(pt.sx, pt.sy, pr * 0.4, pt.sx, pt.sy, pr * 2.4);
            halo.addColorStop(0, pl.glowColor);
            halo.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(pt.sx, pt.sy, pr * 2.4, 0, Math.PI * 2);
            ctx.fill();

            // Back half of ring if ringed
            if (pl.hasRing && pl.ringColor) {
              ctx.save();
              ctx.translate(pt.sx, pt.sy);
              ctx.rotate(-0.28);
              ctx.beginPath();
              ctx.ellipse(0, 0, pr * 2.2, pr * 0.62, 0, Math.PI, Math.PI * 2);
              ctx.strokeStyle = pl.ringColor;
              ctx.lineWidth = Math.max(1.2, pr * 0.22);
              ctx.stroke();
              ctx.restore();
            }

            // Directional shading pointing toward Sun
            const dx = sunPt.sx - pt.sx;
            const dy = sunPt.sy - pt.sy;
            const len = Math.max(1, Math.hypot(dx, dy));
            const grad = ctx.createRadialGradient(
              pt.sx + (dx / len) * pr * 0.45,
              pt.sy + (dy / len) * pr * 0.45,
              pr * 0.1,
              pt.sx,
              pt.sy,
              pr
            );
            grad.addColorStop(0, pl.litColor);
            grad.addColorStop(1, pl.darkColor);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(pt.sx, pt.sy, pr, 0, Math.PI * 2);
            ctx.fill();

            // Front half of ring
            if (pl.hasRing && pl.ringColor) {
              ctx.save();
              ctx.translate(pt.sx, pt.sy);
              ctx.rotate(-0.28);
              ctx.beginPath();
              ctx.ellipse(0, 0, pr * 2.2, pr * 0.62, 0, 0, Math.PI);
              ctx.strokeStyle = pl.ringColor;
              ctx.lineWidth = Math.max(1.2, pr * 0.22);
              ctx.stroke();
              ctx.restore();
            }

            // Tiny orbiting moon
            if (pl.hasMoon) {
              const ma = t * 1.4;
              const mx = pt.sx + Math.cos(ma) * pr * 2.1;
              const my = pt.sy + Math.sin(ma) * pr * 0.85;
              ctx.fillStyle = "#e2e8f0";
              ctx.beginPath();
              ctx.arc(mx, my, Math.max(1.1, pr * 0.26), 0, Math.PI * 2);
              ctx.fill();
            }
          },
        });
      }

      // Painter's algorithm: draw farthest objects first
      queue.sort((a, b) => b.depth - a.depth);
      for (const item of queue) {
        item.draw();
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
