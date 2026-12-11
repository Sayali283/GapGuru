"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * GSAP 3D Animation Engine rendering continuous 3D floating geometric elements
 * and orbital rings with pointer-driven 3D parallax depth.
 */
export function Floating3DScene({ compact = false }: { compact?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-float-3d]").forEach((el, idx) => {
        const depth = Number(el.dataset.depth || 24);
        const duration = 3.8 + (idx % 4) * 0.85;

        gsap.to(el, {
          y: idx % 2 === 0 ? -20 : 20,
          x: idx % 3 === 0 ? 12 : -12,
          z: depth,
          rotationX: idx % 2 === 0 ? 14 : -12,
          rotationY: idx % 2 === 0 ? -18 : 18,
          rotationZ: idx % 3 === 0 ? 8 : -8,
          duration,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: idx * 0.25,
        });
      });

      gsap.to("[data-orbit-ring='outer']", {
        rotationZ: 360,
        duration: 28,
        repeat: -1,
        ease: "none",
      });

      gsap.to("[data-orbit-ring='inner']", {
        rotationZ: -360,
        duration: 18,
        repeat: -1,
        ease: "none",
      });
    }, container);

    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const nx = (e.clientX / innerWidth - 0.5) * 2;
      const ny = (e.clientY / innerHeight - 0.5) * 2;

      gsap.to(container, {
        rotationY: nx * 7,
        rotationX: -ny * 7,
        duration: 0.85,
        ease: "power2.out",
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      ctx.revert();
    };
  }, []);

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden perspective-1200 ${
        compact ? "opacity-45" : "opacity-80"
      }`}
      aria-hidden="true"
    >
      <div ref={containerRef} className="relative h-full w-full preserve-3d">
        {/* 3D Orbital Gyroscope Ring (top right) */}
        <div
          className="absolute -right-24 top-16 h-96 w-96 preserve-3d"
          style={{ transform: "rotateX(68deg) rotateY(-18deg)" }}
        >
          <div
            data-orbit-ring="outer"
            className="h-full w-full rounded-full border border-cyan-400/20 shadow-[0_0_40px_rgba(34,211,238,0.08)]"
          >
            <div className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400 shadow-[0_0_14px_#22d3ee]" />
          </div>
          <div
            data-orbit-ring="inner"
            className="absolute inset-10 rounded-full border border-dashed border-indigo-400/25"
          >
            <div className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-indigo-400 shadow-[0_0_12px_#818cf8]" />
          </div>
        </div>

        {/* 3D Floating Crystal Cube (top left) */}
        {!compact && (
          <div
            data-float-3d
            data-depth="36"
            className="absolute left-[7%] top-[19%] hidden h-14 w-14 rounded-xl border border-cyan-400/30 bg-cyan-500/10 backdrop-blur-md shadow-[0_0_24px_rgba(34,211,238,0.16)] lg:block"
          />
        )}

        {/* 3D Floating Prism Diamond (mid right) */}
        <div
          data-float-3d
          data-depth="44"
          className="absolute right-[9%] top-[56%] hidden h-12 w-12 rotate-45 rounded-xl border border-emerald-400/30 bg-emerald-500/10 backdrop-blur-md shadow-[0_0_24px_rgba(52,211,153,0.14)] lg:block"
        />

        {/* 3D Floating Ring Node (bottom left) */}
        <div
          data-float-3d
          data-depth="28"
          className="absolute bottom-[14%] left-[6%] hidden h-10 w-10 rounded-full border border-indigo-400/35 bg-indigo-500/10 backdrop-blur-md xl:block"
        />
      </div>
    </div>
  );
}
