import React from 'react';
import { StreakStats } from '@/models/types';

interface StreakModalProps {
  isOpen: boolean;
  stats: StreakStats;
  onClaim: () => void;
}

export const StreakModal: React.FC<StreakModalProps> = ({
  isOpen,
  stats,
  onClaim,
}) => {
  if (!isOpen) return null;

  const remaining = Math.max(0, stats.weeklyTarget - stats.weeklyCount);

  return (
    <div
      className="modal-overlay modal-open"
      role="dialog"
      aria-modal="true"
      aria-label="Weekly Streak Milestone"
      onClick={(e) => e.target === e.currentTarget && onClaim()}
    >
      <div className="modal-card streak-modal-card">
        <div className="streak-burst-stage" aria-hidden="true">
          <span className="confetti-dot c1" />
          <span className="confetti-dot c2" />
          <span className="confetti-dot c3" />
          <span className="confetti-dot c4" />
          <span className="confetti-dot c5" />
          <span className="confetti-dot c6" />
          <div className="streak-medallion">
            <svg width="34" height="34" fill="currentColor" viewBox="0 0 24 24">
              <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />
            </svg>
          </div>
        </div>

        <div className="streak-modal-copy">
          <h2>
            {stats.weekGoalMet
              ? `${stats.currentWeeklyStreak}-week streak locked in!`
              : `Session ${stats.weeklyCount} of ${stats.weeklyTarget} logged!`}
          </h2>
          <p>
            {stats.weekGoalMet
              ? `You hit all ${stats.weeklyTarget} workouts this week. Best: ${stats.longestWeeklyStreak} ${
                  stats.longestWeeklyStreak === 1 ? 'week' : 'weeks'
                }.`
              : `${remaining} more ${remaining === 1 ? 'workout' : 'workouts'} this week to complete your weekly streak.`}
          </p>
        </div>

        <div className="streak-modal-week">
          {stats.weekDays.map((d) => (
            <div key={d.key} className="streak-mini-col">
              <span className="streak-mini-lbl">{d.label}</span>
              <span
                className={`streak-mini-dot mono ${d.isDone ? 'is-done' : ''} ${
                  d.isScheduled && !d.isDone ? 'is-scheduled' : ''
                } ${d.isToday ? 'is-today' : ''}`}
              >
                {d.isDone ? (
                  <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />
                  </svg>
                ) : (
                  d.dayNum
                )}
              </span>
            </div>
          ))}
        </div>

        <button type="button" className="streak-claim-btn" onClick={onClaim}>
          Claim
        </button>
      </div>
    </div>
  );
};