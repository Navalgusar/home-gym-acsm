import { useCallback, useEffect, useState } from 'react';
import { ALL_EXERCISES, TEMPOS } from '@/models/exercises';
import { Exercise, TempoKey } from '@/models/types';

interface UseTempoPacerProps {
  activeExerciseId: string;
  unlockAudio: () => AudioContext | null;
  playTone: (freq: number, dur?: number, gain?: number, type?: OscillatorType, delay?: number) => void;
  playChime: () => void;
  onCompleteSet: (ex: Exercise) => void;
}

export function useTempoPacer({
  activeExerciseId,
  unlockAudio,
  playTone,
  playChime,
  onCompleteSet,
}: UseTempoPacerProps) {
  const [tempoKey, setTempoKey] = useState<TempoKey>('3-1-1');
  const [isRunning, setIsRunning] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [stepIdx, setStepIdx] = useState(-1);
  const [reps, setReps] = useState(0);
  const [pacerExId, setPacerExId] = useState(activeExerciseId);

  useEffect(() => {
    if (!isRunning) setPacerExId(activeExerciseId);
  }, [activeExerciseId, isRunning]);

  const phases = TEMPOS[tempoKey];

  const triggerStep = useCallback(
    (idx: number) => {
      if (idx === 0) setReps((r) => r + 1);
      const p = phases[idx];
      playTone(p.f, 0.12, p.s === 'UP' ? 0.25 : 0.16, p.s === 'UP' ? 'sine' : 'triangle', 0);
      setStepIdx(idx);
    },
    [phases, playTone]
  );

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        const next = (prev + 1) % phases.length;
        if (next === 0) setReps((r) => r + 1);
        const p = phases[next];
        playTone(p.f, 0.12, p.s === 'UP' ? 0.25 : 0.16, p.s === 'UP' ? 'sine' : 'triangle', 0);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, phases, playTone]);

  const start = useCallback(() => {
    unlockAudio();
    setIsRunning(true);
    triggerStep(stepIdx >= 0 ? (stepIdx + 1) % phases.length : 0);
  }, [unlockAudio, triggerStep, stepIdx, phases.length]);

  const stop = useCallback((resetCounters = false) => {
    setIsRunning(false);
    setStepIdx(-1);
    if (resetCounters) setReps(0);
  }, []);

  const toggle = useCallback(() => {
    if (isRunning) stop(false);
    else start();
  }, [isRunning, stop, start]);

  const selectTempo = useCallback(
    (key: TempoKey) => {
      const wasRunning = isRunning;
      stop(true);
      setTempoKey(key);
      if (wasRunning) {
        unlockAudio();
        setIsRunning(true);
        const p = TEMPOS[key][0];
        setReps(1);
        setStepIdx(0);
        playTone(p.f, 0.12, 0.16, 'triangle', 0);
      }
    },
    [isRunning, stop, unlockAudio, playTone]
  );

  const openModal = useCallback((exId?: string) => {
    if (exId) setPacerExId(exId);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => setIsOpen(false), []);

  const exercise = ALL_EXERCISES.find((e) => e.id === pacerExId) || ALL_EXERCISES[0];

  const finishSetAndRest = useCallback(() => {
    stop(true);
    setIsOpen(false);
    playChime();
    onCompleteSet(exercise);
  }, [stop, playChime, onCompleteSet, exercise]);

  return {
    tempoKey,
    phases,
    activePhase: stepIdx >= 0 ? phases[stepIdx] : null,
    stepIdx,
    reps,
    isRunning,
    isOpen,
    exercise,
    toggle,
    reset: () => stop(true),
    selectTempo,
    openModal,
    closeModal,
    finishSetAndRest,
  };
}