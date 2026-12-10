import React from 'react';
import { ROTATION_SLOTS } from '@/models/rotation';
import { RotationSlot } from '@/models/types';

interface RotationCardProps {
  isOpen: boolean;
  rotationDone: Record<string, boolean>;
  nextSlot: RotationSlot;
  onToggleOpen: () => void;
  onToggleSlot: (id: string) => void;
  onReset: () => void;
}

export const RotationCard: React.FC<RotationCardProps> = ({
  isOpen,
  rotationDone,
  nextSlot,
  onToggleOpen,
  onToggleSlot,
  onReset,
}) => {
  const doneCount = ROTATION_SLOTS.filter((s) => rotationDone[s.id]).length;

  return (
    <section className="card-box rotation-card">
      <div className="rotation-bar">
        <button
          type="button"
          className="rotation-summary-btn"
          aria-expanded={isOpen}
          onClick={onToggleOpen}
        >
          <span className="rotation-title">4-Week Rotation</span>
          <span className="rotation-count mono">{doneCount}/12 Done</span>
          <span className="today-badge mono">
            Today: W{nextSlot.week} {nextSlot.day} ({nextSlot.type})
          </span>
        </button>

        <button
          type="button"
          className="chevron-btn"
          onClick={onToggleOpen}
          aria-label="Expand or Minimize 4-Week Rotation"
        >
          <span>{isOpen ? 'Minimize' : 'Expand'}</span>
          <svg
            className={`chevron-icon ${isOpen ? 'rotated' : ''}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      {isOpen && (
        <div className="rotation-body open">
          <div className="weeks-grid">
            {[1, 2, 3, 4].map((w) => (
              <div key={w} className="week-col">
                <div className="week-label">Week {w}</div>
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
                        onClick={() => onToggleSlot(s.id)}
                      >
                        <span>{s.day}</span>
                        <span>{done ? `✓${s.type}` : s.type}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="rotation-footer">
            <span className="rotation-hint">Tap any Mon / Wed / Fri session to check off</span>
            <button type="button" className="text-action-btn" onClick={onReset}>
              Reset Schedule
            </button>
          </div>
        </div>
      )}
    </section>
  );
};