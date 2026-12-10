import { useCallback, useEffect, useState } from 'react';
import { MAIN_EXERCISES } from '@/models/exercises';
import { Exercise } from '@/models/types';

interface UseRestTimerProps {
  isExDone: (ex?: Exercise) => boolean;
  unlockAudio: () => AudioContext | null;
  playTone: (freq: number, dur?: number, gain?: number, type?: OscillatorType, delay?: number) => void;
  playChime: () => void;
  speak: (text: string) => void;
}

export function useRestTimer({
  isExDone,
  unlockAudio,
  playTone,
  playChime,
  speak,
}: UseRestTimerProps) {
  const [duration, setDuration] = useState(90);
  const [secondsLeft, setSecondsLeft] = useState(90);
  const [isRunning, setIsRunning] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [contextExId, setContextExId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        const next = prev - 1;
        if (next === 10) speak('10 seconds left.');
        if (next === 3 || next === 2 || next === 1) {
          playTone(523.25, 0.1, 0.22, 'triangle', 0);
        }
        if (next <= 0) {
          setIsRunning(false);
          playChime();
          speak('Rest complete. Start your next set.');
          window.setTimeout(() => {
            setSecondsLeft(duration);
            setIsOpen(false);
          }, 900);
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, duration, playTone, playChime, speak]);

  const start = useCallback(() => {
    unlockAudio();
    setSecondsLeft((prev) => (prev <= 0 ? duration : prev));
    setIsRunning(true);
  }, [duration, unlockAudio]);

  const pause = useCallback(() => setIsRunning(false), []);

  const toggle = useCallback(() => {
    if (isRunning) pause();
    else start();
  }, [isRunning, pause, start]);

  const reset = useCallback(() => {
    setIsRunning(false);
    setSecondsLeft(duration);
  }, [duration]);

  const selectPreset = useCallback((sec: number) => {
    setIsRunning(false);
    setDuration(sec);
    setSecondsLeft(sec);
  }, []);

  const adjustTime = useCallback((delta: number) => {
    setSecondsLeft((prev) => {
      const next = Math.max(5, prev + delta);
      setDuration((d) => (next > d ? next : d));
      return next;
    });
  }, []);

  const startBackground = useCallback(
    (exId?: string) => {
      if (exId) setContextExId(exId);
      setSecondsLeft(duration);
      unlockAudio();
      setIsRunning(true);
    },
    [duration, unlockAudio]
  );

  const openAndStart = useCallback(
    (exId?: string) => {
      if (exId) setContextExId(exId);
      setSecondsLeft(duration);
      setIsOpen(true);
      unlockAudio();
      setIsRunning(true);
    },
    [duration, unlockAudio]
  );

  const openModal = useCallback((exId?: string) => {
    if (exId) setContextExId(exId);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => setIsOpen(false), []);

  let upNextEx = MAIN_EXERCISES[0];
  if (contextExId) {
    const i = MAIN_EXERCISES.findIndex((e) => e.id === contextExId);
    if (i !== -1) {
      upNextEx = isExDone(MAIN_EXERCISES[i]) ? MAIN_EXERCISES[i + 1] || MAIN_EXERCISES[0] : MAIN_EXERCISES[i];
    }
  } else {
    upNextEx = MAIN_EXERCISES.find((e) => !isExDone(e)) || MAIN_EXERCISES[0];
  }

  return {
    duration,
    secondsLeft,
    isRunning,
    isOpen,
    upNextEx,
    toggle,
    reset,
    selectPreset,
    adjustTime,
    startBackground,
    openAndStart,
    openModal,
    closeModal,
  };
}