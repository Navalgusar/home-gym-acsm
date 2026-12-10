import React from 'react';
import { ROTATION_SLOTS } from '@/models/rotation';
import { DeckKey, RotationSlot } from '@/models/types';

interface ScheduleViewProps {
  rotationDone: Record<string, boolean>;
  nextSlot: RotationSlot;
  onToggleSlot: (id: string) => void;
  onReset: () => void;
  onStartScheduled: (deck: DeckKey) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  rotationDone,
  nextSlot,
  onToggleSlot,
  onReset,
  onStartScheduled,
}) => {
  const doneCount = ROTATION_SLOTS.filter((s) => rotationDone[s.id]).length;
  const pct = Math.round((doneCount / ROTATION_SLOTS.length) * 100);
  const circ = 2 * Math.PI * 34;

  return (
    <div className="view-stack">
      <div className="view-intro">
        <h1 className="view-title">4-Week Rotation</h1>
        <p className="view-sub">Alternating A/B/A &mdash; B/A/B full-body schedule (Mon / Wed / Fri).</p>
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
              {ROTATION_SLOTS.filter((s) => s.week === w).map((s) => {
                const done = !!rotationDone[s.id];
                const isNext = !done && s.id === nextSlot.id;
                const cls = done ? 'slot-btn is-done' : isNext ? 'slot-btn is-next' : 'slot-btn';
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`${cls} mono`}
                    aria-pressed={done}
                    onClick={() => onToggleSlot(s.id)}
                  >
                    <span className="slot-day">{s.day}</span>
                    <span className="slot-type">{done ? `✓ ${s.type}` : `Deck ${s.type}`}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="schedule-footer">
        <span className="rotation-hint">Tap any day to mark complete or uncheck.</span>
        <button type="button" className="tool-btn" onClick={onReset}>
          Reset 4-Week Schedule
        </button>
      </div>
    </div>
  );
};