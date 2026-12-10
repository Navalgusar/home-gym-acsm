import React from 'react';
import { Exercise, TempoKey, TempoPhase } from '@/models/types';

interface TempoPacerModalProps {
  tempoKey: TempoKey;
  phases: TempoPhase[];
  activePhase: TempoPhase | null;
  stepIdx: number;
  reps: number;
  isRunning: boolean;
  isOpen: boolean;
  exercise: Exercise;
  onToggle: () => void;
  onReset: () => void;
  onSelectTempo: (key: TempoKey) => void;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onFinishSet: () => void;
}

export const TempoPacerModal: React.FC<TempoPacerModalProps> = ({
  tempoKey,
  phases,
  activePhase,
  stepIdx,
  reps,
  isRunning,
  isOpen,
  exercise,
  onToggle,
  onReset,
  onSelectTempo,
  onOpenModal,
  onCloseModal,
  onFinishSet,
}) => {
  const progress = isRunning && activePhase ? (stepIdx + 1) / phases.length : 1;
  const ringColor = isRunning && activePhase ? activePhase.c : 'var(--accent)';

  return (
    <>
      {/* Floating Bottom-Left 56px Circle FAB */}
      <div className={`pacer-fab-wrap ${isOpen ? 'hidden-float' : ''}`}>
        <button
          type="button"
          className="pacer-fab"
          onClick={onOpenModal}
          aria-label="Open Tempo Rep Pacer"
          title="Tempo Rep Pacer"
        >
          <svg width="48" height="48" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="3.2" />
            <circle
              className="ring-circle"
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke={isRunning && activePhase ? activePhase.c : '#da6556'}
              strokeWidth="3.2"
              strokeDasharray="125.66"
              strokeDashoffset={isRunning && activePhase ? 125.66 * (1 - progress) : 0}
              strokeLinecap="round"
            />
          </svg>

          {isRunning && activePhase ? (
            <div className="pacer-fab-readout">
              <span className="pacer-fab-rep mono">R{reps}</span>
              <span className="pacer-fab-phase mono">{activePhase.s}</span>
            </div>
          ) : (
            <div className="pacer-fab-readout">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M6 19 9.5 5h5L18 19H6Z" />
                <path d="m12 15 4.5-6.5" />
                <circle cx="12" cy="15" r="1.2" fill="currentColor" />
              </svg>
            </div>
          )}
        </button>
      </div>

      {/* Mid-Screen Modal */}
      {isOpen && (
        <div
          className="modal-overlay modal-open"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && onCloseModal()}
        >
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-title">
                <span className="modal-dot" />
                <span>Tempo Rep Pacer</span>
              </div>
              <button type="button" className="modal-close-btn" onClick={onCloseModal}>
                Minimize
              </button>
            </div>

            <div className="upnext-box" style={{ padding: '10px 12px' }}>
              <div className="upnext-info">
                <div className="upnext-title">{exercise.title}</div>
                <div className="upnext-meta mono">{exercise.target}</div>
              </div>
            </div>

            <div className="dial-wrap">
              <div className="dial-box">
                <svg width="170" height="170" viewBox="0 0 160 160">
                  <circle cx="80" cy="80" r="70" fill="none" stroke="var(--border-color)" strokeWidth="10" />
                  <circle
                    className="ring-circle"
                    cx="80"
                    cy="80"
                    r="70"
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="10"
                    strokeDasharray="439.82"
                    strokeDashoffset={isRunning && activePhase ? 439.82 * (1 - progress) : 0}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="dial-center">
                  <span className="dial-big mono" style={{ fontSize: 32 }}>
                    Rep {reps}
                  </span>
                  <span
                    className="phase-pill-badge mono"
                    style={
                      isRunning && activePhase
                        ? { backgroundColor: activePhase.c, color: '#fff' }
                        : undefined
                    }
                  >
                    {isRunning && activePhase ? activePhase.l : reps > 0 ? 'PAUSED' : 'READY'}
                  </span>
                </div>
              </div>
            </div>

            <div
              className="phase-blocks"
              style={{ gridTemplateColumns: `repeat(${phases.length}, 1fr)` }}
            >
              {phases.map((p, i) => (
                <div key={p.s} className={`phase-block mono ${i === stepIdx ? 'active' : ''}`}>
                  {p.s}
                </div>
              ))}
            </div>

            <div className="preset-row">
              {(['3-1-1', '2-0-1', '4-1-1'] as TempoKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`preset-btn ${tempoKey === key ? 'active' : ''}`}
                  onClick={() => onSelectTempo(key)}
                >
                  {key === '3-1-1' ? '3-1-1 ACSM' : key}
                </button>
              ))}
            </div>

            <div className="ctrl-row">
              <button type="button" className="ctrl-main-btn" onClick={onToggle}>
                {isRunning ? 'Pause Pacer' : 'Start Pacer'}
              </button>
              <button type="button" className="ctrl-sec-btn" onClick={onReset}>
                Reset
              </button>
            </div>

            <button
              type="button"
              className="success-cta"
              style={{ width: '100%', padding: 12 }}
              onClick={onFinishSet}
            >
              ✓ Done Set &rarr; Start Rest
            </button>
          </div>
        </div>
      )}
    </>
  );
};