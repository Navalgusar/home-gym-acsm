import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { DECKS, SHEET_KEYS } from '@/models/exercises';
import { ROTATION_SLOTS } from '@/models/rotation';
import { loadInitialState, safeSet, STORAGE_KEY } from '@/models/storage';
import { DeckKey, Exercise, PersistedState, SheetKey, SoundMode, ThemeMode } from '@/models/types';

const THEME_META_COLOR: Record<ThemeMode, string> = {
  coral: '#0c0a09',
  light: '#e5dfd3',
  monotone: '#09090b',
};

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

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-coral', 'theme-light', 'theme-monotone', 'dark');
    root.classList.add(`theme-${state.theme}`);
    if (state.theme !== 'light') root.classList.add('dark');

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_META_COLOR[state.theme]);
  }, [state.theme]);

  useEffect(() => {
    if (state.themePreference !== 'system') return;

    const media = window.matchMedia('(prefers-color-scheme: light)');
    const applySystemTheme = () => {
      const theme: ThemeMode = media.matches ? 'light' : 'coral';
      setState((prev) => (prev.themePreference === 'system' ? { ...prev, theme } : prev));
    };

    if (media.addEventListener) {
      media.addEventListener('change', applySystemTheme);
      return () => media.removeEventListener('change', applySystemTheme);
    }

    media.addListener(applySystemTheme);
    return () => media.removeListener(applySystemTheme);
  }, [state.themePreference]);

  // Auto-probe public/sheets/sheet1.webp..sheet4.webp
  useEffect(() => {
    SHEET_KEYS.forEach((key) => {
      const img = new Image();
      const src = `./sheets/${key}.webp`;
      img.onload = () => setSheetUrls((prev) => ({ ...prev, [key]: src }));
      img.src = src;
    });
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme, themePreference: theme }));
  }, []);

  const cycleTheme = useCallback((): ThemeMode => {
    const order: ThemeMode[] = ['coral', 'light', 'monotone'];
    const next = order[(order.indexOf(state.theme) + 1) % order.length];
    setState((prev) => ({ ...prev, theme: next, themePreference: next }));
    return next;
  }, [state.theme]);

  const setSoundMode = useCallback((soundMode: SoundMode) => {
    setState((prev) => ({ ...prev, soundMode }));
  }, []);

  const cycleSoundMode = useCallback((): SoundMode => {
    const order: SoundMode[] = ['voice', 'beeps', 'muted'];
    const next = order[(order.indexOf(state.soundMode) + 1) % order.length];
    setState((prev) => ({ ...prev, soundMode: next }));
    return next;
  }, [state.soundMode]);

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

  const logWorkoutToSchedule = useCallback(
    (type: 'A' | 'B') => {
      const slot = ROTATION_SLOTS.find((s) => s.type === type && !state.rotationDone[s.id]);
      if (!slot) return null;
      setState((prev) => ({
        ...prev,
        rotationDone: { ...prev.rotationDone, [slot.id]: true },
      }));
      return slot;
    },
    [state.rotationDone]
  );

  const resetSchedule = useCallback(() => {
    const snapshot = { ...state.rotationDone };
    setState((prev) => ({ ...prev, rotationDone: {} }));
    return snapshot;
  }, [state.rotationDone]);

  const restoreRotationDone = useCallback((snapshot: Record<string, boolean>) => {
    setState((prev) => ({ ...prev, rotationDone: snapshot }));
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
    const setCount = ex.sets;
    if (!setCount) return;
    setState((prev) => {
      const nextSets = { ...prev.sets };
      for (let s = 1; s <= setCount; s++) {
        const k = `${ex.id}-s${s}`;
        if (!nextSets[k]) {
          nextSets[k] = true;
          break;
        }
      }
      return { ...prev, sets: nextSets };
    });
  }, []);

  const resetDeckSets = useCallback(
    (deck: DeckKey) => {
      const snapshot = { ...state.sets };
      setState((prev) => {
        const nextSets = { ...prev.sets };
        DECKS[deck].forEach((ex) => {
          for (let s = 1; s <= (ex.sets || 0); s++) {
            delete nextSets[`${ex.id}-s${s}`];
          }
        });
        return { ...prev, sets: nextSets };
      });
      return snapshot;
    },
    [state.sets]
  );

  const restoreSets = useCallback((snapshot: Record<string, boolean>) => {
    setState((prev) => ({ ...prev, sets: snapshot }));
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
    setTheme,
    cycleTheme,
    setSoundMode,
    cycleSoundMode,
    toggleSlotDone,
    logWorkoutToSchedule,
    resetSchedule,
    restoreRotationDone,
    setActiveDeck,
    setStepIndex,
    toggleSet,
    markNextSetDone,
    resetDeckSets,
    restoreSets,
    updateNote,
  };
}