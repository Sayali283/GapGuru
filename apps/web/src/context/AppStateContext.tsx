"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  INITIAL_STAR_MAP_NODES,
  INITIAL_SUBJECTS,
} from "@/data/mockCurriculum";
import { apiClient, getStoredToken, setStoredToken } from "@/lib/api/client";
import {
  MindtraceOutcome,
  MisconceptionRecord,
  MisconceptionStatus,
  StudentProfile,
  Subject,
  SupportedLanguage,
  TutorMessage,
} from "@/types/gapguru";

interface AppStateContextValue {
  profile: StudentProfile;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile>>;
  setLanguage: (lang: SupportedLanguage) => void;
  subjects: Subject[];
  updateTopicProficiency: (topicId: string, newScore: number) => void;
  starMapNodes: MisconceptionRecord[];
  recordMindtraceOutcome: (
    topicId: string,
    topicName: string,
    subjectName: string,
    outcome: MindtraceOutcome,
    code: string,
    title: string
  ) => void;
  tutorMessages: TutorMessage[];
  addTutorMessage: (msg: TutorMessage) => void;
  lastAssessmentScore: number | null;
  setLastAssessmentScore: (score: number) => void;
  backendOnline: boolean;
  refreshFromBackend: () => Promise<void>;
  signOut: () => void;
  resetDemoState: () => void;
}

const DEFAULT_PROFILE: StudentProfile = {
  name: "Aarav Kulkarni",
  email: "aarav.k@college.edu",
  educationLevel: "B.Tech Computer Science (Sem 4)",
  preferredLanguage: "en",
  isAuthenticated: true,
};

const INITIAL_TUTOR_MESSAGES: TutorMessage[] = [
  {
    id: "m-init-1",
    role: "assistant",
    language: "en",
    timestamp: "Just now",
    content:
      "Welcome to GapGuru AI Tutor powered by **Gemini 2.5 Flash**. Select a subject and language (English, हिंदी, or मराठी) above to begin.",
  },
];

