"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  BrainCircuit,
  Compass,
  Globe2,
  Orbit,
} from "lucide-react";
import { Floating3DScene } from "@/components/motion/Floating3DScene";
import { Tilt3DCard } from "@/components/motion/Tilt3DCard";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

gsap.registerPlugin(ScrollTrigger);

const MINDTRACE_STAGES = [
  {
    step: "01",
    title: "Investigate",
    desc: "Capture both your selected answer and the reasoning behind it.",
  },
  {
    step: "02",
    title: "Diagnose",
    desc: "Surface a likely misconception hypothesis backed by your own words.",
  },
  {
    step: "03",
    title: "Challenge",
    desc: "Test your mental model with a targeted counterexample or analogy.",
  },
  {
    step: "04",
    title: "Teach Back",
    desc: "Explain the corrected concept in your own words against a rubric.",
  },
  {
    step: "05",
    title: "Verify Transfer",
    desc: "Apply the concept to a fresh scenario to confirm understanding.",
  },
  {
    step: "06",
    title: "Star Map",
    desc: "Track Corrected, Developing, and Unresolved concepts over time.",
  },
];

export default function LandingPage() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-stagger]", {
        y: 32,
        opacity: 0,
        rotationX: -10,
        transformPerspective: 900,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
      });

      gsap.to("[data-core-float]", {
        y: -16,
        rotationY: 8,
        rotationX: 5,
        duration: 4.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.from("[data-stage-card]", {
        scrollTrigger: {
          trigger: "[data-stages-grid]",
          start: "top 84%",
        },
        y: 38,
        opacity: 0,
        rotationX: -10,
        transformPerspective: 1000,
        duration: 0.75,
        stagger: 0.08,
        ease: "power2.out",
      });

      gsap.from("[data-showcase-panel]", {
        scrollTrigger: {
          trigger: "[data-showcase-panel]",
          start: "top 86%",
        },
        y: 40,
        opacity: 0,
        rotationX: -8,
        transformPerspective: 1100,
        duration: 0.8,
        ease: "power2.out",
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="relative min-h-screen overflow-hidden">
      <Floating3DScene />

      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#070a12]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10">
              <Compass className="h-4 w-4 text-cyan-400" />
            </div>
            <span className="font-mono text-sm font-semibold tracking-tight text-white">
              GapGuru
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/mindtrace/map"
              className="hidden rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/40 sm:inline-flex"
            >
              Star Map
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/40"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
            >
              Open App
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 pb-20 pt-14 sm:px-8 lg:grid-cols-12 lg:pt-20">
        <div className="space-y-6 lg:col-span-7">
          <p
            data-hero-stagger
            className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-400"
          >
            Personalised Learning with MINDTRACE
          </p>

          <h1
            data-hero-stagger
            className="text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Understand the{" "}
            <span className="font-editorial font-normal italic text-cyan-300">
              thinking.
            </span>
            <br />
            Transform the{" "}
            <span className="font-editorial font-normal italic text-indigo-300">
              learning.
            </span>
          </h1>

          <p
            data-hero-stagger
            className="max-w-xl text-base leading-relaxed text-slate-300"
          >
            Instead of just marking answers right or wrong, GapGuru investigates
            why you chose an answer, surfaces the underlying misconception,
            challenges it in{" "}
            <span className="font-mono text-sm text-cyan-200">
              English, हिंदी, or मराठी
            </span>
            , and verifies transfer mastery.
          </p>

          <div data-hero-stagger className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/mindtrace"
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
            >
              <BrainCircuit className="h-4 w-4" />
              Start MINDTRACE
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/mindtrace/map"
              className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-cyan-500/40"
            >
              <Orbit className="h-4 w-4 text-cyan-400" />
              Explore 3D Star Map
            </Link>
          </div>

          <div
            data-hero-stagger
            className="grid grid-cols-3 gap-6 border-t border-white/[0.08] pt-6"
          >
            <div>
              <div className="font-mono text-sm font-semibold text-white">
                Python, DBMS, Stats
              </div>
              <div className="mt-0.5 text-xs text-slate-400">
                Curated college subjects
              </div>
            </div>
            <div>
              <div className="font-mono text-sm font-semibold text-white">
                EN · हिंदी · मराठी
              </div>
              <div className="mt-0.5 text-xs text-slate-400">
                Multilingual tutoring
              </div>
            </div>
            <div>
              <div className="font-mono text-sm font-semibold text-white">
                6-Step Loop
              </div>
              <div className="mt-0.5 text-xs text-slate-400">
                Verified transfer mastery
              </div>
            </div>
          </div>
        </div>

        {/* 3D Floating MINDTRACE Crystal Core */}
        <div className="perspective-1200 lg:col-span-5">
          <Tilt3DCard intensity={10}>
            <div
              data-core-float
              className="glass-panel overflow-hidden rounded-xl p-3"
            >
              <div className="relative aspect-square overflow-hidden rounded-lg border border-white/[0.06] bg-[#040814]">
                <Image
                  src="/images/mindtrace-core.jpg"
                  alt="MINDTRACE 3D Neural Core"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </section>

      {/* 6-Stage MINDTRACE Pipeline */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
              How MINDTRACE Works
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Six steps from{" "}
              <span className="font-editorial font-normal italic text-cyan-300">
                misconception
              </span>{" "}
              to verified mastery
            </h2>
          </div>
          <Link
            href="/mindtrace"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-cyan-400 hover:text-cyan-300"
          >
            Try it now <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div
          data-stages-grid
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {MINDTRACE_STAGES.map((item) => (
            <Tilt3DCard key={item.step} intensity={6}>
              <div
                data-stage-card
                className="glass-panel glass-panel-hover h-full rounded-xl p-5"
              >
                <span className="font-mono text-xs font-medium text-cyan-400">
                  {item.step}
                </span>
                <h3 className="mt-2 text-base font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  {item.desc}
                </p>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </section>

      {/* Subject Showcase */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-8">
        <Tilt3DCard intensity={5}>
          <div
            data-showcase-panel
            className="glass-panel grid grid-cols-1 items-center gap-8 overflow-hidden rounded-xl p-6 sm:p-8 lg:grid-cols-12"
          >
            <div className="space-y-4 lg:col-span-6">
              <h2 className="text-2xl font-bold tracking-tight text-white">
                Diagnostic assessments, multilingual tutoring, and a{" "}
                <span className="font-editorial font-normal italic text-cyan-300">
                  3D Star Map
                </span>
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Start with a short diagnostic in Python, DBMS, or Statistics to
                uncover topic-level gaps, then resolve misconceptions in MINDTRACE
                and watch your Star Map update in real time.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-slate-300">
                  <Globe2 className="h-3.5 w-3.5 text-cyan-400" /> English · हिंदी · मराठी
                </span>
                <Link
                  href="/assessment"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:bg-cyan-500/20"
                >
                  Take Diagnostic <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-60 overflow-hidden rounded-lg border border-white/[0.08] sm:h-72">
                <Image
                  src="/images/learning-nodes.jpg"
                  alt="Python, DBMS, and Statistics visual overview"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Tilt3DCard>
      </section>
    </div>
  );
}
