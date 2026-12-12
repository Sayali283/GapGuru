import {
  DiagnosisOutput,
  MindtraceOutcome,
  MisconceptionRecord,
  Subject,
  SupportedLanguage,
  TeachbackEvaluation,
} from "@/types/gapguru";

const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "") +
  "/api/v1";

const TOKEN_KEY = "gapguru_access_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiClientError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let code = "API_ERROR";
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail?.code) {
        code = body.detail.code;
        message = body.detail.message || message;
      } else if (typeof body?.detail === "string") {
        message = body.detail;
      } else if (body?.error?.message) {
        code = body.error.code || code;
        message = body.error.message;
      }
    } catch {
      // ignore json parse error
    }
    throw new ApiClientError(code, message, res.status);
  }

  return res.json() as Promise<T>;
}

export const apiClient = {
  health: () => request<{ status: string }>("/health"),

  login: (email: string, password: string) =>
    request<{
      access_token: string;
      user: {
        id: string;
        name: string;
        email: string;
        education_level: string;
        preferred_language: SupportedLanguage;
      };
    }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: {
    name: string;
    email: string;
    password: string;
    education_level: string;
    preferred_language: SupportedLanguage;
  }) =>
    request<{
      access_token: string;
      user: {
        id: string;
        name: string;
        email: string;
        education_level: string;
        preferred_language: SupportedLanguage;
      };
    }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getMe: () =>
    request<{
      id: string;
      name: string;
      email: string;
      education_level: string;
      preferred_language: SupportedLanguage;
      last_assessment_score: number | null;
    }>("/users/me"),

  updateMe: (payload: {
    name?: string;
    education_level?: string;
    preferred_language?: SupportedLanguage;
  }) =>
    request<{
      id: string;
      name: string;
      email: string;
      education_level: string;
      preferred_language: SupportedLanguage;
    }>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  getSubjects: () => request<{ subjects: Subject[] }>("/subjects"),

  generateAssessment: (subject_id: string) =>
    request<{
      assessment_id: string;
      title: string;
      questions: {
        id: string;
        topicId: string;
        topicName: string;
        prompt: string;
        options: string[];
      }[];
    }>("/assessments/generate", {
      method: "POST",
      body: JSON.stringify({ subject_id }),
    }),

  submitAssessment: (assessment_id: string, answers: Record<string, number>) =>
    request<{
      score: number;
      results: {
        question_id: string;
        topic_id: string;
        is_correct: boolean;
        correct_index: number;
        explanation: string;
      }[];
    }>(`/assessments/${assessment_id}/submit`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),

  createTutorSession: (
    subject_id: string,
    language: SupportedLanguage,
    topic_id?: string
  ) =>
    request<{ session_id: string }>("/tutor/sessions", {
      method: "POST",
      body: JSON.stringify({ subject_id, language, topic_id }),
    }),

  listTutorSessions: () =>
    request<{
      sessions: {
        id: string;
        subject_id: string;
        language: SupportedLanguage;
        messages: {
          id: string;
          role: "user" | "assistant";
          content: string;
          language: SupportedLanguage;
          timestamp: string;
        }[];
      }[];
    }>("/tutor/sessions"),

  sendTutorMessage: (
    session_id: string,
    message: string,
    language: SupportedLanguage
  ) =>
    request<{
      reply: {
        id: string;
        role: "assistant";
        content: string;
        language: SupportedLanguage;
        timestamp: string;
      };
    }>(`/tutor/sessions/${session_id}/messages`, {
      method: "POST",
      body: JSON.stringify({ message, language }),
    }),

  startMindtrace: (topic_id: string, language: SupportedLanguage) =>
    request<{
      session_id: string;
      state: string;
      initial_question: { prompt: string; options: string[] };
    }>("/mindtrace/sessions", {
      method: "POST",
      body: JSON.stringify({ topic_id, language }),
    }),

  submitMindtraceReasoning: (
    session_id: string,
    selected_option_index: number,
    reasoning: string,
    language: SupportedLanguage
  ) =>
    request<{ state: string; diagnosis: DiagnosisOutput }>(
      `/mindtrace/sessions/${session_id}/reasoning`,
      {
        method: "POST",
        body: JSON.stringify({ selected_option_index, reasoning, language }),
      }
    ),

  getMindtraceChallenge: (session_id: string) =>
    request<{
      state: string;
      challenge: {
        challenge_type: "Counterexample" | "Analogy" | "Guided Question";
        title: string;
        content: string;
        prompt_hint: string;
        response_language: SupportedLanguage;
      };
    }>(`/mindtrace/sessions/${session_id}/challenge`, {
      method: "POST",
    }),

  submitMindtraceTeachback: (
    session_id: string,
    explanation: string,
    language: SupportedLanguage
  ) =>
    request<{
      state: string;
      evaluation: TeachbackEvaluation;
      transfer_question: { prompt: string; options: string[] };
    }>(`/mindtrace/sessions/${session_id}/teachback`, {
      method: "POST",
      body: JSON.stringify({ explanation, language }),
    }),

  submitMindtraceTransfer: (
    session_id: string,
    selected_option_index: number
  ) =>
    request<{
      state: string;
      transfer_correct: boolean;
      outcome: MindtraceOutcome;
      explanation: string;
    }>(`/mindtrace/sessions/${session_id}/transfer`, {
      method: "POST",
      body: JSON.stringify({ selected_option_index }),
    }),

  getMindtraceMap: () =>
    request<{ nodes: MisconceptionRecord[] }>("/mindtrace/map"),
};
