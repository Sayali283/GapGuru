"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import gsap from "gsap";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Lightbulb,
  MessageSquareText,
  Orbit,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useAppState } from "@/context/AppStateContext";
import { MINDTRACE_SCENARIOS } from "@/data/mockCurriculum";
import { apiClient, getStoredToken } from "@/lib/api/client";
import {
  DiagnosisOutput,
  MindtraceOutcome,
  MindtraceStage,
  TeachbackEvaluation,
} from "@/types/gapguru";

const STAGES: { id: MindtraceStage; label: string }[] = [
  { id: "investigate", label: "1. Investigate" },
  { id: "diagnose", label: "2. Diagnose" },
  { id: "challenge", label: "3. Challenge" },
  { id: "teachback", label: "4. Teach Back" },
  { id: "verify", label: "5. Verify" },
  { id: "outcome", label: "6. Outcome" },
];

function MindtraceContent() {
  const searchParams = useSearchParams();
  const {
    profile,
    recordMindtraceOutcome,
    backendOnline,
    refreshFromBackend,
  } = useAppState();
  const lang = profile.preferredLanguage;

  const scenarioKeys = Object.keys(MINDTRACE_SCENARIOS);
  const paramTopic = searchParams.get("topic");
  const initialTopic =
    paramTopic && scenarioKeys.includes(paramTopic)
      ? paramTopic
      : scenarioKeys[0];

  const [selectedTopicId, setSelectedTopicId] = useState(initialTopic);
  const scenario = MINDTRACE_SCENARIOS[selectedTopicId];

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [stage, setStage] = useState<MindtraceStage>("investigate");
  const [initialAnswer, setInitialAnswer] = useState<number | null>(null);
  const [reasoning, setReasoning] = useState("");
  const [liveDiagnosis, setLiveDiagnosis] = useState<DiagnosisOutput | null>(
    null
  );
  const [liveChallenge, setLiveChallenge] = useState<{
    type: string;
    title: string;
    content: string;
    promptHint: string;
  } | null>(null);
  const [teachbackText, setTeachbackText] = useState("");
  const [evaluation, setEvaluation] = useState<TeachbackEvaluation | null>(
    null
  );
  const [liveTransferQ, setLiveTransferQ] = useState<{
    prompt: string;
    options: string[];
  } | null>(null);
  const [transferAnswer, setTransferAnswer] = useState<number | null>(null);
  const [finalOutcome, setFinalOutcome] = useState<MindtraceOutcome | null>(
    null
  );
  const [transferExplanation, setTransferExplanation] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const stageCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = searchParams.get("topic");
    if (t && scenarioKeys.includes(t)) {
      setSelectedTopicId(t);
    }
  }, [searchParams, scenarioKeys]);

  useEffect(() => {
    if (!stageCardRef.current) return;
    gsap.fromTo(
      stageCardRef.current,
      { y: 18, opacity: 0, rotationX: -6, transformPerspective: 900 },
      { y: 0, opacity: 1, rotationX: 0, duration: 0.5, ease: "power2.out" }
    );
  }, [stage, selectedTopicId]);

  const resetSession = (newTopicId?: string) => {
    if (newTopicId) setSelectedTopicId(newTopicId);
    setSessionId(null);
    setStage("investigate");
    setInitialAnswer(null);
    setReasoning("");
    setLiveDiagnosis(null);
    setLiveChallenge(null);
    setTeachbackText("");
    setEvaluation(null);
    setLiveTransferQ(null);
    setTransferAnswer(null);
    setFinalOutcome(null);
    setTransferExplanation("");
    setErrorMsg(null);
  };

  const diagnosis = liveDiagnosis ?? scenario.diagnosisByLang[lang];
  const challenge = liveChallenge ?? scenario.challengeByLang[lang];

  const handleInvestigateSubmit = async () => {
    if (initialAnswer === null || reasoning.trim().length < 5) return;
    setErrorMsg(null);

    if (backendOnline && getStoredToken()) {
      setBusy(true);
      try {
        let sid = sessionId;
        if (!sid) {
          const started = await apiClient.startMindtrace(selectedTopicId, lang);
          sid = started.session_id;
          setSessionId(sid);
        }
        const diagRes = await apiClient.submitMindtraceReasoning(
          sid,
          initialAnswer,
          reasoning,
          lang
        );
        setLiveDiagnosis(diagRes.diagnosis);
        setStage("diagnose");
        setBusy(false);
        return;
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? `${err.message} (You can retry or continue with local preview.)`
            : "AI service error. Please retry."
        );
        setBusy(false);
        return;
      }
    }

    setStage("diagnose");
  };

  const handleProceedToChallenge = async () => {
    setErrorMsg(null);
    if (backendOnline && sessionId && getStoredToken()) {
      setBusy(true);
      try {
        const res = await apiClient.getMindtraceChallenge(sessionId);
        setLiveChallenge({
          type: res.challenge.challenge_type,
          title: res.challenge.title,
          content: res.challenge.content,
          promptHint: res.challenge.prompt_hint,
        });
        setStage("challenge");
        setBusy(false);
        return;
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not generate challenge."
        );
        setBusy(false);
        return;
      }
    }
    setStage("challenge");
  };

  const handleEvaluateTeachback = async () => {
    setErrorMsg(null);
    if (backendOnline && sessionId && getStoredToken()) {
      setBusy(true);
      try {
        const res = await apiClient.submitMindtraceTeachback(
          sessionId,
          teachbackText,
          lang
        );
        setEvaluation(res.evaluation);
        setLiveTransferQ(res.transfer_question);
        setStage("verify");
        setBusy(false);
        return;
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not evaluate teach-back."
        );
        setBusy(false);
        return;
      }
    }

    const words = teachbackText.trim().split(/\s+/).length;
    const lower = teachbackText.toLowerCase();
    const hasKeyConcept =
      lower.includes("confound") ||
      lower.includes("third") ||
      lower.includes("rain") ||
      lower.includes("none") ||
      lower.includes("null") ||
      lower.includes("unknown") ||
      lower.includes("def") ||
      words >= 12;

    const evalType: TeachbackEvaluation["evaluation"] =
      words < 5 ? "insufficient" : hasKeyConcept ? "strong" : "partial";

    setEvaluation({
      evaluation: evalType,
      rubric_scores: {
        conceptual_accuracy:
          evalType === "strong" ? 0.92 : evalType === "partial" ? 0.68 : 0.35,
        reasoning:
          evalType === "strong" ? 0.88 : evalType === "partial" ? 0.65 : 0.3,
        application:
          evalType === "strong" ? 0.85 : evalType === "partial" ? 0.6 : 0.25,
      },
      strengths:
        evalType === "strong"
          ? ["Clearly distinguishes surface pattern from underlying mechanism."]
          : ["Attempted to explain the scenario in your own words."],
      remaining_confusion:
        evalType === "strong"
          ? []
          : [
              "Explicitly state the hidden mechanism (e.g., third variable / None sentinel / IS NULL).",
            ],
      feedback:
        evalType === "strong"
          ? "Strong teach-back! You accurately captured the core concept. Proceed to the transfer check."
          : "Moving in the right direction—let's test your understanding on a new transfer scenario.",
      ready_for_transfer: true,
      response_language: lang,
    });
    setStage("verify");
  };

  const handleVerifyTransfer = async () => {
    if (transferAnswer === null || !evaluation) return;
    setErrorMsg(null);

    if (backendOnline && sessionId && getStoredToken()) {
      setBusy(true);
      try {
        const res = await apiClient.submitMindtraceTransfer(
          sessionId,
          transferAnswer
        );
        setFinalOutcome(res.outcome);
        setTransferExplanation(res.explanation);
        await refreshFromBackend();
        setStage("outcome");
        setBusy(false);
        return;
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not submit transfer."
        );
        setBusy(false);
        return;
      }
    }

    const transferCorrect = transferAnswer === scenario.correctTransferIndex;
    let outcome: MindtraceOutcome = "unresolved";
    if (evaluation.evaluation === "strong" && transferCorrect) {
      outcome = "corrected";
    } else if (
      (evaluation.evaluation === "partial" && transferCorrect) ||
      (evaluation.evaluation === "strong" && !transferCorrect)
    ) {
      outcome = "developing";
    }

    setFinalOutcome(outcome);
    setTransferExplanation(scenario.transferExplanation);
    recordMindtraceOutcome(
      scenario.topicId,
      scenario.topicName,
      scenario.subjectName,
      outcome,
      diagnosis.misconception_code,
      scenario.topicName
    );
    setStage("outcome");
  };

  const currentStepIdx = STAGES.findIndex((s) => s.id === stage);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-cyan-300">
            <span>MINDTRACE</span>
            <span
              className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                backendOnline
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                  : "border-amber-400/40 bg-amber-500/15 text-amber-300"
              }`}
            >
              {backendOnline ? "LIVE" : "OFFLINE"}
            </span>
          </div>
          <h1 className="mt-1 text-3xl font-bold text-white">
            Concept Investigation
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Test your reasoning, challenge misconceptions, and verify transfer in{" "}
            <span className="font-mono uppercase text-cyan-300">{lang}</span>.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {scenarioKeys.map((key) => {
            const sc = MINDTRACE_SCENARIOS[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => resetSession(key)}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                  selectedTopicId === key
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                    : "border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-700"
                }`}
              >
                {sc.topicName}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {STAGES.map((s, idx) => {
          const isCurrent = s.id === stage;
          const isDone = idx < currentStepIdx;
          return (
            <div
              key={s.id}
              className={`rounded-xl border px-3 py-2 font-mono text-[11px] transition ${
                isCurrent
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.2)]"
                  : isDone
                    ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                    : "border-slate-800/80 bg-slate-950/60 text-slate-500"
              }`}
            >
              {s.label}
            </div>
          );
        })}
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      <div ref={stageCardRef} className="glass-panel rounded-xl p-6 sm:p-7">
        {stage === "investigate" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                Stage 01 // Investigate Reasoning · {scenario.subjectName}
              </span>
              <button
                type="button"
                onClick={() => {
                  setInitialAnswer(0);
                  setReasoning(scenario.defaultReasoning);
                }}
                className="rounded-lg border border-indigo-400/35 bg-indigo-500/15 px-3 py-1 font-mono text-[11px] text-indigo-200 hover:bg-indigo-500/25"
              >
                Fill Demo Reasoning
              </button>
            </div>

            <p className="text-lg font-medium leading-relaxed text-white">
              {scenario.initialQuestion}
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {scenario.initialOptions.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setInitialAnswer(idx)}
                  className={`rounded-xl border p-4 text-left text-sm transition ${
                    initialAnswer === idx
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                      : "border-slate-800 bg-slate-950/65 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <span className="mr-2 font-mono text-xs text-slate-400">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt}
                </button>
              ))}
            </div>

            <div>
              <label className="mb-2 block font-mono text-xs text-slate-300">
                Explain why you chose this answer (in your own words):
              </label>
              <textarea
                rows={3}
                value={reasoning}
                onChange={(e) => setReasoning(e.target.value)}
                placeholder="Write your reasoning here so MINDTRACE can check your mental model..."
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 p-3.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={
                  initialAnswer === null || reasoning.trim().length < 5 || busy
                }
                onClick={handleInvestigateSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-6 py-3 text-sm font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {busy ? "Analyzing with Gemini..." : "Analyze My Reasoning"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {stage === "diagnose" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-amber-300">
                <ShieldAlert className="h-4 w-4" />
                Stage 02 // Likely Misconception Hypothesis
              </span>
              <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 font-mono text-xs text-cyan-200">
                {diagnosis.misconception_code} ·{" "}
                {Math.round(diagnosis.confidence * 100)}% confidence
              </span>
            </div>

            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5">
              <h2 className="text-xl font-semibold text-white">
                {diagnosis.misconception_title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {diagnosis.student_belief_summary}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/65 p-5">
                <div className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                  Evidence From Your Response
                </div>
                <ul className="mt-3 space-y-2 text-sm text-slate-300">
                  {diagnosis.evidence_from_response.map((ev, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                      <span>{ev}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 text-xs italic text-slate-400">
                  Your reasoning: &ldquo;{reasoning}&rdquo;
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/65 p-5">
                <div className="font-mono text-xs uppercase tracking-widest text-indigo-300">
                  Conceptual Explanation
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-200">
                  {diagnosis.conceptual_explanation}
                </p>
                <div className="mt-3 text-xs text-slate-400">
                  Strategy: {diagnosis.recommended_strategy}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={busy}
                onClick={handleProceedToChallenge}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-6 py-3 text-sm font-semibold text-slate-950 disabled:opacity-45"
              >
                {busy
                  ? "Generating Targeted Challenge..."
                  : "Proceed to Targeted Challenge"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {stage === "challenge" && (
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-indigo-300">
              <Lightbulb className="h-4 w-4" />
              Stage 03 // Targeted {challenge.type}
            </span>

            <div className="rounded-2xl border border-indigo-400/35 bg-indigo-500/10 p-6">
              <h2 className="text-xl font-semibold text-white">
                {challenge.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-200">
                {challenge.content}
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStage("teachback")}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-6 py-3 text-sm font-semibold text-slate-950"
              >
                I&apos;m Ready to Teach Back
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {stage === "teachback" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan-300">
                <MessageSquareText className="h-4 w-4" />
                Stage 04 // Teach Back in Your Own Words
              </span>
              <button
                type="button"
                onClick={() =>
                  setTeachbackText(
                    "A confounding third variable like heavy rain or prior math prep can drive both variables at once, so correlation alone never proves causation."
                  )
                }
                className="rounded-lg border border-indigo-400/35 bg-indigo-500/15 px-3 py-1 font-mono text-[11px] text-indigo-200"
              >
                Fill Strong Teach-Back
              </button>
            </div>

            <p className="text-sm text-slate-300">{challenge.promptHint}</p>

            <textarea
              rows={4}
              value={teachbackText}
              onChange={(e) => setTeachbackText(e.target.value)}
              placeholder="Explain the corrected concept clearly in your own words..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 p-4 text-sm text-slate-100 outline-none focus:border-cyan-400"
            />

            <div className="flex justify-end">
              <button
                type="button"
                disabled={teachbackText.trim().length < 5 || busy}
                onClick={handleEvaluateTeachback}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-6 py-3 text-sm font-semibold text-slate-950 disabled:opacity-45"
              >
                {busy ? "Evaluating Rubric..." : "Evaluate Teach-Back"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {stage === "verify" && evaluation && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-cyan-400/30 bg-slate-950/75 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                  Teach-Back Rubric Evaluation:{" "}
                  <strong className="text-white">{evaluation.evaluation}</strong>
                </span>
                <div className="flex gap-3 font-mono text-xs text-slate-300">
                  <span>
                    Accuracy:{" "}
                    {Math.round(
                      evaluation.rubric_scores.conceptual_accuracy * 100
                    )}
                    %
                  </span>
                  <span>
                    Reasoning:{" "}
                    {Math.round(evaluation.rubric_scores.reasoning * 100)}%
                  </span>
                  <span>
                    Application:{" "}
                    {Math.round(evaluation.rubric_scores.application * 100)}%
                  </span>
                </div>
              </div>
              <p className="mt-2 text-sm text-slate-300">
                {evaluation.feedback}
              </p>
            </div>

            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-indigo-300">
                Stage 05 // New Transfer Question
              </div>
              <p className="mt-2 text-lg font-medium text-white">
                {liveTransferQ?.prompt ?? scenario.transferQuestion}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(liveTransferQ?.options ?? scenario.transferOptions).map(
                (opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setTransferAnswer(idx)}
                    className={`rounded-xl border p-4 text-left text-sm transition ${
                      transferAnswer === idx
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                        : "border-slate-800 bg-slate-950/65 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <span className="mr-2 font-mono text-xs text-slate-400">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt}
                  </button>
                )
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={transferAnswer === null || busy}
                onClick={handleVerifyTransfer}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 disabled:opacity-45"
              >
                <Sparkles className="h-4 w-4" />
                {busy ? "Scoring & Persisting..." : "Submit Transfer & Finalize"}
              </button>
            </div>
          </div>
        )}

        {stage === "outcome" && finalOutcome && (
          <div className="space-y-6 text-center sm:text-left">
            <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-6 sm:flex-row">
              <div>
                <div className="font-mono text-xs uppercase tracking-widest text-emerald-300">
                  Stage 06 // MINDTRACE Session Persisted
                </div>
                <h2 className="mt-1 text-3xl font-bold capitalize text-white">
                  Outcome: {finalOutcome}
                </h2>
                <p className="mt-2 text-sm text-slate-200">
                  {transferExplanation || scenario.transferExplanation}
                </p>
              </div>
              <CheckCircle2 className="h-12 w-12 shrink-0 text-emerald-300" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => resetSession()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400/40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Run Another Topic
              </button>

              <div className="flex gap-3">
                <Link
                  href="/mindtrace/map"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-5 py-2.5 text-xs font-semibold text-slate-950"
                >
                  <Orbit className="h-4 w-4" />
                  View Updated Star Map
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-5 py-2.5 text-xs font-medium text-cyan-200"
                >
                  <BrainCircuit className="h-4 w-4" />
                  Back to Dashboard
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MindtracePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 font-mono text-xs text-cyan-300">
          Initializing MINDTRACE engine...
        </div>
      }
    >
      <MindtraceContent />
    </Suspense>
  );
}
