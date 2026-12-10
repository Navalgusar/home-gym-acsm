import { DECKS, MAIN_EXERCISES } from './exercises';
import { AVATAR_IDS } from './avatars';
import { DEFAULT_WORKOUT_DAYS, ROTATION_SLOTS } from './rotation';
import { isValidWorkoutDays } from './streak';
import { AvatarId, PersistedState, ThemeMode, UserProfile, WeekdayIndex } from './types';

export const STORAGE_KEY = 'acsm_home_gym_v1';
const memStore = new Map<string, unknown>();

export function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw !== null) return JSON.parse(raw) as T;
  } catch {
    if (memStore.has(key)) return memStore.get(key) as T;
  }
  return fallback;
}

export function safeSet<T>(key: string, val: T): void {
  memStore.set(key, val);
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Fallback silently to memStore in restricted WebViews
  }
}

function normalizeTheme(raw: unknown): ThemeMode {
  if (raw === 'light' || raw === 'monotone' || raw === 'coral') return raw;
  return 'coral';
}

function normalizeAvatarId(raw: unknown): AvatarId {
  if (raw === 'custom') return 'custom';
  if (typeof raw === 'string' && (AVATAR_IDS as string[]).includes(raw)) {
    return raw as AvatarId;
  }
  return 'avatar1';
}

function normalizeProfile(raw: Partial<UserProfile> | undefined): UserProfile {
  return {
    username: typeof raw?.username === 'string' ? raw.username : '',
    weightKg: typeof raw?.weightKg === 'string' ? raw.weightKg : '',
    heightCm: typeof raw?.heightCm === 'string' ? raw.heightCm : '',
    avatarId: normalizeAvatarId(raw?.avatarId),
    customAvatarDataUrl:
      typeof raw?.customAvatarDataUrl === 'string' ? raw.customAvatarDataUrl : undefined,
  };
}

function normalizeWorkoutDays(raw: unknown): WeekdayIndex[] {
  if (!Array.isArray(raw)) return DEFAULT_WORKOUT_DAYS;
  const nums = raw.filter(
    (d): d is WeekdayIndex => typeof d === 'number' && Number.isInteger(d) && d >= 0 && d <= 6
  );
  if (!isValidWorkoutDays(nums)) return DEFAULT_WORKOUT_DAYS;
  return [...nums].sort((a, b) => a - b);
}

/** Keeps only contiguous completed sets starting from Set 1 for every exercise. */
function normalizeSequentialSets(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== 'object') return {};
  const src = raw as Record<string, boolean>;
  const clean: Record<string, boolean> = {};

  for (const ex of MAIN_EXERCISES) {
    for (let setNum = 1; setNum <= (ex.sets || 0); setNum++) {
      const key = `${ex.id}-s${setNum}`;
      if (src[key]) clean[key] = true;
      else break;
    }
  }
  return clean;
}

/** Keeps only a contiguous completed prefix starting from Week 1 Slot 1. */
function normalizeSequentialRotation(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== 'object') return {};
  const src = raw as Record<string, boolean>;
  const clean: Record<string, boolean> = {};

  for (const slot of ROTATION_SLOTS) {
    if (src[slot.id]) clean[slot.id] = true;
    else break;
  }
  return clean;
}

export function loadInitialState(): PersistedState {
  const saved = safeGet<Partial<PersistedState>>(STORAGE_KEY, {});
  return {
    theme: normalizeTheme(saved.theme),
    soundMode:
      saved.soundMode === 'voice' || saved.soundMode === 'beeps' || saved.soundMode === 'muted'
        ? saved.soundMode
        : 'voice',
    rotationOpen: Boolean(saved.rotationOpen),
    rotationDone: normalizeSequentialRotation(saved.rotationDone),
    workoutDays: normalizeWorkoutDays(saved.workoutDays),
    activeDeck: saved.activeDeck && DECKS[saved.activeDeck] ? saved.activeDeck : 'warmup',
    deckIdx: {
      warmup: saved.deckIdx?.warmup ?? 0,
      workoutA: saved.deckIdx?.workoutA ?? 0,
      workoutB: saved.deckIdx?.workoutB ?? 0,
    },
    sets: normalizeSequentialSets(saved.sets),
    notes: saved.notes && typeof saved.notes === 'object' ? saved.notes : {},
    profile: normalizeProfile(saved.profile),
    activityLog:
      saved.activityLog && typeof saved.activityLog === 'object' ? saved.activityLog : {},
    lastStreakClaimDate:
      typeof saved.lastStreakClaimDate === 'string' ? saved.lastStreakClaimDate : null,
  };
}