import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TutorPage from "@/app/(student)/tutor/page";
import { apiClient, ApiClientError, setStoredToken } from "@/lib/api/client";

const mockSetTutorMessages = vi.fn();
const mockAddTutorMessage = vi.fn();

vi.mock("@/context/AppStateContext", () => ({
  useAppState: () => ({
    profile: {
      name: "Rasika Babe",
      email: "rasika@college.edu",
      educationLevel: "B.Tech",
      preferredLanguage: "en",
      isAuthenticated: true,
    },
    setLanguage: vi.fn(),
    subjects: [
      { id: "subj-python", name: "Python Programming", slug: "python", description: "", accent: "cyan", topics: [] },
      { id: "subj-dbms", name: "Database Management Systems", slug: "dbms", description: "", accent: "indigo", topics: [] },
    ],
    tutorMessages: [
      {
        id: "m-1",
        role: "assistant",
        content: "Welcome to GapGuru AI Tutor.",
        language: "en",
        timestamp: "Just now",
      },
    ],
    setTutorMessages: mockSetTutorMessages,
    addTutorMessage: mockAddTutorMessage,
    backendOnline: true,
  }),
}));

describe("TutorPage and apiClient", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    setStoredToken("test-jwt-token");
    mockSetTutorMessages.mockClear();
    mockAddTutorMessage.mockClear();
  });

  it("preserves user message and shows recoverable error when AI endpoint fails", async () => {
    vi.spyOn(apiClient, "listTutorSessions").mockResolvedValue({ sessions: [] });
    vi.spyOn(apiClient, "createTutorSession").mockResolvedValue({ session_id: "sess-1" });
    vi.spyOn(apiClient, "sendTutorMessage").mockRejectedValue(
      new ApiClientError("AI_QUOTA_EXHAUSTED", "Quota exhausted", 429)
    );

    render(<TutorPage />);

    const input = screen.getByPlaceholderText(/Ask Python Programming question in English/i);
    fireEvent.change(input, { target: { value: "Explain mutable defaults" } });
    fireEvent.click(screen.getByRole("button", { name: /send/i }));

    await waitFor(() => {
      expect(screen.getByText(/Quota exhausted.*Your message was preserved/i)).toBeInTheDocument();
    });
    expect((input as HTMLInputElement).value).toBe("Explain mutable defaults");
  });

  it("loads persisted tutor session history on mount when online", async () => {
    vi.spyOn(apiClient, "listTutorSessions").mockResolvedValue({
      sessions: [
        {
          id: "sess-saved",
          subject_id: "subj-python",
          language: "en",
          messages: [
            { id: "u1", role: "user", content: "Saved question", language: "en", timestamp: "10:00" },
            { id: "a1", role: "assistant", content: "Saved answer", language: "en", timestamp: "10:00" },
          ],
        },
      ],
    });

    render(<TutorPage />);

    await waitFor(() => {
      expect(mockSetTutorMessages).toHaveBeenCalledWith([
        { id: "u1", role: "user", content: "Saved question", language: "en", timestamp: "10:00" },
        { id: "a1", role: "assistant", content: "Saved answer", language: "en", timestamp: "10:00" },
      ]);
    });
  });
});
