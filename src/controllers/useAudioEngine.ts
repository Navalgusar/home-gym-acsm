import { useCallback, useRef } from 'react';
import { SoundMode } from '@/models/types';

export function useAudioEngine(soundMode: SoundMode) {
  const audioCtxRef = useRef<AudioContext | null>(null);

  const unlockAudio = useCallback(() => {
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      if (!audioCtxRef.current) audioCtxRef.current = new AC();
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const playTone = useCallback(
    (
      freq: number,
      duration = 0.14,
      gainVal = 0.25,
      type: OscillatorType = 'sine',
      delay = 0
    ) => {
      if (soundMode === 'muted') return;
      const ctx = unlockAudio();
      if (!ctx) return;
      try {
        const t = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(gainVal, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + duration + 0.02);
      } catch {}
    },
    [soundMode, unlockAudio]
  );

  const playChime = useCallback(() => {
    playTone(523.25, 0.14, 0.25, 'sine', 0);
    playTone(659.25, 0.14, 0.25, 'triangle', 0.14);
  }, [playTone]);

  const speak = useCallback(
    (text: string) => {
      if (soundMode !== 'voice') return;
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.rate = 1.03;
          window.speechSynthesis.speak(u);
        }
      } catch {}
    },
    [soundMode]
  );

  const cancelSpeech = useCallback(() => {
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch {}
  }, []);

  return { unlockAudio, playTone, playChime, speak, cancelSpeech };
}