export type SupportedLanguage = "en" | "hi" | "mr";

export type MasteryBand = "not_assessed" | "Beginner" | "Developing" | "Near mastery" | "Mastered";

export type MindtraceOutcome = "corrected" | "developing" | "unresolved";

export type MisconceptionStatus = "detected" | "developing" | "corrected" | "unresolved";

export type MindtraceStage =
  | "investigate"
  | "diagnose"
  | "challenge"
  | "teachback"
  | "verify"
  | "outcome";

export interface Topic {
  id: string;
  subjectId: string;
  name: string;
  slug: string;
  description: string;
  difficulty: "Foundational" | "Intermediate" | "Advanced";
  proficiency: number | null; // null => not_assessed (FR-SKILL-02)
  targetProficiency: number;
}

export interface Subject {
  id: string;
  name: string;
  slug: string;
  description: string;
  accent: string;
  topics: Topic[];
}

export interface AssessmentQuestion {
  id: string;
  topicId: string;
  topicName: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DiagnosisOutput {
  diagnosis_status: "likely_misconception" | "needs_clarification" | "no_clear_misconception";
  misconception_code: string;
  misconception_title: string;
  student_belief_summary: string;
  evidence_from_response: string[];
  conceptual_explanation: string;
  confidence: number;
  recommended_strategy: string;
  response_language: SupportedLanguage;
}

export interface TeachbackEvaluation {
  evaluation: "strong" | "partial" | "incorrect" | "insufficient";
  rubric_scores: {
    conceptual_accuracy: number;
    reasoning: number;
    application: number;
  };
  strengths: string[];
  remaining_confusion: string[];
  feedback: string;
  ready_for_transfer: boolean;
  response_language: SupportedLanguage;
}

export interface MindtraceScenario {
  topicId: string;
  subjectName: string;
  topicName: string;
  initialQuestion: string;
  initialOptions: string[];
  correctInitialIndex: number;
  defaultReasoning: string;
  diagnosisByLang: Record<SupportedLanguage, DiagnosisOutput>;
  challengeByLang: Record<
    SupportedLanguage,
    {
      type: "Counterexample" | "Analogy" | "Guided Question";
      title: string;
      content: string;
      promptHint: string;
    }
  >;
  transferQuestion: string;
  transferOptions: string[];
  correctTransferIndex: number;
  transferExplanation: string;
}

export interface MisconceptionRecord {
  id: string;
  subjectName: string;
  topicName: string;
  code: string;
  title: string;
  description: string;
  status: MisconceptionStatus;
  confidence: number;
  lastAttempt: string;
  nextAction: string;
  nodeType: "concept" | "skill" | "fact";
  mastery: number;
  x: number;
  y: number;
  relations: { targetId: string; label: "requires" | "builds on" | "extends" | "contradicts" }[];
}

export interface TutorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  language: SupportedLanguage;
  timestamp: string;
}

export interface StudentProfile {
  name: string;
  email: string;
  educationLevel: string;
  preferredLanguage: SupportedLanguage;
  isAuthenticated: boolean;
}
