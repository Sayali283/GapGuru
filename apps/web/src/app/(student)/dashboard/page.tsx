"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  Orbit,
} from "lucide-react";
import { useAppState } from "@/context/AppStateContext";
import { getMasteryBand } from "@/data/mockCurriculum";

export default function DashboardPage() {
  const { profile, subjects, starMapNodes, lastAssessmentScore } = useAppState();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-dash-card]", {
        y: 14,
        opacity: 0,
        duration: 0.45,
        stagger: 0.05,
        ease: "power2.out",
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const allTopics = subjects.flatMap((s) =>
    s.topics.map((t) => ({ ...t, subjectName: s.name }))
  );

  const assessedTopics = allTopics.filter((t) => t.proficiency !== null);
  const gapTopics = assessedTopics
    .map((t) => ({
      ...t,
      gap: Math.max(0, t.targetProficiency - (t.proficiency ?? 0)),
      band: getMasteryBand(t.proficiency),
    }))
    .sort((a, b) => b.gap - a.gap);

  const unresolvedNodes = starMapNodes.filter(
    (n) => n.status === "detected" || n.status === "unresolved"
  );
  const correctedCount = starMapNodes.filter(
    (n) => n.status === "corrected"
  ).length;

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-cyan-400">
            Overview
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Welcome back,{" "}
            <span className="font-editorial font-normal italic text-cyan-300">
              {(profile.name || "Student").split(" ")[0]}
            </span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            {profile.educationLevel || "Student"} · Language:{" "}
            <span className="font-mono uppercase text-cyan-400">
              {profile.preferredLanguage}
            </span>
          </p>
        </div>

        <Link
          href="/mindtrace"
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
        >
          <BrainCircuit className="h-4 w-4" />
          Launch MINDTRACE
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div data-dash-card className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Latest Diagnostic
            </span>
            <Activity className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2.5 text-3xl font-bold tracking-tight text-white">
            {lastAssessmentScore !== null ? `${lastAssessmentScore}%` : "--"}
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            {assessedTopics.length} of {allTopics.length} topics assessed
          </p>
        </div>

        <div data-dash-card className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              MINDTRACE Progress
            </span>
            <Orbit className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="text-3xl font-bold tracking-tight text-emerald-400">
              {correctedCount}
            </span>
            <span className="text-xs text-slate-400">
              corrected · {unresolvedNodes.length} active
            </span>
          </div>
          <Link
            href="/mindtrace/map"
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:underline"
          >
            Open Star Map <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div data-dash-card className="glass-panel rounded-xl p-5">
          <div className="text-xs font-medium text-cyan-400">
            Recommended Next Action
          </div>
          <div className="mt-2 text-base font-semibold text-white">
            {unresolvedNodes[0]?.topicName ?? "Start Diagnostic Assessment"}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {unresolvedNodes[0]?.nextAction ??
              "Run a diagnostic to calibrate your topic mastery."}
          </p>
          <Link
            href={unresolvedNodes[0] ? "/mindtrace" : "/assessment"}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20"
          >
            {unresolvedNodes[0] ? "Investigate Now" : "Start Assessment"}{" "}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Skill Gaps & Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div data-dash-card className="glass-panel rounded-xl p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">
                Topic-Level Skill Gaps
              </h2>
              <p className="text-xs text-slate-400">
                Target proficiency: 80%
              </p>
            </div>
            <Link
              href="/assessment"
              className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/40"
            >
              Run Diagnostic
            </Link>
          </div>

          {gapTopics.length === 0 ? (
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-6 text-center">
              <p className="text-sm text-slate-300">
                No topics assessed yet.
              </p>
              <Link
                href="/assessment"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-slate-950"
              >
                Take First Diagnostic
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {gapTopics.map((topic) => (
                <div
                  key={topic.id}
                  className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-medium text-white">
                        {topic.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {topic.subjectName} · {topic.band}
                      </div>
                    </div>
                    <div className="font-mono text-xs">
                      <span className="text-slate-200">{topic.proficiency}%</span>
                      {topic.gap > 0 ? (
                        <span className="ml-2 text-amber-400">
                          (-{topic.gap}% gap)
                        </span>
                      ) : (
                        <span className="ml-2 inline-flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Mastered
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-cyan-400 transition-all duration-500"
                      style={{ width: `${topic.proficiency ?? 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div data-dash-card className="space-y-4 lg:col-span-5">
          <div className="glass-panel rounded-xl p-5">
            <h2 className="text-base font-semibold text-white">
              Misconception Alerts
            </h2>
            <div className="mt-3.5 space-y-2.5">
              {starMapNodes.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No misconceptions recorded yet. Start a MINDTRACE session to inspect your reasoning.
                </p>
              ) : (
                starMapNodes.slice(0, 3).map((node) => (
                  <div
                    key={node.id}
                    className="flex items-start gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] p-3"
                  >
                    <AlertTriangle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        node.status === "corrected"
                          ? "text-emerald-400"
                          : node.status === "developing"
                            ? "text-cyan-400"
                            : "text-amber-400"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-white">
                          {node.title}
                        </span>
                        <span className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                          {node.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        {node.nextAction}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="glass-panel flex items-center justify-between rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10">
                <Bot className="h-4 w-4 text-cyan-400" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">
                  Multilingual AI Tutor
                </div>
                <div className="text-xs text-slate-400">
                  English, हिंदी, or मराठी
                </div>
              </div>
            </div>
            <Link
              href="/tutor"
              className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/40"
            >
              Open Chat
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
