export type DeckKey = 'warmup' | 'workoutA' | 'workoutB';
export type ThemeMode = 'coral' | 'light' | 'monotone';
export type SoundMode = 'voice' | 'beeps' | 'muted';
export type NavTab = 'cockpit' | 'decks' | 'workout' | 'schedule' | 'rules';
export type TempoKey = '3-1-1' | '2-0-1' | '4-1-1';
export type SheetKey = 'sheet1' | 'sheet2' | 'sheet3' | 'sheet4';

/** 0 = Mon, 1 = Tue, 2 = Wed, 3 = Thu, 4 = Fri, 5 = Sat, 6 = Sun */
export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type PresetAvatarId =
  | 'avatar1'
  | 'avatar2'
  | 'avatar3'
  | 'avatar4'
  | 'avatar5'
  | 'avatar6';

export type AvatarId = PresetAvatarId | 'custom';

export interface UserProfile {
  username: string;
  weightKg: string;
  heightCm: string;
  avatarId: AvatarId;
  customAvatarDataUrl?: string;
}

export interface DayActivity {
  date: string; // Local YYYY-MM-DD
  decks: DeckKey[];
  updatedAt: string;
}

export interface WeekDayStatus {
  key: string;
  dayIndex: WeekdayIndex;
  label: string;
  dayNum: number;
  isToday: boolean;
  isFuture: boolean;
  isDone: boolean;
  isScheduled: boolean;
}

export interface StreakStats {
  currentWeeklyStreak: number;
  longestWeeklyStreak: number;
  totalCompletedWeeks: number;
  totalActiveDays: number;
  weeklyCount: number;
  weeklyTarget: number;
  weekGoalMet: boolean;
  todayDone: boolean;
  isTodayScheduled: boolean;
  nextWorkoutDayLabel: string;
  weekDays: WeekDayStatus[];
}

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
  slotIndex: 0 | 1 | 2;
  day: string;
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
  soundMode: SoundMode;
  rotationOpen: boolean;
  rotationDone: Record<string, boolean>;
  workoutDays: WeekdayIndex[];
  activeDeck: DeckKey;
  deckIdx: Record<DeckKey, number>;
  sets: Record<string, boolean>;
  notes: Record<string, string>;
  profile: UserProfile;
  activityLog: Record<string, DayActivity>;
  lastStreakClaimDate: string | null;
  hasCompletedOnboarding: boolean;
}