const STORAGE_KEY = "gapguru_prototype_state_v1";

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);
  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [starMapNodes, setStarMapNodes] = useState<MisconceptionRecord[]>(INITIAL_STAR_MAP_NODES);
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>(INITIAL_TUTOR_MESSAGES);
  const [lastAssessmentScore, setLastAssessmentScore] = useState<number | null>(68);
  const [backendOnline, setBackendOnline] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const refreshFromBackend = useCallback(async () => {
    try {
      await apiClient.health();
      setBackendOnline(true);

      // Auto-authenticate demo user if no token yet so first-time visitors get live backend immediately
      let token = getStoredToken();
      if (!token) {
        try {
          const auth = await apiClient.login("aarav.k@college.edu", "demo1234");
          setStoredToken(auth.access_token);
          token = auth.access_token;
        } catch {
          // ignore if demo user not present
        }
      }

      if (token) {
        const [me, subjRes, mapRes] = await Promise.all([
          apiClient.getMe(),
          apiClient.getSubjects(),
          apiClient.getMindtraceMap(),
        ]);
        if (subjRes.subjects?.length) setSubjects(subjRes.subjects);
        setStarMapNodes(mapRes.nodes ?? []);
        setLastAssessmentScore(me.last_assessment_score ?? null);
        // Reset chat history when switching to a different account
        setProfile((prev) => {
          if (prev.email && prev.email !== me.email) {
            setTutorMessages(INITIAL_TUTOR_MESSAGES);
          }
          return {
            name: me.name,
            email: me.email,
            educationLevel: me.education_level,
            preferredLanguage: me.preferred_language,
            isAuthenticated: true,
          };
        });
      }
    } catch {
      setBackendOnline(false);
    }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.profile) setProfile(parsed.profile);
        if (parsed.subjects) setSubjects(parsed.subjects);
        if (parsed.starMapNodes) setStarMapNodes(parsed.starMapNodes);
        if (parsed.tutorMessages) setTutorMessages(parsed.tutorMessages);
        if (typeof parsed.lastAssessmentScore === "number") {
          setLastAssessmentScore(parsed.lastAssessmentScore);
        }
      }
    } catch {
      // Ignore malformed local storage
    } finally {
      setHydrated(true);
    }
    refreshFromBackend();
  }, [refreshFromBackend]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile,
          subjects,
          starMapNodes,
          tutorMessages,
          lastAssessmentScore,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [profile, subjects, starMapNodes, tutorMessages, lastAssessmentScore, hydrated]);

  const setLanguage = (lang: SupportedLanguage) => {
    setProfile((prev) => ({ ...prev, preferredLanguage: lang }));
    if (backendOnline && getStoredToken()) {
      apiClient.updateMe({ preferred_language: lang }).catch(() => {});
    }
  };

  const updateTopicProficiency = (topicId: string, newScore: number) => {
    setSubjects((prev) =>
      prev.map((subj) => ({
        ...subj,
        topics: subj.topics.map((t) =>
          t.id === topicId ? { ...t, proficiency: Math.min(100, Math.max(0, newScore)) } : t
        ),
      }))
    );
  };

  const recordMindtraceOutcome = (
    topicId: string,
    topicName: string,
    subjectName: string,
    outcome: MindtraceOutcome,
    code: string,
    title: string
  ) => {
    const statusMap: Record<MindtraceOutcome, MisconceptionStatus> = {
      corrected: "corrected",
      developing: "developing",
      unresolved: "unresolved",
    };

    const masteryBoost = outcome === "corrected" ? 85 : outcome === "developing" ? 62 : 35;

    updateTopicProficiency(topicId, masteryBoost);

    setStarMapNodes((prev) => {
      const existing = prev.find((n) => n.topicName === topicName || n.code === code);
      if (existing) {
        return prev.map((n) =>
          n.id === existing.id
            ? {
                ...n,
                status: statusMap[outcome],
                mastery: masteryBoost,
                lastAttempt: "Just now",
                nextAction:
                  outcome === "corrected"
                    ? "Verified — review in 7 days"
                    : outcome === "developing"
                      ? "Practice transfer problem"
                      : "Revisit challenge in AI Tutor",
              }
            : n
        );
      }
      return [
        ...prev,
        {
          id: `node-${Date.now()}`,
          subjectName,
          topicName,
          code,
          title,
          description: `Session outcome: ${outcome}`,
          status: statusMap[outcome],
          confidence: 0.88,
          lastAttempt: "Just now",
          nextAction: outcome === "corrected" ? "Verified" : "Review in AI Tutor",
          nodeType: "concept",
          mastery: masteryBoost,
          x: 62,
          y: 28,
          relations: [],
        },
      ];
    });
  };

  const addTutorMessage = (msg: TutorMessage) => {
    setTutorMessages((prev) => [...prev, msg]);
  };

  const signOut = () => {
    setStoredToken(null);
    localStorage.removeItem(STORAGE_KEY);
    setStarMapNodes([]);
    setTutorMessages(INITIAL_TUTOR_MESSAGES);
    setLastAssessmentScore(null);
    setProfile({
      name: "",
      email: "",
      educationLevel: "",
      preferredLanguage: "en",
      isAuthenticated: false,
    });
  };

  const resetDemoState = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(DEFAULT_PROFILE);
    setSubjects(INITIAL_SUBJECTS);
    setStarMapNodes(INITIAL_STAR_MAP_NODES);
    setTutorMessages(INITIAL_TUTOR_MESSAGES);
    setLastAssessmentScore(68);
  };

  return (
    <AppStateContext.Provider
      value={{
        profile,
        setProfile,
        setLanguage,
        subjects,
        updateTopicProficiency,
        starMapNodes,
        recordMindtraceOutcome,
        tutorMessages,
        addTutorMessage,
        lastAssessmentScore,
        setLastAssessmentScore,
        backendOnline,
        refreshFromBackend,
        signOut,
        resetDemoState,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}
