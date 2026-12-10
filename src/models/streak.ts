import { DayActivity, StreakStats, WeekDayStatus, WeekdayIndex } from './types';
import { WEEKDAY_LABELS } from './rotation';

export const WEEKLY_TARGET = 3;

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(date: Date, delta: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + delta);
  return next;
}

export function getWeekdayIndex(date: Date): WeekdayIndex {
  // Converts JS getDay() (0=Sun..6=Sat) to Mon=0..Sun=6
  return ((date.getDay() + 6) % 7) as WeekdayIndex;
}

/** True if the given YYYY-MM-DD local date falls on one of the user's 3 scheduled workout days. */
export function isScheduledWorkoutDate(
  dateKey: string,
  workoutDays: WeekdayIndex[]
): boolean {
  const dayIdx = getWeekdayIndex(parseLocalDateKey(dateKey));
  return workoutDays.includes(dayIdx);
}

export function getMondayOfWeek(date: Date): Date {
  return addDays(date, -getWeekdayIndex(date));
}

/** True if two weekdays are back-to-back (including Sun -> Mon wrap-around). */
export function areDaysAdjacent(a: WeekdayIndex, b: WeekdayIndex): boolean {
  const diff = Math.abs(a - b);
  return diff === 1 || diff === 6;
}

/** Validates exactly 3 unique weekdays with at least 1 rest day between every pair. */
export function isValidWorkoutDays(days: WeekdayIndex[]): boolean {
  if (days.length !== WEEKLY_TARGET) return false;
  const unique = Array.from(new Set(days)).sort((a, b) => a - b);
  if (unique.length !== WEEKLY_TARGET) return false;
  for (let i = 0; i < unique.length; i++) {
    for (let j = i + 1; j < unique.length; j++) {
      if (areDaysAdjacent(unique[i], unique[j])) return false;
    }
  }
  return true;
}

/** Checks whether a candidate weekday can be added without violating rest days or the 3-day cap. */
export function canSelectWorkoutDay(
  selected: WeekdayIndex[],
  candidate: WeekdayIndex
): boolean {
  if (selected.includes(candidate)) return true;
  if (selected.length >= WEEKLY_TARGET) return false;
  return selected.every((d) => !areDaysAdjacent(d, candidate));
}

export interface CalendarCell {
  key: string | null;
  dayNum: number | null;
  isToday: boolean;
  isFuture: boolean;
  isDone: boolean;
  isScheduled: boolean;
}

