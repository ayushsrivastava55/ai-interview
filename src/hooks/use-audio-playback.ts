"use client";

import { useRef, useCallback } from "react";
import { useAudioStore } from "@/stores/audio-store";
import { useInterviewStore } from "@/stores/interview-store";

export function useAudioPlayback() {
  const audioQueueRef = useRef<string[]>([]);
  const pendingFetchesRef = useRef<number>(0);
  const isPlayingRef = useRef(false);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const { setIsPlaying } = useAudioStore();
  const { setIsAiSpeaking } = useInterviewStore();

  const checkDone = useCallback(() => {
    if (
      audioQueueRef.current.length === 0 &&
      pendingFetchesRef.current === 0 &&
      isPlayingRef.current
    ) {
      isPlayingRef.current = false;
      setIsPlaying(false);
      setIsAiSpeaking(false);
    }
  }, [setIsPlaying, setIsAiSpeaking]);

  const playNext = useCallback(() => {
    if (audioQueueRef.current.length === 0) {
      checkDone();
      return;
    }

    isPlayingRef.current = true;
    setIsPlaying(true);
    setIsAiSpeaking(true);

    const base64Audio = audioQueueRef.current.shift()!;
    const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
    audioElementRef.current = audio;

    audio.onended = () => {
      audioElementRef.current = null;
      playNext();
    };

    audio.onerror = () => {
      audioElementRef.current = null;
      playNext();
    };

    audio.play().catch(() => {
      audioElementRef.current = null;
      playNext();
    });
  }, [setIsPlaying, setIsAiSpeaking, checkDone]);

  // Fire-and-forget: fetch TTS in background, enqueue audio when ready
  const enqueueSentence = useCallback(
    (text: string) => {
      pendingFetchesRef.current++;

      // Mark as speaking immediately on first sentence
      if (!isPlayingRef.current) {
        setIsAiSpeaking(true);
      }

      fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      })
        .then((res) => {
          if (!res.ok) throw new Error("TTS failed");
          return res.json();
        })
        .then((data) => {
          pendingFetchesRef.current--;
          if (data.audio) {
            audioQueueRef.current.push(data.audio);
            // Start playback if not already playing
            if (!isPlayingRef.current || !audioElementRef.current) {
              playNext();
            }
          } else {
            checkDone();
          }
        })
        .catch(() => {
          pendingFetchesRef.current--;
          checkDone();
        });
    },
    [playNext, checkDone, setIsAiSpeaking]
  );

  const clearQueue = useCallback(() => {
    audioQueueRef.current = [];
    pendingFetchesRef.current = 0;
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current = null;
    }
    isPlayingRef.current = false;
    setIsPlaying(false);
    setIsAiSpeaking(false);
  }, [setIsPlaying, setIsAiSpeaking]);

  return { enqueueSentence, clearQueue };
}
