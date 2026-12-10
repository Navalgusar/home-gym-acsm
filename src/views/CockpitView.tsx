import React from 'react';
import { DECKS } from '@/models/exercises';
import { WEEKDAY_LABELS } from '@/models/rotation';
import {
  DeckKey,
  Exercise,
  NavTab,
  RotationSlot,
  StreakStats,
  TempoKey,
  WeekdayIndex,
} from '@/models/types';

interface CockpitViewProps {
  streakStats: StreakStats;
  workoutDays: WeekdayIndex[];
  rotationSlots: RotationSlot[];
  nextSlot: RotationSlot;
  rotationDone: Record<string, boolean>;
  sets: Record<string, boolean>;
  isExDone: (ex?: Exercise) => boolean;
  tempoKey: TempoKey;
  onOpenProfile: () => void;
  onQuickCheckIn: () => void;
  onStartDeck: (deck: DeckKey, idx?: number) => void;
  onOpenRest: () => void;
  onOpenPacer: () => void;
  onNavigate: (tab: NavTab) => void;
}

function HaloGauge({
  value,
  label,
  ratio,
}: {
  value: string;
  label: string;
  ratio: number;
}) {
  const clamped = Math.max(0, Math.min(1, ratio));
  const circ = 2 * Math.PI * 26;
  return (
    <div className="halo-gauge">
      <div className="halo-ring-box">
        <svg width="64" height="64" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="none" stroke="var(--border-color)" strokeWidth="5" />
          <circle
            className="ring-circle"
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="5"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - clamped)}
            strokeLinecap="round"
          />
        </svg>
        <span className="halo-val mono">{value}</span>
      </div>
      <span className="halo-lbl">{label}</span>
    </div>
  );
}

