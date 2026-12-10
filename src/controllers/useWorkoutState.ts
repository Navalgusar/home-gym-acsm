import { useCallback, useEffect, useMemo, useState } from 'react';
import { DECKS, SHEET_KEYS } from '@/models/exercises';
import { AVATAR_PRESETS } from '@/models/avatars';
import { getRotationSlots } from '@/models/rotation';
import { clearSavedState, loadInitialState, safeSet, STORAGE_KEY } from '@/models/storage';
import {
  computeStreakStats,
  isScheduledWorkoutDate,
  isValidWorkoutDays,
  toLocalDateKey,
} from '@/models/streak';
import {
  DayActivity,
  DeckKey,
  Exercise,
  PersistedState,
  PresetAvatarId,
  SheetKey,
  SoundMode,
  ThemeMode,
  UserProfile,
  WeekdayIndex,
} from '@/models/types';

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
  const [avatarUrls, setAvatarUrls] = useState<Record<PresetAvatarId, string | null>>({
    avatar1: null,
    avatar2: null,
    avatar3: null,
    avatar4: null,
    avatar5: null,
    avatar6: null,
  });

  useEffect(() => {
    safeSet(STORAGE_KEY, state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-coral', 'theme-light', 'theme-monotone', 'dark');
    root.classList.add(`theme-${state.theme}`);
    if (state.theme !== 'light') root.classList.add('dark');

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_META_COLOR[state.theme]);
  }, [state.theme]);

  useEffect(() => {
    SHEET_KEYS.forEach((key) => {
      const img = new Image();
      const src = `./sheets/${key}.webp`;
      img.onload = () => setSheetUrls((prev) => ({ ...prev, [key]: src }));
      img.src = src;
    });
  }, []);

  useEffect(() => {
    AVATAR_PRESETS.forEach((preset) => {
      const webpImg = new Image();
      const webpSrc = `${preset.assetBase}.webp`;
      webpImg.onload = () => setAvatarUrls((prev) => ({ ...prev, [preset.id]: webpSrc }));
      webpImg.onerror = () => {
        const pngImg = new Image();
        const pngSrc = `${preset.assetBase}.png`;
        pngImg.onload = () => setAvatarUrls((prev) => ({ ...prev, [preset.id]: pngSrc }));
        pngImg.src = pngSrc;
      };
      webpImg.src = webpSrc;
    });
  }, []);

  const todayKey = toLocalDateKey(new Date());

  const rotationSlots = useMemo(
    () => getRotationSlots(state.workoutDays),
    [state.workoutDays]
  );

  const streakStats = useMemo(
    () => computeStreakStats(state.activityLog, state.workoutDays),
    [state.activityLog, state.workoutDays]
  );

  const pendingSlot = useMemo(
    () => rotationSlots.find((s) => !state.rotationDone[s.id]) || null,
    [rotationSlots, state.rotationDone]
  );

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const cycleTheme = useCallback((): ThemeMode => {
    const order: ThemeMode[] = ['coral', 'light', 'monotone'];
    const next = order[(order.indexOf(state.theme) + 1) % order.length];
    setState((prev) => ({ ...prev, theme: next }));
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

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const setOnboardingCompleted = useCallback((done: boolean) => {
    setState((prev) => ({ ...prev, hasCompletedOnboarding: done }));
  }, []);

  const deleteAccount = useCallback(() => {
    clearSavedState();
    setState(loadInitialState());
  }, []);

  const setWorkoutDays = useCallback((days: WeekdayIndex[]): boolean => {
    if (!isValidWorkoutDays(days)) return false;
    const sorted = [...days].sort((a, b) => a - b);
    setState((prev) => ({ ...prev, workoutDays: sorted }));
    return true;
  }, []);

  const logActivityForDate = useCallback(
    (dateKey: string, deck?: DeckKey): boolean => {
      if (!isScheduledWorkoutDate(dateKey, state.workoutDays)) return false;

      setState((prev) => {
        if (!isScheduledWorkoutDate(dateKey, prev.workoutDays)) return prev;
        const existing = prev.activityLog[dateKey];
        const decks = existing ? [...existing.decks] : [];
        if (deck && !decks.includes(deck)) decks.push(deck);
        return {
          ...prev,
          activityLog: {
            ...prev.activityLog,
            [dateKey]: {
              date: dateKey,
              decks,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
      return true;
    },
    [state.workoutDays]
  );

  const clearActivityLog = useCallback(() => {
    const snapshot = { ...state.activityLog };
    setState((prev) => ({
      ...prev,
      activityLog: {},
      lastStreakClaimDate: null,
    }));
    return snapshot;
  }, [state.activityLog]);

  const restoreActivityLog = useCallback((snapshot: Record<string, DayActivity>) => {
    setState((prev) => ({ ...prev, activityLog: snapshot }));
  }, []);

  const claimStreakToday = useCallback(() => {
    setState((prev) => ({ ...prev, lastStreakClaimDate: todayKey }));
  }, [todayKey]);

  const toggleSlotDone = useCallback(
    (slotId: string): { changed: boolean; becameDone: boolean } => {
      const idx = rotationSlots.findIndex((s) => s.id === slotId);
      if (idx === -1) return { changed: false, becameDone: false };

      const firstIncompleteIdx = rotationSlots.findIndex((s) => !state.rotationDone[s.id]);
      const nextIdx = firstIncompleteIdx === -1 ? rotationSlots.length : firstIncompleteIdx;
      const isCurrentlyDone = Boolean(state.rotationDone[slotId]);

      if (!isCurrentlyDone && idx !== nextIdx) return { changed: false, becameDone: false };
      if (isCurrentlyDone && idx !== nextIdx - 1) return { changed: false, becameDone: false };

      const becameDone = !isCurrentlyDone;
      setState((prev) => {
        const prevFirstIncompleteIdx = rotationSlots.findIndex((s) => !prev.rotationDone[s.id]);
        const prevNextIdx =
          prevFirstIncompleteIdx === -1 ? rotationSlots.length : prevFirstIncompleteIdx;
        const prevDone = Boolean(prev.rotationDone[slotId]);

        if (!prevDone && idx !== prevNextIdx) return prev;
        if (prevDone && idx !== prevNextIdx - 1) return prev;

        const nextRotation = { ...prev.rotationDone };
        if (becameDone) nextRotation[slotId] = true;
        else delete nextRotation[slotId];

        return { ...prev, rotationDone: nextRotation };
      });

      return { changed: true, becameDone };
    },
    [rotationSlots, state.rotationDone]
  );

  const logWorkoutToSchedule = useCallback(
    (type: 'A' | 'B') => {
      if (!pendingSlot) {
        return {
          slot: null,
          loggedToCalendar: false,
          reason: 'all_done' as const,
          expectedSlot: null,
        };
      }

      if (pendingSlot.type !== type) {
        return {
          slot: null,
          loggedToCalendar: false,
          reason: 'wrong_order' as const,
          expectedSlot: pendingSlot,
        };
      }

      const deck: DeckKey = type === 'B' ? 'workoutB' : 'workoutA';
      const canLogToday = isScheduledWorkoutDate(todayKey, state.workoutDays);

      setState((prev) => {
        const currentPending = rotationSlots.find((s) => !prev.rotationDone[s.id]);
        if (!currentPending || currentPending.type !== type) return prev;

        const nextRotation = { ...prev.rotationDone, [currentPending.id]: true };

        if (!isScheduledWorkoutDate(todayKey, prev.workoutDays)) {
          return { ...prev, rotationDone: nextRotation };
        }

        const existingDay = prev.activityLog[todayKey];
        const decks = existingDay ? [...existingDay.decks] : [];
        if (!decks.includes(deck)) decks.push(deck);
        return {
          ...prev,
          rotationDone: nextRotation,
          activityLog: {
            ...prev.activityLog,
            [todayKey]: {
              date: todayKey,
              decks,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
      return {
        slot: pendingSlot,
        loggedToCalendar: canLogToday,
        reason: 'ok' as const,
        expectedSlot: pendingSlot,
      };
    },
    [pendingSlot, rotationSlots, state.workoutDays, todayKey]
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

  const toggleSet = useCallback(
    (setKey: string, checked?: boolean): boolean => {
      const match = /^(.+)-s(\d+)$/.exec(setKey);
      if (!match) return false;

      const exId = match[1];
      const setNum = Number(match[2]);
      const current = Boolean(state.sets[setKey]);
      const target = checked !== undefined ? checked : !current;

      if (target === current) return false;
      if (target && setNum > 1 && !state.sets[`${exId}-s${setNum - 1}`]) return false;
      if (!target && state.sets[`${exId}-s${setNum + 1}`]) return false;

      setState((prev) => {
        const prevCurrent = Boolean(prev.sets[setKey]);
        if (target === prevCurrent) return prev;
        if (target && setNum > 1 && !prev.sets[`${exId}-s${setNum - 1}`]) return prev;
        if (!target && prev.sets[`${exId}-s${setNum + 1}`]) return prev;

        const nextSets = { ...prev.sets };
        if (target) nextSets[setKey] = true;
        else delete nextSets[setKey];
        return { ...prev, sets: nextSets };
      });

      return true;
    },
    [state.sets]
  );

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

  const nextSlot = pendingSlot || rotationSlots[0];

  return {
    state,
    sheetUrls,
    avatarUrls,
    todayKey,
    rotationSlots,
    streakStats,
    nextSlot,
    pendingSlot,
    isExDone,
    setTheme,
    cycleTheme,
    setSoundMode,
    cycleSoundMode,
    updateProfile,
    setOnboardingCompleted,
    deleteAccount,
    setWorkoutDays,
    logActivityForDate,
    clearActivityLog,
    restoreActivityLog,
    claimStreakToday,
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