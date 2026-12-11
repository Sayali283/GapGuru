"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, BrainCircuit, Sparkles } from "lucide-react";
import { useAppState } from "@/context/AppStateContext";
import { getMasteryBand } from "@/data/mockCurriculum";
import { Tilt3DCard } from "@/components/motion/Tilt3DCard";

export default function SubjectsPage() {
  const { subjects } = useAppState();

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-cyan-300">
            Catalogue
          </p>
          <h1 className="mt-1 text-3xl font-bold text-white">
            Subjects & Topics
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Select a subject to run a diagnostic MCQ or launch MINDTRACE on a specific topic.
          </p>
        </div>
        <Link
          href="/assessment"
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-4 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
        >
          Start Diagnostic Assessment
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="space-y-6">
        {subjects.map((subject) => (
          <div key={subject.id} className="glass-panel rounded-xl p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2.5">
                  <BookOpen className="h-5 w-5 text-cyan-300" />
                  <h2 className="text-xl font-semibold text-white">
                    {subject.name}
                  </h2>
                </div>
                <p className="mt-1 text-sm text-slate-400">
                  {subject.description}
                </p>
              </div>
              <Link
                href={`/assessment?subject=${subject.id}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200"
              >
                Diagnose Subject
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {subject.topics.map((topic) => {
                const band = getMasteryBand(topic.proficiency);
                return (
                  <Tilt3DCard key={topic.id} intensity={7}>
                    <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-800/80 bg-slate-950/65 p-5 transition hover:border-cyan-400/35">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 font-mono text-[10px] text-slate-300">
                            {topic.difficulty}
                          </span>
                          <span
                            className={`font-mono text-[11px] ${
                              band === "not_assessed"
                                ? "text-slate-500"
                                : band === "Mastered"
                                  ? "text-emerald-300"
                                  : "text-cyan-300"
                            }`}
                          >
                            {topic.proficiency === null
                              ? "not_assessed"
                              : `${topic.proficiency}% · ${band}`}
                          </span>
                        </div>
                        <h3 className="mt-3 text-base font-semibold text-white">
                          {topic.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                          {topic.description}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center gap-2 pt-2">
                        <Link
                          href={`/mindtrace?topic=${topic.id}`}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-500/15 px-3 py-2 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/25"
                        >
                          <BrainCircuit className="h-3.5 w-3.5" />
                          MINDTRACE
                        </Link>
                        <Link
                          href="/tutor"
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-300 hover:border-indigo-400/40"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                          Tutor
                        </Link>
                      </div>
                    </div>
                  </Tilt3DCard>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
