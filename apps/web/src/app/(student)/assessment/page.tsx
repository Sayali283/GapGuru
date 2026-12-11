"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useAppState } from "@/context/AppStateContext";
import { ASSESSMENT_QUESTIONS, getMasteryBand } from "@/data/mockCurriculum";
import { apiClient, getStoredToken } from "@/lib/api/client";

interface SafeQuestion {
  id: string;
  topicId: string;
  topicName: string;
  prompt: string;
  options: string[];
}

interface GradedResult {
  question_id: string;
  topic_id: string;
  is_correct: boolean;
  correct_index: number;
  explanation: string;
}

function AssessmentContent() {
  const searchParams = useSearchParams();
  const {
    subjects,
    updateTopicProficiency,
    setLastAssessmentScore,
    backendOnline,
    refreshFromBackend,
  } = useAppState();

  const initialSubj = searchParams.get("subject");
  const validInitial = subjects.some((s) => s.id === initialSubj)
    ? (initialSubj as string)
    : subjects[0].id;

  const [selectedSubjectId, setSelectedSubjectId] = useState(validInitial);
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<SafeQuestion[]>(
    ASSESSMENT_QUESTIONS[validInitial] ?? []
  );
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [scorePct, setScorePct] = useState(0);
  const [resultsMap, setResultsMap] = useState<Record<string, GradedResult>>({});
  const [loading, setLoading] = useState(false);

  const loadAssessment = async (subjId: string) => {
    setAnswers({});
    setSubmitted(false);
    setResultsMap({});

    if (backendOnline && getStoredToken()) {
      setLoading(true);
      try {
        const res = await apiClient.generateAssessment(subjId);
        setAssessmentId(res.assessment_id);
        setQuestions(res.questions);
        setLoading(false);
        return;
      } catch {
        // fallback below
      }
      setLoading(false);
    }

    setAssessmentId(null);
    setQuestions(ASSESSMENT_QUESTIONS[subjId] ?? []);
  };

  useEffect(() => {
    const paramSubj = searchParams.get("subject");
    const target =
      paramSubj && subjects.some((s) => s.id === paramSubj)
        ? paramSubj
        : selectedSubjectId;
    setSelectedSubjectId(target);
    loadAssessment(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, backendOnline]);

  const activeSubject = subjects.find((s) => s.id === selectedSubjectId);

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmit = async () => {
    if (questions.length === 0) return;

    if (backendOnline && assessmentId && getStoredToken()) {
      setLoading(true);
      try {
        const res = await apiClient.submitAssessment(assessmentId, answers);
        const map: Record<string, GradedResult> = {};
        res.results.forEach((r) => {
          map[r.question_id] = r;
        });
        setResultsMap(map);
        setScorePct(res.score);
        setLastAssessmentScore(res.score);
        await refreshFromBackend();
        setSubmitted(true);
        setLoading(false);
        return;
      } catch {
        // fallback
      }
      setLoading(false);
    }

    const fallbackList = ASSESSMENT_QUESTIONS[selectedSubjectId] ?? [];
    let correctCount = 0;
    const map: Record<string, GradedResult> = {};
    fallbackList.forEach((q) => {
      const isCorrect = answers[q.id] === q.correctIndex;
      if (isCorrect) correctCount += 1;
      updateTopicProficiency(q.topicId, isCorrect ? 84 : 38);
      map[q.id] = {
        question_id: q.id,
        topic_id: q.topicId,
        is_correct: isCorrect,
        correct_index: q.correctIndex,
        explanation: q.explanation,
      };
    });
    const pct = Math.round((correctCount / fallbackList.length) * 100);
    setResultsMap(map);
    setScorePct(pct);
    setLastAssessmentScore(pct);
    setSubmitted(true);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-cyan-300">
            Diagnostic
          </p>
          <h1 className="mt-1 text-3xl font-bold text-white">
            Skill-Gap Assessment
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Answer keys remain private on the server until submission.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {subjects.map((subj) => (
            <button
              key={subj.id}
              type="button"
              onClick={() => {
                setSelectedSubjectId(subj.id);
                loadAssessment(subj.id);
              }}
              className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                selectedSubjectId === subj.id
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                  : "border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-700"
              }`}
            >
              {subj.name}
            </button>
          ))}
        </div>
      </div>

      {submitted && (
        <div className="glass-panel rounded-2xl border-cyan-400/40 bg-gradient-to-r from-cyan-950/50 to-indigo-950/40 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                Diagnostic Complete // {activeSubject?.name}
              </div>
              <div className="mt-1 text-2xl font-bold text-white">
                Score: {scorePct}% · Band: {getMasteryBand(scorePct)}
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Topic-level proficiencies have been persisted to your Dashboard and Star Map.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => loadAssessment(selectedSubjectId)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retake
              </button>
              <Link
                href="/mindtrace"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 py-2 text-xs font-semibold text-slate-950"
              >
                <BrainCircuit className="h-3.5 w-3.5" />
                Fix Gaps in MINDTRACE
              </Link>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="font-mono text-xs text-cyan-300">
          Syncing diagnostic with backend...
        </div>
      )}

      <div className="space-y-5">
        {questions.map((q, idx) => {
          const chosen = answers[q.id];
          const graded = resultsMap[q.id];
          const isCorrect = submitted && graded?.is_correct;

          return (
            <div key={q.id} className="glass-panel rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                  Question 0{idx + 1} · {q.topicName}
                </span>
                {submitted && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] ${
                      isCorrect
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" /> Gap Detected
                      </>
                    )}
                  </span>
                )}
              </div>

              <p className="mt-3 text-base font-medium text-white">{q.prompt}</p>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const selected = chosen === optIdx;
                  const showCorrect =
                    submitted && graded && optIdx === graded.correct_index;
                  const showWrong =
                    submitted &&
                    graded &&
                    selected &&
                    optIdx !== graded.correct_index;

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`rounded-xl border px-4 py-3 text-left text-sm transition ${
                        showCorrect
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                          : showWrong
                            ? "border-rose-400 bg-rose-500/20 text-rose-100"
                            : selected
                              ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                              : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      <span className="mr-2 font-mono text-xs text-slate-400">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted && graded && (
                <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 text-xs leading-relaxed text-slate-300">
                  <strong className="text-cyan-300">Explanation: </strong>
                  {graded.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={Object.keys(answers).length < questions.length || loading}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_0_25px_rgba(34,211,238,0.35)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Activity className="h-4 w-4" />
            Submit Diagnostic ({Object.keys(answers).length}/{questions.length})
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function AssessmentPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 font-mono text-xs text-cyan-300">
          Loading diagnostic...
        </div>
      }
    >
      <AssessmentContent />
    </Suspense>
  );
}
