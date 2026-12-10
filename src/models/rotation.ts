import { RotationSlot, WeekdayIndex } from './types';

export const WEEKDAY_LABELS: Record<WeekdayIndex, string> = {
  0: 'Mon',
  1: 'Tue',
  2: 'Wed',
  3: 'Thu',
  4: 'Fri',
  5: 'Sat',
  6: 'Sun',
};

export const ALL_WEEKDAYS: WeekdayIndex[] = [0, 1, 2, 3, 4, 5, 6];
export const DEFAULT_WORKOUT_DAYS: WeekdayIndex[] = [0, 2, 4]; // Mon, Wed, Fri

const BASE_ROTATION: Omit<RotationSlot, 'day'>[] = [
  { id: 'w1-mon', week: 1, slotIndex: 0, type: 'A' },
  { id: 'w1-wed', week: 1, slotIndex: 1, type: 'B' },
  { id: 'w1-fri', week: 1, slotIndex: 2, type: 'A' },
  { id: 'w2-mon', week: 2, slotIndex: 0, type: 'B' },
  { id: 'w2-wed', week: 2, slotIndex: 1, type: 'A' },
  { id: 'w2-fri', week: 2, slotIndex: 2, type: 'B' },
  { id: 'w3-mon', week: 3, slotIndex: 0, type: 'A' },
  { id: 'w3-wed', week: 3, slotIndex: 1, type: 'B' },
  { id: 'w3-fri', week: 3, slotIndex: 2, type: 'A' },
  { id: 'w4-mon', week: 4, slotIndex: 0, type: 'B' },
  { id: 'w4-wed', week: 4, slotIndex: 1, type: 'A' },
  { id: 'w4-fri', week: 4, slotIndex: 2, type: 'B' },
];

export function getRotationSlots(workoutDays: WeekdayIndex[]): RotationSlot[] {
  const sorted =
    workoutDays.length === 3
      ? [...workoutDays].sort((a, b) => a - b)
      : DEFAULT_WORKOUT_DAYS;

  return BASE_ROTATION.map((slot) => ({
    ...slot,
    day: WEEKDAY_LABELS[sorted[slot.slotIndex]],
  }));
}

export const ROTATION_SLOTS: RotationSlot[] = getRotationSlots(DEFAULT_WORKOUT_DAYS);