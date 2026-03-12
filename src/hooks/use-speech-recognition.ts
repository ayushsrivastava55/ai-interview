"use client";

import { useRef, useCallback } from "react";
import { useAudioStore } from "@/stores/audio-store";

export function useSpeechRecognition() {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const silenceCheckRef = useRef<number>(0);
  const onTranscriptRef = useRef<((text: string) => void) | null>(null);
  const isMonitoringRef = useRef(false);
  const micInitializedRef = useRef(false);
  const { setIsRecording, setAudioLevel } = useAudioStore();

  const SILENCE_THRESHOLD = 15;
  const SILENCE_DURATION = 800; // reduced from 1000ms for faster turn detection

  const createRecorder = useCallback(() => {
    if (!streamRef.current) return;
    const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : "audio/webm";
    const recorder = new MediaRecorder(streamRef.current, { mimeType });
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    mediaRecorderRef.current = recorder;
  }, []);

  const stopAndTranscribe = useCallback(async () => {
    const mediaRecorder = mediaRecorderRef.current;
    if (!mediaRecorder || mediaRecorder.state === "inactive") return;

    return new Promise<void>((resolve) => {
      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        chunksRef.current = [];

        if (audioBlob.size < 1000) {
          resolve();
          return;
        }

        try {
          const formData = new FormData();
          formData.append("audio", audioBlob);

          const response = await fetch("/api/stt", {
            method: "POST",
            body: formData,
          });

          if (response.ok) {
            const data = await response.json();
            if (data.transcript?.trim()) {
              onTranscriptRef.current?.(data.transcript.trim());
            }
          }
        } catch (error) {
          console.error("STT error:", error);
        }
        resolve();
      };

      mediaRecorder.stop();
    });
  }, []);

  const monitorAudioLevel = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser || !isMonitoringRef.current) return;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(dataArray);
    const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
    const normalizedLevel = average / 255;
    setAudioLevel(normalizedLevel);

    const isRecording = mediaRecorderRef.current?.state === "recording";

    if (average > SILENCE_THRESHOLD) {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }

      if (!isRecording && mediaRecorderRef.current && streamRef.current) {
        chunksRef.current = [];
        try {
          mediaRecorderRef.current.start(100);
          setIsRecording(true);
        } catch {
          // already recording
        }
      }
    } else if (isRecording && !silenceTimerRef.current) {
      silenceTimerRef.current = setTimeout(async () => {
        silenceTimerRef.current = null;
        setIsRecording(false);
        await stopAndTranscribe();

        // Recreate recorder for next utterance
        if (isMonitoringRef.current && streamRef.current) {
          createRecorder();
        }
      }, SILENCE_DURATION);
    }

    if (isMonitoringRef.current) {
      silenceCheckRef.current = requestAnimationFrame(monitorAudioLevel);
    }
  }, [setAudioLevel, setIsRecording, stopAndTranscribe, createRecorder]);

  // Initialize mic once — keeps stream alive across turns
  const initMic = useCallback(async () => {
    if (micInitializedRef.current) return;

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    streamRef.current = stream;

    const audioContext = new AudioContext();
    audioContextRef.current = audioContext;
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.8;
    source.connect(analyser);
    analyserRef.current = analyser;

    createRecorder();
    micInitializedRef.current = true;
  }, [createRecorder]);

  // Start monitoring — lightweight, reuses existing stream
  const startListening = useCallback(
    async (onTranscript: (text: string) => void) => {
      if (isMonitoringRef.current) return;

      // Init mic if not done yet
      if (!micInitializedRef.current) {
        await initMic();
      }

      // Resume AudioContext if suspended (browser policy)
      if (audioContextRef.current?.state === "suspended") {
        await audioContextRef.current.resume();
      }

      onTranscriptRef.current = onTranscript;
      isMonitoringRef.current = true;

      // Make sure we have a fresh recorder ready
      if (!mediaRecorderRef.current || mediaRecorderRef.current.state !== "inactive") {
        createRecorder();
      }

      monitorAudioLevel();
    },
    [initMic, createRecorder, monitorAudioLevel]
  );

  // Pause monitoring — keeps stream alive, just stops listening
  const stopListening = useCallback(() => {
    isMonitoringRef.current = false;
    onTranscriptRef.current = null;

    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }

    if (silenceCheckRef.current) {
      cancelAnimationFrame(silenceCheckRef.current);
    }

    const mediaRecorder = mediaRecorderRef.current;
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }

    chunksRef.current = [];
    setIsRecording(false);
    setAudioLevel(0);
  }, [setIsRecording, setAudioLevel]);

  // Full cleanup — only call on call end
  const cleanup = useCallback(() => {
    stopListening();

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close();
    }
    audioContextRef.current = null;
    analyserRef.current = null;
    mediaRecorderRef.current = null;
    micInitializedRef.current = false;
  }, [stopListening]);

  return { startListening, stopListening, cleanup };
}
