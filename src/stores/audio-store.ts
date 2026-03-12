import { create } from "zustand";

interface AudioState {
  isRecording: boolean;
  isMicEnabled: boolean;
  audioLevel: number;
  isPlaying: boolean;

  setIsRecording: (recording: boolean) => void;
  setIsMicEnabled: (enabled: boolean) => void;
  setAudioLevel: (level: number) => void;
  setIsPlaying: (playing: boolean) => void;
  reset: () => void;
}

export const useAudioStore = create<AudioState>((set) => ({
  isRecording: false,
  isMicEnabled: true,
  audioLevel: 0,
  isPlaying: false,

  setIsRecording: (isRecording) => set({ isRecording }),
  setIsMicEnabled: (isMicEnabled) => set({ isMicEnabled }),
  setAudioLevel: (audioLevel) => set({ audioLevel }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  reset: () =>
    set({
      isRecording: false,
      isMicEnabled: true,
      audioLevel: 0,
      isPlaying: false,
    }),
}));