export function getMonthCalendarCells(
  year: number,
  monthIndex: number,
  activityLog: Record<string, DayActivity>,
  workoutDays: WeekdayIndex[],
  todayKey: string
): CalendarCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const mondayOffset = getWeekdayIndex(firstOfMonth);
  const scheduledSet = new Set(workoutDays);

  const cells: CalendarCell[] = [];
  for (let i = 0; i < mondayOffset; i++) {
    cells.push({
      key: null,
      dayNum: null,
      isToday: false,
      isFuture: false,
      isDone: false,
      isScheduled: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex, day);
    const key = toLocalDateKey(d);
    const dayIdx = getWeekdayIndex(d);
    cells.push({
      key,
      dayNum: day,
      isToday: key === todayKey,
      isFuture: key > todayKey,
      isDone: Boolean(activityLog[key]),
      isScheduled: scheduledSet.has(dayIdx),
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({
      key: null,
      dayNum: null,
      isToday: false,
      isFuture: false,
      isDone: false,
      isScheduled: false,
    });
  }

  return cells;
}

export function computeStreakStats(
  activityLog: Record<string, DayActivity>,
  workoutDays: WeekdayIndex[],
  todayDate = new Date()
): StreakStats {
  const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
  const todayKey = toLocalDateKey(today);
  const currentMonday = getMondayOfWeek(today);
  const currentWeekKey = toLocalDateKey(currentMonday);
  const scheduledSet = new Set(workoutDays);
  const todayIdx = getWeekdayIndex(today);
  const isTodayScheduled = scheduledSet.has(todayIdx);

  let nextWorkoutDayLabel = WEEKDAY_LABELS[workoutDays[0] ?? 0];
  for (let offset = 1; offset <= 7; offset++) {
    const candidate = ((todayIdx + offset) % 7) as WeekdayIndex;
    if (scheduledSet.has(candidate)) {
      nextWorkoutDayLabel = WEEKDAY_LABELS[candidate];
      break;
    }
  }

  const activeKeys = Object.keys(activityLog)
    .filter((k) => Boolean(activityLog[k]))
    .sort();
  const activeSet = new Set(activeKeys);

  // Bucket logged dates by their Monday-start week key
  const weekCounts = new Map<string, number>();
  for (const key of activeKeys) {
    const mondayKey = toLocalDateKey(getMondayOfWeek(parseLocalDateKey(key)));
    weekCounts.set(mondayKey, (weekCounts.get(mondayKey) || 0) + 1);
  }

  const completedWeekKeys = Array.from(weekCounts.entries())
    .filter(([, count]) => count >= WEEKLY_TARGET)
    .map(([wk]) => wk)
    .sort();
  const completedWeekSet = new Set(completedWeekKeys);

  const weeklyCount = weekCounts.get(currentWeekKey) || 0;
  const weekGoalMet = weeklyCount >= WEEKLY_TARGET;

  // Current weekly streak: counts this week if 3+ workouts done, otherwise stays alive from last week
  let currentWeeklyStreak = 0;
  let cursorMonday: Date | null = weekGoalMet
    ? currentMonday
    : completedWeekSet.has(toLocalDateKey(addDays(currentMonday, -7)))
    ? addDays(currentMonday, -7)
    : null;

  while (cursorMonday && completedWeekSet.has(toLocalDateKey(cursorMonday))) {
    currentWeeklyStreak++;
    cursorMonday = addDays(cursorMonday, -7);
  }

  // Longest consecutive completed weeks
  let longestWeeklyStreak = 0;
  let running = 0;
  let prevMonday: Date | null = null;
  for (const wk of completedWeekKeys) {
    const d = parseLocalDateKey(wk);
    if (prevMonday) {
      const diffDays = Math.round((d.getTime() - prevMonday.getTime()) / 86400000);
      running = diffDays === 7 ? running + 1 : 1;
    } else {
      running = 1;
    }
    if (running > longestWeeklyStreak) longestWeeklyStreak = running;
    prevMonday = d;
  }

  // Real-world Mon..Sun week strip
  const weekDays: WeekDayStatus[] = ([0, 1, 2, 3, 4, 5, 6] as WeekdayIndex[]).map((dayIndex) => {
    const d = addDays(currentMonday, dayIndex);
    const key = toLocalDateKey(d);
    return {
      key,
      dayIndex,
      label: WEEKDAY_LABELS[dayIndex],
      dayNum: d.getDate(),
      isToday: key === todayKey,
      isFuture: key > todayKey,
      isDone: activeSet.has(key),
      isScheduled: scheduledSet.has(dayIndex),
    };
  });

  return {
    currentWeeklyStreak,
    longestWeeklyStreak,
    totalCompletedWeeks: completedWeekKeys.length,
    totalActiveDays: activeKeys.length,
    weeklyCount,
    weeklyTarget: WEEKLY_TARGET,
    weekGoalMet,
    todayDone: activeSet.has(todayKey),
    isTodayScheduled,
    nextWorkoutDayLabel,
    weekDays,
  };
}

export function computeBmi(weightKg: string, heightCm: string): { value: string; label: string } | null {
  const w = parseFloat(weightKg);
  const h = parseFloat(heightCm);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h < 50) return null;
  const meters = h / 100;
  const bmi = w / (meters * meters);
  if (!Number.isFinite(bmi)) return null;
  const label =
    bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy' : bmi < 30 ? 'Overweight' : 'Obese';
  return { value: bmi.toFixed(1), label };
}