import { DECKS } from './exercises';
import { PersistedState, ThemeMode, ThemePreference } from './types';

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

function isThemeMode(raw: unknown): raw is ThemeMode {
  return raw === 'light' || raw === 'monotone' || raw === 'coral';
}

function normalizeThemePreference(raw: unknown, legacyTheme: unknown): ThemePreference {
  if (raw === 'system' || isThemeMode(raw)) return raw;
  if (isThemeMode(legacyTheme)) return legacyTheme;
  return 'system';
}

function getSystemTheme(): ThemeMode {
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'coral';
}

export function loadInitialState(): PersistedState {
  const saved = safeGet<Partial<PersistedState>>(STORAGE_KEY, {});
  const themePreference = normalizeThemePreference(saved.themePreference, saved.theme);
  return {
    theme: themePreference === 'system' ? getSystemTheme() : themePreference,
    themePreference,
    soundMode:
      saved.soundMode === 'voice' || saved.soundMode === 'beeps' || saved.soundMode === 'muted'
        ? saved.soundMode
        : 'voice',
    rotationOpen: Boolean(saved.rotationOpen),
    rotationDone: saved.rotationDone && typeof saved.rotationDone === 'object' ? saved.rotationDone : {},
    activeDeck: saved.activeDeck && DECKS[saved.activeDeck] ? saved.activeDeck : 'warmup',
    deckIdx: {
      warmup: saved.deckIdx?.warmup ?? 0,
      workoutA: saved.deckIdx?.workoutA ?? 0,
      workoutB: saved.deckIdx?.workoutB ?? 0,
    },
    sets: saved.sets && typeof saved.sets === 'object' ? saved.sets : {},
    notes: saved.notes && typeof saved.notes === 'object' ? saved.notes : {},
  };
}