"use client";

import { useEffect, useState } from "react";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { useAppState } from "@/context/AppStateContext";
import { generateTutorReply, LANGUAGE_LABELS } from "@/data/mockCurriculum";
import { apiClient, getStoredToken } from "@/lib/api/client";

const QUICK_PROMPTS = [
  "Why does `WHERE col = NULL` return 0 rows in SQL?",
  "Why does a mutable default list `lst=[]` share state in Python?",
  "How is correlation different from causation?",
];

export default function TutorPage() {
  const {
    profile,
    subjects,
    tutorMessages,
    setTutorMessages,
    addTutorMessage,
    backendOnline,
  } = useAppState();
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0].id);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (!backendOnline || !getStoredToken()) return;
    let cancelled = false;
    apiClient
      .listTutorSessions()
      .then((res) => {
        if (cancelled) return;
        const match = res.sessions.find(
          (s) => s.subject_id === selectedSubjectId && s.messages.length > 0
        );
        if (match) {
          setSessionId(match.id);
          setTutorMessages(match.messages);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [backendOnline, selectedSubjectId, setTutorMessages]);

  const selectedSubject =
    subjects.find((s) => s.id === selectedSubjectId)?.name ?? subjects[0].name;

  const handleSend = async (text?: string) => {
    const query = (text ?? input).trim();
    if (!query || sending) return;
    setAiError(null);

    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user" as const,
      content: query,
      language: profile.preferredLanguage,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    addTutorMessage(userMsg);
    if (!text) setInput("");
    setSending(true);

    try {
      if (backendOnline && getStoredToken()) {
        let sid = sessionId;
        if (!sid) {
          const created = await apiClient.createTutorSession(
            selectedSubjectId,
            profile.preferredLanguage
          );
          sid = created.session_id;
          setSessionId(sid);
        }
        const res = await apiClient.sendTutorMessage(
          sid,
          query,
          profile.preferredLanguage
        );
        addTutorMessage(res.reply);
      } else {
        const reply = generateTutorReply(
          query,
          selectedSubject,
          profile.preferredLanguage
        );
        addTutorMessage({
          id: `a-${Date.now()}`,
          role: "assistant",
          content: reply,
          language: profile.preferredLanguage,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        });
      }
    } catch (err) {
      setAiError(
        err instanceof Error
          ? `${err.message} Your message was preserved.`
          : "AI_PROVIDER_UNAVAILABLE: Could not reach tutor. Your message was preserved."
      );
      if (!text) setInput(query);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-cyan-300">
            <span>AI Tutor</span>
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
          <h1 className="mt-1 text-3xl font-bold text-white">AI Tutor</h1>
          <p className="mt-1 text-sm text-slate-400">
            Responding in{" "}
            <strong className="text-cyan-300">
              {LANGUAGE_LABELS[profile.preferredLanguage].name}
            </strong>{" "}
            (switch language in the top bar anytime).
          </p>
        </div>

        <select
          value={selectedSubjectId}
          onChange={(e) => {
            setSelectedSubjectId(e.target.value);
            setSessionId(null);
          }}
          className="rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2 text-xs font-medium text-slate-200 outline-none focus:border-cyan-400"
          aria-label="Tutor Subject Context"
        >
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="glass-panel flex h-[520px] flex-col rounded-xl p-4 sm:p-5">
        <div className="flex-1 space-y-4 overflow-y-auto pr-2">
          {tutorMessages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${
                m.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {m.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/15">
                  <Bot className="h-4 w-4 text-cyan-300" />
                </div>
              )}

              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "border border-indigo-400/35 bg-indigo-500/20 text-white"
                    : "border border-slate-800 bg-slate-950/80 text-slate-200"
                }`}
              >
                <div className="whitespace-pre-line">{m.content}</div>
                <div className="mt-1.5 font-mono text-[10px] text-slate-500">
                  {m.language.toUpperCase()} · {m.timestamp}
                </div>
              </div>

              {m.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-indigo-400/35 bg-indigo-500/15">
                  <User className="h-4 w-4 text-indigo-300" />
                </div>
              )}
            </div>
          ))}
          {sending && (
            <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
              <Sparkles className="h-3.5 w-3.5 animate-spin" />
              Synthesizing explanation in{" "}
              {LANGUAGE_LABELS[profile.preferredLanguage].name}...
            </div>
          )}
          {aiError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
              {aiError}
            </div>
          )}
        </div>

        <div className="my-3 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((qp) => (
            <button
              key={qp}
              type="button"
              onClick={() => handleSend(qp)}
              className="rounded-full border border-slate-800 bg-slate-950/70 px-3 py-1 text-[11px] text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-200"
            >
              {qp}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2 border-t border-slate-800/80 pt-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask ${selectedSubject} question in ${LANGUAGE_LABELS[profile.preferredLanguage].name}...`}
            className="flex-1 rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-5 py-2.5 text-xs font-semibold text-slate-950 disabled:opacity-45"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
