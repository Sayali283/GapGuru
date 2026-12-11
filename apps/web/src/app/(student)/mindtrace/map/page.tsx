"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  AlertCircle,
  BrainCircuit,
  CheckCircle2,
  Clock,
  Minus,
  Orbit,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useAppState } from "@/context/AppStateContext";
import { MisconceptionRecord, MisconceptionStatus } from "@/types/gapguru";

const STATUS_BADGE: Record<
  MisconceptionStatus,
  { label: string; color: string; icon: typeof CheckCircle2 }
> = {
  corrected: {
    label: "Corrected",
    color: "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
    icon: CheckCircle2,
  },
  developing: {
    label: "Developing",
    color: "border-cyan-400/40 bg-cyan-500/15 text-cyan-300",
    icon: Clock,
  },
  detected: {
    label: "Detected",
    color: "border-amber-400/40 bg-amber-500/15 text-amber-300",
    icon: AlertCircle,
  },
  unresolved: {
    label: "Unresolved",
    color: "border-rose-400/40 bg-rose-500/15 text-rose-300",
    icon: AlertCircle,
  },
};

// Deterministic 3D starfield & depth values so SSR & hydration match cleanly
const STARFIELD = Array.from({ length: 75 }, (_, i) => ({
  id: i,
  x: ((i * 37 + 13) % 98) + 1,
  y: ((i * 53 + 29) % 96) + 2,
  size: i % 5 === 0 ? 2.5 : i % 2 === 0 ? 1.5 : 1,
  opacity: 0.25 + ((i * 19) % 70) / 100,
  z: ((i % 7) - 3) * 35,
}));