export const CockpitView: React.FC<CockpitViewProps> = ({
  streakStats,
  workoutDays,
  rotationSlots,
  nextSlot,
  rotationDone,
  sets,
  isExDone,
  tempoKey,
  onOpenProfile,
  onQuickCheckIn,
  onStartDeck,
  onOpenRest,
  onOpenPacer,
  onNavigate,
}) => {
  const doneSessions = rotationSlots.filter((s) => rotationDone[s.id]).length;
  const scheduledDeck: DeckKey = nextSlot.type === 'B' ? 'workoutB' : 'workoutA';
  const daysSummary = workoutDays.map((d) => WEEKDAY_LABELS[d]).join(' · ');

  const countDeckSets = (dk: 'workoutA' | 'workoutB') => {
    let total = 0;
    let done = 0;
    DECKS[dk].forEach((ex) => {
      const n = ex.sets || 0;
      total += n;
      for (let i = 1; i <= n; i++) {
        if (sets[`${ex.id}-s${i}`]) done++;
      }
    });
    return { done, total };
  };

  const setsA = countDeckSets('workoutA');
  const setsB = countDeckSets('workoutB');
  const todayStats = scheduledDeck === 'workoutA' ? setsA : setsB;
  const todayPct = todayStats.total > 0 ? Math.round((todayStats.done / todayStats.total) * 100) : 0;

  const doneExA = DECKS.workoutA.filter(isExDone).length;
  const doneExB = DECKS.workoutB.filter(isExDone).length;

  return (
    <div className="view-stack">
      {/* Weekly Streak Card (3 Training Days / Week) */}
      <section className="card-box weekly-streak-card" data-tour="weekly-streak">
        <div className="weekly-streak-head">
          <div className="weekly-streak-title-row">
            <span className="streak-flame-chip" aria-hidden="true">
              <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2c.6 3.6-2 5.7-2 8.5 0 1.4 1 2.5 2.4 2.5 1.8 0 2.9-1.7 2.6-3.7 2.4 1.6 4 4.1 4 6.9A7 7 0 0 1 5 16.2C5 11.4 8.2 7 12 2Z" />
              </svg>
            </span>
            <span className="weekly-streak-label">Weekly streak</span>
          </div>

          <button
            type="button"
            className="link-btn"
            onClick={() => onNavigate('schedule')}
          >
            Edit Days &rarr;
          </button>
        </div>

        <div className="weekly-streak-hero-row">
          <div>
            <div className="weekly-streak-big mono">
              {streakStats.currentWeeklyStreak}{' '}
              {streakStats.currentWeeklyStreak === 1 ? 'week' : 'weeks'}
            </div>
            <div className="weekly-streak-sub mono">
              {streakStats.weeklyCount}/{streakStats.weeklyTarget} this week &bull; {daysSummary}
            </div>
          </div>

          <button
            type="button"
            disabled={!streakStats.todayDone && !streakStats.isTodayScheduled}
            className={`checkin-pill ${
              streakStats.todayDone
                ? 'is-done'
                : !streakStats.isTodayScheduled
                ? 'is-rest-day'
                : ''
            }`}
            onClick={onQuickCheckIn}
          >
            {streakStats.todayDone
              ? '✓ Done Today'
              : streakStats.isTodayScheduled
              ? '⚡ Check In'
              : `Rest · ${streakStats.nextWorkoutDayLabel}`}
          </button>
        </div>

        <div className="weekly-rings-row">
          {streakStats.weekDays.map((d) => (
            <div
              key={d.key}
              className={`weekly-day-col ${d.isToday ? 'is-today' : ''} ${
                d.isScheduled ? 'is-scheduled' : 'is-rest'
              }`}
            >
              <span className="weekly-day-lbl">{d.label}</span>
              <span
                className={`weekly-day-ring ${d.isDone ? 'is-done' : ''} ${
                  d.isScheduled && !d.isDone ? 'is-target' : ''
                }`}
              >
                {d.isDone ? (
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                    <path d="m5 13 4 4L19 7" />
                  </svg>
                ) : d.isScheduled ? (
                  <span className="scheduled-dot" />
                ) : (
                  <span className="rest-dash">&ndash;</span>
                )}
              </span>
            </div>
          ))}
        </div>

        <div className="weekly-streak-foot mono">
          <span>
            {streakStats.weekGoalMet
              ? '✓ Weekly goal complete'
              : `${streakStats.weeklyTarget - streakStats.weeklyCount} left this week`}
          </span>
          <span>
            &uarr; Best: {streakStats.longestWeeklyStreak}{' '}
            {streakStats.longestWeeklyStreak === 1 ? 'wk' : 'wks'}
          </span>
        </div>
      </section>

      {/* Folder-style Cockpit Hero Card */}
      <section className="cockpit-hero" data-tour="today-protocol">
        <div className="folder-tab-row">
          <div className="folder-tab-active">
            <span className="folder-dot" />
            <span>Today&rsquo;s Protocol</span>
          </div>
          <div className="folder-tab-meta mono">
            W{nextSlot.week} &bull; {nextSlot.day} &bull; Deck {nextSlot.type}
          </div>
        </div>

        <div className="cockpit-hero-body">
          <div className="cockpit-hero-head">
            <div>
              <h1 className="cockpit-title">Workout {nextSlot.type} Session</h1>
              <p className="cockpit-sub">
                Start with 5-drill mobility warm-up, then hit {DECKS[scheduledDeck].length} strength movements.
              </p>
            </div>
          </div>

          <div className="halo-row">
            <HaloGauge value={`${doneSessions}/12`} label="4-Wk Plan" ratio={doneSessions / 12} />
            <HaloGauge value={`${todayPct}%`} label={`Deck ${nextSlot.type}`} ratio={todayPct / 100} />
            <HaloGauge value={tempoKey} label="Tempo" ratio={0.78} />
          </div>

          <div className="cockpit-cta-row">
            <button type="button" className="primary-cta" onClick={() => onStartDeck('warmup', 0)}>
              Start Warm-Up &rarr;
            </button>
            <button type="button" className="secondary-cta" onClick={() => onStartDeck(scheduledDeck)}>
              Jump to Deck {nextSlot.type}
            </button>
          </div>
        </div>
      </section>

      {/* Workout A / B Asymmetric Bento Pair */}
      <section className="section-block">
        <div className="section-head">
          <h2 className="section-label">Strength Decks</h2>
          <button type="button" className="link-btn" onClick={() => onNavigate('decks')}>
            View All 24 &rarr;
          </button>
        </div>

        <div className="bento-two-col">
          <button
            type="button"
            className={`deck-bento-card ${scheduledDeck === 'workoutA' ? 'is-featured' : ''}`}
            onClick={() => onStartDeck('workoutA')}
          >
            <div className="deck-bento-top">
              <span className="deck-pill mono">DECK A</span>
              {scheduledDeck === 'workoutA' && <span className="next-chip">UP NEXT</span>}
            </div>
            <div className="deck-bento-title">Workout A</div>
            <div className="deck-bento-meta">
              {DECKS.workoutA.length} exercises &bull; {setsA.done}/{setsA.total} sets
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${Math.round((setsA.done / setsA.total) * 100)}%` }}
              />
            </div>
            <div className="deck-bento-foot mono">
              {doneExA}/{DECKS.workoutA.length} complete
            </div>
          </button>

          <button
            type="button"
            className={`deck-bento-card ${scheduledDeck === 'workoutB' ? 'is-featured' : ''}`}
            onClick={() => onStartDeck('workoutB')}
          >
            <div className="deck-bento-top">
              <span className="deck-pill mono">DECK B</span>
              {scheduledDeck === 'workoutB' && <span className="next-chip">UP NEXT</span>}
            </div>
            <div className="deck-bento-title">Workout B</div>
            <div className="deck-bento-meta">
              {DECKS.workoutB.length} exercises &bull; {setsB.done}/{setsB.total} sets
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${Math.round((setsB.done / setsB.total) * 100)}%` }}
              />
            </div>
            <div className="deck-bento-foot mono">
              {doneExB}/{DECKS.workoutB.length} complete
            </div>
          </button>
        </div>

        <button type="button" className="warmup-banner" onClick={() => onStartDeck('warmup', 0)}>
          <div>
            <div className="warmup-banner-title">Dynamic Warm-Up Deck</div>
            <div className="warmup-banner-sub">5 joint-prep &amp; activation drills (~5 min)</div>
          </div>
          <span className="warmup-go mono">OPEN &rarr;</span>
        </button>
      </section>

      {/* Quick Tools Grid */}
      <section className="section-block">
        <div className="section-head">
          <h2 className="section-label">Quick Tools</h2>
        </div>
        <div className="quick-tools-grid" data-tour="quick-tools">
          <button type="button" className="quick-tile" onClick={onOpenRest}>
            <span className="quick-icon">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <circle cx="12" cy="13" r="8" />
                <path d="M12 9v4l2.5 2.5M9 2h6" />
              </svg>
            </span>
            <span className="quick-label">Rest Timer</span>
          </button>

          <button type="button" className="quick-tile" onClick={onOpenPacer}>
            <span className="quick-icon">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path d="M6 19 9.5 5h5L18 19H6Z" />
                <path d="m12 15 4.5-6.5" />
              </svg>
            </span>
            <span className="quick-label">Tempo {tempoKey}</span>
          </button>

          <button type="button" className="quick-tile" onClick={() => onNavigate('schedule')}>
            <span className="quick-icon">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            </span>
            <span className="quick-label">Streaks</span>
          </button>

          <button type="button" className="quick-tile" onClick={onOpenProfile}>
            <span className="quick-icon">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c1.6-3.6 4.4-5 8-5s6.4 1.4 8 5" />
              </svg>
            </span>
            <span className="quick-label">Profile</span>
          </button>
        </div>
      </section>
    </div>
  );
};