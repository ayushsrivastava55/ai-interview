import { create } from "zustand";
import type { Message, InterviewType } from "@/types/interview";

interface InterviewState {
  interviewId: string | null;
  type: InterviewType | null;
  role: string;
  level: string;
  topics: string[];
  status: "idle" | "loading" | "active" | "completed";
  messages: Message[];
  isAiSpeaking: boolean;
  isProcessing: boolean;

  setInterview: (data: {
    id: string;
    type: InterviewType;
    role: string;
    level: string;
    topics: string[];
    messages: Message[];
  }) => void;
  addMessage: (message: Message) => void;
  updateLastAssistantMessage: (content: string) => void;
  setStatus: (status: InterviewState["status"]) => void;
  setIsAiSpeaking: (speaking: boolean) => void;
  setIsProcessing: (processing: boolean) => void;
  reset: () => void;
}

const initialState = {
  interviewId: null,
  type: null,
  role: "",
  level: "",
  topics: [],
  status: "idle" as const,
  messages: [],
  isAiSpeaking: false,
  isProcessing: false,
};

export const useInterviewStore = create<InterviewState>((set) => ({
  ...initialState,

  setInterview: (data) =>
    set({
      interviewId: data.id,
      type: data.type,
      role: data.role,
      level: data.level,
      topics: data.topics,
      messages: data.messages,
      status: "active",
    }),

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  updateLastAssistantMessage: (content) =>
    set((state) => {
      const messages = [...state.messages];
      const lastIdx = messages.length - 1;
      if (lastIdx >= 0 && messages[lastIdx].role === "assistant") {
        messages[lastIdx] = { ...messages[lastIdx], content };
      }
      return { messages };
    }),

  setStatus: (status) => set({ status }),
  setIsAiSpeaking: (isAiSpeaking) => set({ isAiSpeaking }),
  setIsProcessing: (isProcessing) => set({ isProcessing }),
  reset: () => set(initialState),
}));
