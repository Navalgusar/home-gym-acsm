import React, { useEffect, useMemo, useState } from 'react';
import { ALL_WEEKDAYS, WEEKDAY_LABELS } from '@/models/rotation';
import {
  areDaysAdjacent,
  canSelectWorkoutDay,
  getMonthCalendarCells,
} from '@/models/streak';
import {
  DayActivity,
  DeckKey,
  RotationSlot,
  StreakStats,
  WeekdayIndex,
} from '@/models/types';

interface ScheduleViewProps {
  activityLog: Record<string, DayActivity>;
  workoutDays: WeekdayIndex[];
  todayKey: string;
  streakStats: StreakStats;
  rotationSlots: RotationSlot[];
  rotationDone: Record<string, boolean>;
  nextSlot: RotationSlot;
  pendingSlot: RotationSlot | null;
  onUpdateWorkoutDays: (days: WeekdayIndex[]) => void;
  onClearActivityLog: () => void;
  onToggleSlot: (id: string) => void;
  onReset: () => void;
  onStartScheduled: (deck: DeckKey) => void;
}

const DAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  activityLog,
  workoutDays,
  todayKey,
  streakStats,
  rotationSlots,
  rotationDone,
  nextSlot,
  pendingSlot,
  onUpdateWorkoutDays,
  onClearActivityLog,
  onToggleSlot,
  onReset,
  onStartScheduled,
}) => {
  const now = new Date();
  const [viewMonth, setViewMonth] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [draftDays, setDraftDays] = useState<WeekdayIndex[]>(workoutDays);

  useEffect(() => {
    setDraftDays(workoutDays);
  }, [workoutDays]);

  const monthLabel = useMemo(() => {
    return new Date(viewMonth.year, viewMonth.month, 1).toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric',
    });
  }, [viewMonth.year, viewMonth.month]);

  const calendarCells = useMemo(
    () => getMonthCalendarCells(viewMonth.year, viewMonth.month, activityLog, workoutDays, todayKey),
    [viewMonth.year, viewMonth.month, activityLog, workoutDays, todayKey]
  );

  const isViewingCurrentMonth =
    viewMonth.year === now.getFullYear() && viewMonth.month === now.getMonth();

  const shiftMonth = (delta: number) => {
    setViewMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const handleToggleDay = (day: WeekdayIndex) => {
    if (draftDays.includes(day)) {
      setDraftDays((prev) => prev.filter((d) => d !== day));
      return;
    }
    if (!canSelectWorkoutDay(draftDays, day)) return;
    const next = [...draftDays, day].sort((a, b) => a - b);
    setDraftDays(next);
    if (next.length === 3) {
      onUpdateWorkoutDays(next);
    }
  };

  const doneCount = rotationSlots.filter((s) => rotationDone[s.id]).length;
  const pendingIdx = rotationSlots.findIndex((s) => !rotationDone[s.id]);
  const lastDoneIdx = pendingIdx === -1 ? rotationSlots.length - 1 : pendingIdx - 1;
  const pct = Math.round((doneCount / rotationSlots.length) * 100);
  const circ = 2 * Math.PI * 34;

  return (
    <div className="view-stack">
      {/* Real-World Monthly Calendar & Weekly Streaks */}
      <section className="card-box calendar-card" data-tour="schedule-calendar">
        <div className="cal-top-bar">
          <div>
            <h1 className="view-title" style={{ fontSize: 20 }}>
              {isViewingCurrentMonth ? 'Today' : monthLabel}
            </h1>
            <p className="view-sub">
              {streakStats.weeklyCount}/{streakStats.weeklyTarget} workouts logged this week
            </p>
          </div>

          <div className="streak-top-pill mono">
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
              <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />
            </svg>
            <span>
              {streakStats.currentWeeklyStreak}{' '}
              {streakStats.currentWeeklyStreak === 1 ? 'wk' : 'wks'}
            </span>
          </div>
        </div>

        {/* Dual Weekly Streak Cards */}
        <div className="streak-dual-grid">
          <div className="streak-stat-box">
            <span className="streak-stat-icon is-current" aria-hidden="true">
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />
              </svg>
            </span>
            <div>
              <div className="streak-stat-lbl">Weekly streak</div>
              <div className="streak-stat-val mono">
                {streakStats.currentWeeklyStreak}{' '}
                {streakStats.currentWeeklyStreak === 1 ? 'week' : 'weeks'}
              </div>
            </div>
          </div>

          <div className="streak-stat-box">
            <span className="streak-stat-icon is-best" aria-hidden="true">
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2c.6 3.6-2 5.7-2 8.5 0 1.4 1 2.5 2.4 2.5 1.8 0 2.9-1.7 2.6-3.7 2.4 1.6 4 4.1 4 6.9A7 7 0 0 1 5 16.2C5 11.4 8.2 7 12 2Z" />
              </svg>
            </span>
            <div>
              <div className="streak-stat-lbl">Longest streak</div>
              <div className="streak-stat-val mono">
                {streakStats.longestWeeklyStreak}{' '}
                {streakStats.longestWeeklyStreak === 1 ? 'week' : 'weeks'}
              </div>
            </div>
          </div>
        </div>

        {/* Month Navigation Controls */}
        <div className="cal-nav-row">
          <button
            type="button"
            className="cal-nav-btn"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
          >
            &lsaquo;
          </button>
          <span className="cal-nav-title">{monthLabel}</span>
          <div className="cal-nav-right">
            {!isViewingCurrentMonth && (
              <button
                type="button"
                className="link-btn"
                onClick={() => setViewMonth({ year: now.getFullYear(), month: now.getMonth() })}
              >
                Today
              </button>
            )}
            <button
              type="button"
              className="cal-nav-btn"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
            >
              &rsaquo;
            </button>
          </div>
        </div>

        {/* Mon - Sun Read-Only Real-World Calendar Grid */}
        <div className="cal-grid" role="grid" aria-label={`${monthLabel} workout calendar`}>
          {DAY_HEADERS.map((h) => (
            <div key={h} className="cal-head-cell" role="columnheader">
              {h}
            </div>
          ))}

          {calendarCells.map((cell, idx) => {
            if (!cell.key || cell.dayNum === null) {
              return <div key={`empty-${idx}`} className="cal-cell cal-cell-empty" />;
            }

            return (
              <div
                key={cell.key}
                role="gridcell"
                aria-label={`${cell.key}${cell.isDone ? ', workout logged' : ''}`}
                className={`cal-cell mono ${cell.isDone ? 'is-done' : ''} ${
                  cell.isScheduled && !cell.isDone ? 'is-scheduled' : ''
                } ${cell.isToday ? 'is-today' : ''} ${cell.isFuture ? 'is-future' : ''}`}
              >
                <span className="cal-day-circle">{cell.dayNum}</span>
                {cell.isToday && <span className="cal-today-dot" aria-hidden="true" />}
              </div>
            );
          })}
        </div>

        <div className="cal-footer-row">
          <span className="cal-hint">
            Complete 3 sessions in a week to add +1 to your weekly streak.
          </span>
          {streakStats.totalActiveDays > 0 && (
            <button type="button" className="link-btn" onClick={onClearActivityLog}>
              Clear log
            </button>
          )}
        </div>
      </section>

      {/* Training Days Picker (3 Days with Rest Day Between) */}
      <section className="card-box days-picker-card">
        <div className="days-picker-head">
          <div>
            <h2 className="days-picker-title">Workout Days</h2>
            <p className="days-picker-sub">
              Pick 3 days with a rest day between every workout.
            </p>
          </div>
          <span className="days-count-pill mono">{draftDays.length}/3</span>
        </div>

        <div className="days-picker-grid">
          {ALL_WEEKDAYS.map((day) => {
            const selected = draftDays.includes(day);
            const adjacentBlocked =
              !selected && draftDays.some((d) => areDaysAdjacent(d, day));
            const maxReached = !selected && draftDays.length >= 3;
            const disabled = !selected && (adjacentBlocked || maxReached);

            return (
              <button
                key={day}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                className={`day-pick-btn ${selected ? 'is-selected' : ''} ${
                  adjacentBlocked ? 'is-rest-locked' : ''
                }`}
                onClick={() => handleToggleDay(day)}
              >
                <span className="day-pick-name">{WEEKDAY_LABELS[day]}</span>
                <span className="day-pick-tag mono">
                  {selected ? 'WORK' : adjacentBlocked ? 'REST' : 'OPEN'}
                </span>
              </button>
            );
          })}
        </div>

        {draftDays.length < 3 && (
          <div className="days-picker-hint">
            Select {3 - draftDays.length} more{' '}
            {3 - draftDays.length === 1 ? 'day' : 'days'} to save your schedule.
          </div>
        )}
      </section>

      {/* 4-Week ACSM A/B/A — B/A/B Rotation */}
      <div className="section-head">
        <h2 className="section-label">4-Week Rotation (A/B/A &mdash; B/A/B)</h2>
      </div>

      <section className="card-box schedule-summary-card">
        <div className="schedule-ring-wrap">
          <svg width="80" height="80" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="34" fill="none" stroke="var(--border-color)" strokeWidth="6" />
            <circle
              className="ring-circle"
              cx="40"
              cy="40"
              r="34"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="6"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - doneCount / 12)}
              strokeLinecap="round"
            />
          </svg>
          <span className="schedule-ring-val mono">{pct}%</span>
        </div>

        <div className="schedule-summary-info">
          <div className="schedule-kpi mono">{doneCount} / 12 Sessions Completed</div>
          <div className="schedule-next">
            Next Up: <strong>Week {nextSlot.week} &bull; {nextSlot.day} (Workout {nextSlot.type})</strong>
          </div>
          <button
            type="button"
            className="primary-cta"
            style={{ marginTop: 8, padding: '8px 14px', minHeight: 40 }}
            onClick={() => onStartScheduled(nextSlot.type === 'B' ? 'workoutB' : 'workoutA')}
          >
            Launch Workout {nextSlot.type} &rarr;
          </button>
        </div>
      </section>

      <div className="weeks-grid-full">
        {[1, 2, 3, 4].map((w) => (
          <div key={w} className="week-card">
            <div className="week-card-head">
              <span className="week-label">Week {w}</span>
              <span className="week-pattern mono">{w % 2 === 1 ? 'A / B / A' : 'B / A / B'}</span>
            </div>
            <div className="week-slots">
              {rotationSlots
                .filter((s) => s.week === w)
                .map((s) => {
                  const globalIdx = rotationSlots.findIndex((r) => r.id === s.id);
                  const done = Boolean(rotationDone[s.id]);
                  const isNext = pendingIdx !== -1 && globalIdx === pendingIdx;
                  const isLastDone = done && globalIdx === lastDoneIdx;
                  const isLockedFuture = !done && !isNext;
                  const isLockedPast = done && !isLastDone;
                  const cls = [
                    'slot-btn',
                    'mono',
                    done ? 'is-done' : '',
                    isNext ? 'is-next' : '',
                    isLockedFuture ? 'is-locked' : '',
                    isLockedPast ? 'is-past-locked' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={cls}
                      disabled={isLockedFuture || isLockedPast}
                      aria-pressed={done}
                      title={
                        isLockedFuture
                          ? `Complete ${pendingSlot ? `W${pendingSlot.week} ${pendingSlot.day} (${pendingSlot.type})` : 'previous session'} first`
                          : isLastDone
                          ? 'Tap to undo last session'
                          : isNext
                          ? 'Tap to mark session complete'
                          : 'Completed'
                      }
                      onClick={() => onToggleSlot(s.id)}
                    >
                      <span className="slot-day">{s.day}</span>
                      <span className="slot-type">
                        {done ? `✓ ${s.type}` : isNext ? `Deck ${s.type}` : `🔒 ${s.type}`}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>

      <div className="schedule-footer">
        <span className="rotation-hint">
          Complete sessions in order ({pendingSlot ? `next: W${pendingSlot.week} ${pendingSlot.day} · Deck ${pendingSlot.type}` : 'all 12 complete'}).
        </span>
        <button type="button" className="tool-btn" onClick={onReset}>
          Reset 4-Week Schedule
        </button>
      </div>
    </div>
  );
};