export type DeckKey = 'warmup' | 'workoutA' | 'workoutB';
export type ThemeMode = 'coral' | 'light' | 'monotone';
export type ThemePreference = ThemeMode | 'system';
export type SoundMode = 'voice' | 'beeps' | 'muted';
export type NavTab = 'cockpit' | 'decks' | 'workout' | 'schedule' | 'rules';
export type TempoKey = '3-1-1' | '2-0-1' | '4-1-1';
export type SheetKey = 'sheet1' | 'sheet2' | 'sheet3' | 'sheet4';

export interface Exercise {
  id: string;
  num: number;
  title: string;
  muscle: string;
  equip: string;
  target: string;
  sets?: number;
  pose: string;
  url: string;
  cues: string;
  breath: string;
  warn: string;
}

export interface RotationSlot {
  id: string;
  week: number;
  day: 'Mon' | 'Wed' | 'Fri';
  type: 'A' | 'B';
}

export interface SpriteCoord {
  sheet: SheetKey;
  col: 0 | 1 | 2;
  row: 0 | 1;
}

export interface TempoPhase {
  s: string;
  l: string;
  f: number;
  c: string;
}

export interface PersistedState {
  theme: ThemeMode;
  themePreference: ThemePreference;
  soundMode: SoundMode;
  rotationOpen: boolean;
  rotationDone: Record<string, boolean>;
  activeDeck: DeckKey;
  deckIdx: Record<DeckKey, number>;
  sets: Record<string, boolean>;
  notes: Record<string, string>;
}