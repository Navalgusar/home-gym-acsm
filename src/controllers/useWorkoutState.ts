import { useCallback, useEffect, useState } from 'react';
import { DECKS, SHEET_KEYS } from '@/models/exercises';
import { ROTATION_SLOTS } from '@/models/rotation';
import { loadInitialState, safeSet, STORAGE_KEY } from '@/models/storage';
import { DeckKey, Exercise, PersistedState, SheetKey, SoundMode } from '@/models/types';

export function useWorkoutState() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [sheetUrls, setSheetUrls] = useState<Record<SheetKey, string | null>>({
    sheet1: null,
    sheet2: null,
    sheet3: null,
    sheet4: null,
  });

  useEffect(() => {
    safeSet(STORAGE_KEY, state);
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state.theme]);

  // Auto-probe public/sheets/sheet1.webp..sheet4.webp
  useEffect(() => {
    SHEET_KEYS.forEach((key) => {
      const img = new Image();
      const src = `./sheets/${key}.webp`;
      img.onload = () => setSheetUrls((prev) => ({ ...prev, [key]: src }));
      img.src = src;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const cycleSoundMode = useCallback((): SoundMode => {
    const order: SoundMode[] = ['voice', 'beeps', 'muted'];
    const next = order[(order.indexOf(state.soundMode) + 1) % order.length];
    setState((prev) => ({ ...prev, soundMode: next }));
    return next;
  }, [state.soundMode]);

  const toggleRotationOpen = useCallback(() => {
    setState((prev) => ({ ...prev, rotationOpen: !prev.rotationOpen }));
  }, []);

  const toggleSlotDone = useCallback((slotId: string) => {
    let becameDone = false;
    setState((prev) => {
      becameDone = !prev.rotationDone[slotId];
      return {
        ...prev,
        rotationDone: { ...prev.rotationDone, [slotId]: becameDone },
      };
    });
    return becameDone;
  }, []);

  const logWorkoutToSchedule = useCallback((type: 'A' | 'B') => {
    const slot = ROTATION_SLOTS.find((s) => s.type === type && !state.rotationDone[s.id]);
    if (!slot) return null;
    setState((prev) => ({
      ...prev,
      rotationDone: { ...prev.rotationDone, [slot.id]: true },
    }));
    return slot;
  }, [state.rotationDone]);

  const resetSchedule = useCallback(() => {
    setState((prev) => ({ ...prev, rotationDone: {} }));
  }, []);

  const setActiveDeck = useCallback((deck: DeckKey) => {
    setState((prev) => ({ ...prev, activeDeck: deck }));
  }, []);

  const setStepIndex = useCallback((deck: DeckKey, idx: number) => {
    const max = DECKS[deck].length - 1;
    const clamped = Math.max(0, Math.min(max, idx));
    setState((prev) => ({
      ...prev,
      deckIdx: { ...prev.deckIdx, [deck]: clamped },
    }));
  }, []);

  const toggleSet = useCallback((setKey: string, checked?: boolean) => {
    setState((prev) => ({
      ...prev,
      sets: { ...prev.sets, [setKey]: checked !== undefined ? checked : !prev.sets[setKey] },
    }));
  }, []);

  const markNextSetDone = useCallback((ex: Exercise) => {
    if (!ex.sets) return;
    setState((prev) => {
      const nextSets = { ...prev.sets };
      for (let s = 1; s <= ex.sets!; s++) {
        const k = `${ex.id}-s${s}`;
        if (!nextSets[k]) {
          nextSets[k] = true;
          break;
        }
      }
      return { ...prev, sets: nextSets };
    });
  }, []);

  const resetDeckSets = useCallback((deck: DeckKey) => {
    setState((prev) => {
      const nextSets = { ...prev.sets };
      DECKS[deck].forEach((ex) => {
        for (let s = 1; s <= (ex.sets || 0); s++) {
          delete nextSets[`${ex.id}-s${s}`];
        }
      });
      return { ...prev, sets: nextSets };
    });
  }, []);

  const updateNote = useCallback((exId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      notes: { ...prev.notes, [exId]: text },
    }));
  }, []);

  const isExDone = useCallback(
    (ex?: Exercise) => {
      if (!ex || !ex.sets) return false;
      for (let i = 1; i <= ex.sets; i++) {
        if (!state.sets[`${ex.id}-s${i}`]) return false;
      }
      return true;
    },
    [state.sets]
  );

  const nextSlot = ROTATION_SLOTS.find((s) => !state.rotationDone[s.id]) || ROTATION_SLOTS[0];

  return {
    state,
    sheetUrls,
    nextSlot,
    isExDone,
    toggleTheme,
    cycleSoundMode,
    toggleRotationOpen,
    toggleSlotDone,
    logWorkoutToSchedule,
    resetSchedule,
    setActiveDeck,
    setStepIndex,
    toggleSet,
    markNextSetDone,
    resetDeckSets,
    updateNote,
  };
}