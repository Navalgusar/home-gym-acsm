import React from 'react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay modal-open"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-card">
        <div className="modal-header">
          <div className="modal-title">
            <span className="modal-dot" />
            <span>4 ACSM Execution Rules</span>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            ✕ Close
          </button>
        </div>

        <div className="rules-grid">
          <div className="rule-item">
            <h4>1. Effort: 0–2 Reps Short of Failure</h4>
            <p>
              With light home loads (bodyweight &amp; 3–5 kg dumbbells), train close to momentary
              muscular failure to recruit full motor units.
            </p>
          </div>
          <div className="rule-item">
            <h4>2. Rest: 60–120 Seconds Between Sets</h4>
            <p>
              Use 60–90s for isolation moves and 90–120s for compound lifts (pull-ups, push-ups,
              split squats) to maintain high rep quality.
            </p>
          </div>
          <div className="rule-item">
            <h4>3. Tempo: Controlled 3-1-1</h4>
            <p>
              Take 3 seconds to lower the weight, pause 1 second at the stretch, and lift
              explosively in 1 second (under 8 seconds per rep).
            </p>
          </div>
          <div className="rule-item">
            <h4>4. Progressive Overload: +1–2 Reps Weekly</h4>
            <p>
              Add 1–2 reps per set each week across your A/B/A — B/A/B schedule so all 11 muscle
              groups grow steadily.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};