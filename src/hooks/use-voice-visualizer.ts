"use client";

import { useRef, useCallback, useEffect } from "react";
import { useAudioStore } from "@/stores/audio-store";

export function useVoiceVisualizer() {
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number>(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const { setAudioLevel, isRecording } = useAudioStore();

  const startVisualizer = useCallback(
    async (stream: MediaStream) => {
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateLevel = () => {
        analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        setAudioLevel(average / 255);
        animationFrameRef.current = requestAnimationFrame(updateLevel);
      };

      updateLevel();
    },
    [setAudioLevel]
  );

  const stopVisualizer = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    audioContextRef.current?.close();
    setAudioLevel(0);
  }, [setAudioLevel]);

  useEffect(() => {
    if (!isRecording) {
      stopVisualizer();
    }
  }, [isRecording, stopVisualizer]);

  return { startVisualizer, stopVisualizer };
}