export default function MindtraceStarMapPage() {
  const { starMapNodes } = useAppState();
  const [floatingLabels, setFloatingLabels] = useState(true);
  const [hoverNames, setHoverNames] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [orbitAngle, setOrbitAngle] = useState(0);
  const [autoSpin, setAutoSpin] = useState(false);
  const [selectedNode, setSelectedNode] = useState<MisconceptionRecord>(
    starMapNodes[0]
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const viewportRef = useRef<HTMLDivElement>(null);
  const world3DRef = useRef<HTMLDivElement>(null);
  const pointerTiltRef = useRef({ rx: 0, ry: 0 });
  const orbitAngleRef = useRef(0);

  // Assign 3D Z-depths to each node for true 3D crystal constellation parallax
  const nodeDepths = useMemo(() => {
    const map: Record<string, number> = {};
    starMapNodes.forEach((n, idx) => {
      map[n.id] = ((idx % 5) - 2) * 42; // -84px to +84px in 3D space
    });
    return map;
  }, [starMapNodes]);

  // Helper to apply combined 360-degree scroll orbit + pointer 3D crystal tilt
  const apply3DTransform = (angle: number, rx: number, ry: number, scale: number) => {
    if (!world3DRef.current) return;
    gsap.to(world3DRef.current, {
      rotationY: angle + ry,
      rotationX: rx,
      scale,
      transformPerspective: 1100,
      duration: 0.55,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  // Gentle floating levitation on star nodes + orbital solar system spin
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to("[data-star-node]", {
        y: (i) => (i % 2 === 0 ? -7 : 7),
        duration: 3.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.2,
      });

      gsap.to("[data-solar-ring]", {
        rotationZ: 360,
        duration: 42,
        repeat: -1,
        ease: "none",
      });
    }, viewportRef);

    return () => ctx.revert();
  }, []);

  // Optional continuous 360 auto-orbit
  useEffect(() => {
    if (!autoSpin) return;
    const interval = setInterval(() => {
      orbitAngleRef.current = (orbitAngleRef.current + 1.2) % 360;
      setOrbitAngle(Math.round(orbitAngleRef.current));
      apply3DTransform(
        orbitAngleRef.current,
        pointerTiltRef.current.rx,
        pointerTiltRef.current.ry,
        zoom
      );
    }, 30);
    return () => clearInterval(interval);
  }, [autoSpin, zoom]);

  // Also tie page scroll (Lenis/window scroll) to 360° rotation
  useEffect(() => {
    const handleWindowScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const scrollRatio = window.scrollY / maxScroll;
      const nextAngle = Math.round(scrollRatio * 360);
      orbitAngleRef.current = nextAngle;
      setOrbitAngle(nextAngle);
      apply3DTransform(
        nextAngle,
        pointerTiltRef.current.rx,
        pointerTiltRef.current.ry,
        zoom
      );
    };

    window.addEventListener("scroll", handleWindowScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleWindowScroll);
  }, [zoom]);

  // 3D Crystal Pointer Tilt inside the Star Map viewport
  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    const ry = nx * 28; // Crystal-like responsive 3D horizontal tilt
    const rx = -ny * 24; // Crystal-like responsive 3D vertical tilt
    pointerTiltRef.current = { rx, ry };

    apply3DTransform(orbitAngleRef.current, rx, ry, zoom);
  };

  const handlePointerLeave = () => {
    pointerTiltRef.current = { rx: 0, ry: 0 };
    apply3DTransform(orbitAngleRef.current, 0, 0, zoom);
  };

  // Wheel scrolling directly over the Star Map rotates it 360 degrees
  const handleWheelOrbit = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY !== 0 ? e.deltaY : e.deltaX;
    const next = (orbitAngleRef.current + delta * 0.25 + 360) % 360;
    orbitAngleRef.current = next;
    setOrbitAngle(Math.round(next));
    apply3DTransform(
      next,
      pointerTiltRef.current.rx,
      pointerTiltRef.current.ry,
      zoom
    );
  };

  const handleResetOrbit = () => {
    orbitAngleRef.current = 0;
    pointerTiltRef.current = { rx: 0, ry: 0 };
    setOrbitAngle(0);
    setZoom(1);
    setAutoSpin(false);
    apply3DTransform(0, 0, 0, 1);
  };

  const activeNode =
    starMapNodes.find((n) => n.id === selectedNode?.id) ?? starMapNodes[0];

  const topicIdForNode = (nodeId: string) => {
    if (nodeId === "node-stats-corr") return "topic-st-corr";
    if (nodeId === "node-py-mutable") return "topic-py-mutable";
    if (nodeId === "node-db-null") return "topic-db-null";
    return "topic-st-corr";
  };

  return (
    <div className="space-y-6">
      {/* Top Bar matching uploaded Star Map screenshot */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Star Map
          </h1>
          <p className="text-xs text-slate-400">
            Move pointer for 3D crystal parallax · Scroll on map to orbit 360°
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAutoSpin(!autoSpin)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-xs transition ${
              autoSpin
                ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                : "border-slate-700 bg-slate-900/70 text-slate-300 hover:border-cyan-400/40"
            }`}
          >
            <Orbit className="h-3.5 w-3.5" />
            {autoSpin ? "Auto Orbit: ON" : "Auto Orbit"}
          </button>

          <button
            type="button"
            onClick={handleResetOrbit}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset 3D
          </button>
        </div>
      </div>

      {/* Main Split View: 3D Constellation Canvas + Right ALL NODES Panel */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 3D Constellation Map */}
        <div className="glass-panel relative overflow-hidden rounded-xl p-4 lg:col-span-8">
          {/* Constellation Toolbar */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/70 pb-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-slate-400">
                CONSTELLATION // 3D
              </span>
              <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] text-cyan-300">
                ORBIT {orbitAngle}° / 360°
              </span>
            </div>

            <div className="flex items-center gap-4 font-mono text-[11px] text-slate-300">
              <button
                type="button"
                onClick={() => setFloatingLabels(!floatingLabels)}
                className="flex items-center gap-2"
              >
                <span
                  className={`h-3.5 w-6 rounded-full p-0.5 transition ${
                    floatingLabels ? "bg-cyan-500" : "bg-slate-700"
                  }`}
                >
                  <span
                    className={`block h-2.5 w-2.5 rounded-full bg-white transition ${
                      floatingLabels ? "translate-x-2.5" : "translate-x-0"
                    }`}
                  />
                </span>
                FLOATING LABELS
              </button>

              <button
                type="button"
                onClick={() => setHoverNames(!hoverNames)}
                className="flex items-center gap-2"
              >
                <span
                  className={`h-3.5 w-6 rounded-full p-0.5 transition ${
                    hoverNames ? "bg-cyan-500" : "bg-slate-700"
                  }`}
                >
                  <span
                    className={`block h-2.5 w-2.5 rounded-full bg-white transition ${
                      hoverNames ? "translate-x-2.5" : "translate-x-0"
                    }`}
                  />
                </span>
                HOVER NAMES
              </button>
            </div>
          </div>

          {/* Interactive 3D Crystal Starfield Viewport */}
          <div
            ref={viewportRef}
            onMouseMove={handlePointerMove}
            onMouseLeave={handlePointerLeave}
            onWheel={handleWheelOrbit}
            className="perspective-1200 relative mt-3 h-[450px] cursor-grab overflow-hidden rounded-2xl border border-slate-800/80 bg-[#02050d] active:cursor-grabbing"
          >
            {/* 3D Rotatable Universe Container */}
            <div
              ref={world3DRef}
              className="preserve-3d relative h-full w-full"
            >
              {/* Deep Space Starfield Particles */}
              {STARFIELD.map((star) => (
                <span
                  key={star.id}
                  className="pointer-events-none absolute rounded-full bg-white"
                  style={{
                    left: `${star.x}%`,
                    top: `${star.y}%`,
                    width: star.size,
                    height: star.size,
                    opacity: star.opacity,
                    transform: `translateZ(${star.z}px)`,
                  }}
                />
              ))}

              {/* Distant Spiral Galaxy Accent (left side, matching reference image) */}
              <div
                className="pointer-events-none absolute left-[8%] top-[28%] h-14 w-20 rounded-full bg-gradient-to-r from-indigo-400/25 via-purple-300/35 to-cyan-300/15 blur-[2px]"
                style={{
                  transform: "translateZ(-90px) rotateZ(-22deg) rotateX(55deg)",
                }}
              />

              {/* Tilted 3D Solar System Orbital Rings (right side, matching reference image) */}
              <div
                className="pointer-events-none absolute right-[10%] top-[36%] h-52 w-52 preserve-3d"
                style={{
                  transform: "translateZ(-40px) rotateX(68deg) rotateY(-12deg)",
                }}
              >
                <div
                  data-solar-ring
                  className="relative h-full w-full rounded-full border border-amber-200/20"
                >
                  <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_10px_#22d3ee]" />
                  <div className="absolute inset-6 rounded-full border border-dashed border-slate-400/20">
                    <span className="absolute bottom-1 left-4 h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]" />
                  </div>
                  <div className="absolute inset-12 rounded-full border border-amber-300/25">
                    <span className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-100 shadow-[0_0_24px_#fde68a]" />
                  </div>
                </div>
              </div>

              {/* SVG Connection Lines */}
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                style={{ transform: "translateZ(0px)" }}
              >
                {starMapNodes.map((node) =>
                  node.relations.map((rel) => {
                    const target = starMapNodes.find(
                      (t) => t.id === rel.targetId
                    );
                    if (!target) return null;
                    const strokeColor =
                      rel.label === "requires"
                        ? "#22d3ee"
                        : rel.label === "builds on"
                          ? "#818cf8"
                          : rel.label === "extends"
                            ? "#34d399"
                            : "#f43f5e";
                    return (
                      <line
                        key={`${node.id}-${target.id}`}
                        x1={`${node.x}%`}
                        y1={`${node.y}%`}
                        x2={`${target.x}%`}
                        y2={`${target.y}%`}
                        stroke={strokeColor}
                        strokeOpacity={0.42}
                        strokeWidth={1.5}
                      />
                    );
                  })
                )}
              </svg>

              {/* 3D Crystal Constellation Nodes */}
              {starMapNodes.map((node) => {
                const isSelected = activeNode?.id === node.id;
                const showLabel =
                  floatingLabels || (hoverNames && hoveredId === node.id);
                const sizePx = 22 + Math.round(node.mastery / 5);
                const zDepth = nodeDepths[node.id] ?? 0;

                const nodeColor =
                  node.nodeType === "concept"
                    ? "from-cyan-200/90 to-teal-500/50 border-cyan-300/70 shadow-[0_0_26px_rgba(34,211,238,0.65)]"
                    : node.nodeType === "skill"
                      ? "from-indigo-300/90 to-violet-600/50 border-indigo-300/70 shadow-[0_0_26px_rgba(129,140,248,0.65)]"
                      : "from-amber-200/90 to-orange-500/50 border-amber-300/70 shadow-[0_0_26px_rgba(251,191,36,0.65)]";

                return (
                  <button
                    key={node.id}
                    type="button"
                    data-star-node
                    onClick={() => setSelectedNode(node)}
                    onMouseEnter={() => setHoveredId(node.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{
                      left: `${node.x}%`,
                      top: `${node.y}%`,
                      transform: `translate(-50%, -50%) translateZ(${zDepth}px)`,
                    }}
                    className="group preserve-3d absolute focus:outline-none"
                  >
                    {/* 3D Translucent Crystal Orb */}
                    <span
                      style={{ width: sizePx, height: sizePx }}
                      className={`relative flex items-center justify-center rounded-full border bg-gradient-to-br backdrop-blur-sm transition-transform duration-200 ${nodeColor} ${
                        isSelected
                          ? "scale-125 ring-4 ring-white/30"
                          : "group-hover:scale-110"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-white/90 shadow-[0_0_8px_#fff]" />
                    </span>

                    {showLabel && (
                      <span className="ml-2 mt-1 inline-block whitespace-nowrap rounded-md border border-slate-700/70 bg-slate-950/85 px-2 py-0.5 font-mono text-[10px] text-slate-200 backdrop-blur-sm">
                        {node.title}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Bottom-Left 360° Slider Scrubbing Hint */}
            <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-xl border border-slate-800/90 bg-slate-950/85 px-3 py-1.5 backdrop-blur-md">
              <span className="font-mono text-[10px] text-slate-400">360°</span>
              <input
                type="range"
                min={0}
                max={360}
                value={orbitAngle}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  orbitAngleRef.current = val;
                  setOrbitAngle(val);
                  apply3DTransform(
                    val,
                    pointerTiltRef.current.rx,
                    pointerTiltRef.current.ry,
                    zoom
                  );
                }}
                aria-label="360 degree star map orbit"
                className="h-1 w-24 accent-cyan-400"
              />
              <button
                type="button"
                onClick={handleResetOrbit}
                title="Reset 360° orbit"
                className="text-slate-400 hover:text-cyan-300"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="absolute bottom-4 right-4 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const next = Math.min(1.45, zoom + 0.15);
                  setZoom(next);
                  apply3DTransform(
                    orbitAngleRef.current,
                    pointerTiltRef.current.rx,
                    pointerTiltRef.current.ry,
                    next
                  );
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-950/90 text-slate-200 hover:border-cyan-400"
                aria-label="Zoom in"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = Math.max(0.75, zoom - 0.15);
                  setZoom(next);
                  apply3DTransform(
                    orbitAngleRef.current,
                    pointerTiltRef.current.rx,
                    pointerTiltRef.current.ry,
                    next
                  );
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-950/90 text-slate-200 hover:border-cyan-400"
                aria-label="Zoom out"
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Bottom Legend */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-2 font-mono text-[10px] text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-cyan-300" /> concept
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-indigo-400" /> skill
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-300" /> fact
              </span>
              <span className="text-slate-500">| star size ~ mastery</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-cyan-300">— requires</span>
              <span className="text-indigo-300">— builds on</span>
              <span className="text-emerald-300">— extends</span>
            </div>
          </div>

          {/* Selected Node Detail Strip */}
          {activeNode && (
            <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-cyan-500/20 bg-slate-950/75 p-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-cyan-300">
                    {activeNode.subjectName}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                      STATUS_BADGE[activeNode.status].color
                    }`}
                  >
                    {STATUS_BADGE[activeNode.status].label}
                  </span>
                </div>
                <div className="mt-1 text-base font-semibold text-white">
                  {activeNode.title}
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  {activeNode.description} · Last attempt: {activeNode.lastAttempt}
                </p>
              </div>
              <Link
                href={`/mindtrace?topic=${topicIdForNode(activeNode.id)}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-cyan-500/20 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30"
              >
                <BrainCircuit className="h-4 w-4" />
                {activeNode.nextAction}
              </Link>
            </div>
          )}
        </div>

        {/* Right Panel: ALL NODES */}
        <div className="glass-panel flex flex-col rounded-xl p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-300">
              ALL NODES ({starMapNodes.length})
            </span>
            <Sparkles className="h-4 w-4 text-cyan-300" />
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Tap a row to focus on the 3D constellation map.
          </p>

          <div className="mt-4 space-y-2.5 overflow-y-auto pr-1">
            {starMapNodes.length === 0 && (
              <div className="rounded-2xl border border-slate-800/80 bg-slate-950/60 p-5 text-center">
                <p className="text-xs text-slate-300">
                  No misconceptions mapped yet.
                </p>
                <Link
                  href="/mindtrace"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-slate-950"
                >
                  Start First MINDTRACE
                </Link>
              </div>
            )}
            {starMapNodes.map((node) => {
              const badge = STATUS_BADGE[node.status];
              const Icon = badge.icon;
              const isSelected = activeNode?.id === node.id;

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNode(node)}
                  className={`w-full rounded-2xl border p-3.5 text-left transition ${
                    isSelected
                      ? "border-cyan-400/50 bg-cyan-500/10"
                      : "border-slate-800/80 bg-slate-950/65 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-white">
                      {node.title}
                    </span>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] ${badge.color}`}
                    >
                      <Icon className="h-3 w-3" />
                      {badge.label}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    {node.nodeType} · {node.subjectName}
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500"
                        style={{ width: `${node.mastery}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-slate-300">
                      {node.mastery}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
