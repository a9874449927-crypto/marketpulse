import { useCallback, useRef, useState } from "react";
import type { NewsArticle } from "../backend";

export interface TTSState {
  queue: NewsArticle[];
  currentIndex: number;
  isPlaying: boolean;
  isPaused: boolean;
  progress: number;
  speed: number;
  voiceType: "male" | "female";
}

export interface TTSHook {
  state: TTSState;
  play: (articles: NewsArticle[], startIndex?: number) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
  setSpeed: (speed: number) => void;
  setVoiceType: (type: "male" | "female") => void;
}

const getVoice = (type: "male" | "female"): SpeechSynthesisVoice | null => {
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  if (type === "male") {
    return (
      voices.find(
        (v) =>
          v.name.toLowerCase().includes("male") ||
          v.name.toLowerCase().includes("david") ||
          v.name.toLowerCase().includes("mark") ||
          v.name.toLowerCase().includes("daniel"),
      ) ||
      voices[0] ||
      null
    );
  }
  return (
    voices.find(
      (v) =>
        v.name.toLowerCase().includes("female") ||
        v.name.toLowerCase().includes("samantha") ||
        v.name.toLowerCase().includes("victoria") ||
        v.name.toLowerCase().includes("zira") ||
        v.name.toLowerCase().includes("karen"),
    ) ||
    voices[1] ||
    voices[0] ||
    null
  );
};

export function useTTS(): TTSHook {
  const [state, setState] = useState<TTSState>({
    queue: [],
    currentIndex: 0,
    isPlaying: false,
    isPaused: false,
    progress: 0,
    speed: 1.0,
    voiceType: "female",
  });

  const progressTimerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const estimatedDurationRef = useRef<number>(10000);
  const currentIndexRef = useRef<number>(0);
  const queueRef = useRef<NewsArticle[]>([]);
  const speedRef = useRef<number>(1.0);
  const voiceTypeRef = useRef<"male" | "female">("female");
  const stateRef = useRef(state);
  stateRef.current = state;

  const clearProgressTimer = useCallback(() => {
    if (progressTimerRef.current !== null) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  }, []);

  const speakArticle = useCallback(
    (index: number) => {
      const article = queueRef.current[index];
      if (!article) {
        clearProgressTimer();
        setState((prev) => ({
          ...prev,
          isPlaying: false,
          isPaused: false,
          progress: 0,
        }));
        return;
      }

      window.speechSynthesis.cancel();

      const text = `${article.title}. ${article.summary}`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speedRef.current;
      utterance.lang = "en-US";

      const voice = getVoice(voiceTypeRef.current);
      if (voice) utterance.voice = voice;

      const words = text.split(" ").length;
      estimatedDurationRef.current =
        ((words / 150) * 60 * 1000) / speedRef.current;
      startTimeRef.current = Date.now();

      utterance.onstart = () => {
        currentIndexRef.current = index;
        setState((prev) => ({
          ...prev,
          isPlaying: true,
          isPaused: false,
          currentIndex: index,
          progress: 0,
        }));

        clearProgressTimer();
        progressTimerRef.current = window.setInterval(() => {
          const elapsed = Date.now() - startTimeRef.current;
          const pct = Math.min(
            (elapsed / estimatedDurationRef.current) * 100,
            98,
          );
          setState((prev) => ({ ...prev, progress: pct }));
        }, 300);
      };

      utterance.onend = () => {
        clearProgressTimer();
        const nextIndex = index + 1;
        if (nextIndex < queueRef.current.length) {
          speakArticle(nextIndex);
        } else {
          setState((prev) => ({
            ...prev,
            isPlaying: false,
            isPaused: false,
            progress: 0,
          }));
        }
      };

      utterance.onerror = () => {
        clearProgressTimer();
        setState((prev) => ({ ...prev, isPlaying: false, isPaused: false }));
      };

      window.speechSynthesis.speak(utterance);
    },
    [clearProgressTimer],
  );

  const play = useCallback(
    (articles: NewsArticle[], startIndex = 0) => {
      queueRef.current = articles;
      setState((prev) => ({
        ...prev,
        queue: articles,
        currentIndex: startIndex,
      }));
      speakArticle(startIndex);
    },
    [speakArticle],
  );

  const pause = useCallback(() => {
    window.speechSynthesis.pause();
    clearProgressTimer();
    setState((prev) => ({ ...prev, isPlaying: false, isPaused: true }));
  }, [clearProgressTimer]);

  const resume = useCallback(() => {
    window.speechSynthesis.resume();
    startTimeRef.current =
      Date.now() -
      (stateRef.current.progress / 100) * estimatedDurationRef.current;
    setState((prev) => ({ ...prev, isPlaying: true, isPaused: false }));
    clearProgressTimer();
    progressTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min((elapsed / estimatedDurationRef.current) * 100, 98);
      setState((prev) => ({ ...prev, progress: pct }));
    }, 300);
  }, [clearProgressTimer]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    clearProgressTimer();
    queueRef.current = [];
    currentIndexRef.current = 0;
    setState({
      queue: [],
      currentIndex: 0,
      isPlaying: false,
      isPaused: false,
      progress: 0,
      speed: speedRef.current,
      voiceType: voiceTypeRef.current,
    });
  }, [clearProgressTimer]);

  const next = useCallback(() => {
    const nextIndex = currentIndexRef.current + 1;
    if (nextIndex < queueRef.current.length) {
      speakArticle(nextIndex);
    }
  }, [speakArticle]);

  const prev = useCallback(() => {
    const prevIndex = currentIndexRef.current - 1;
    if (prevIndex >= 0) {
      speakArticle(prevIndex);
    }
  }, [speakArticle]);

  const setSpeed = useCallback(
    (speed: number) => {
      speedRef.current = speed;
      setState((prev) => ({ ...prev, speed }));
      if (stateRef.current.isPlaying && queueRef.current.length > 0) {
        speakArticle(currentIndexRef.current);
      }
    },
    [speakArticle],
  );

  const setVoiceType = useCallback((type: "male" | "female") => {
    voiceTypeRef.current = type;
    setState((prev) => ({ ...prev, voiceType: type }));
  }, []);

  return {
    state,
    play,
    pause,
    resume,
    stop,
    next,
    prev,
    setSpeed,
    setVoiceType,
  };
}
