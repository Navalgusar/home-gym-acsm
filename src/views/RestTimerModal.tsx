import React from 'react';
import { Exercise } from '@/models/types';

interface RestTimerModalProps {
  duration: number;
  secondsLeft: number;
  isRunning: boolean;
  isOpen: boolean;
  upNextEx: Exercise;
  onToggle: () => void;
  onReset: () => void;
  onSelectPreset: (sec: number) => void;
  onAdjust: (delta: number) => void;
  onOpenModal: () => void;
  onCloseModal: () => void;
}

function fmtTime(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export const RestTimerModal: React.FC<RestTimerModalProps> = ({
  duration,
  secondsLeft,
  isRunning,
  isOpen,
  upNextEx,
  onToggle,
  onReset,
  onSelectPreset,
  onAdjust,
  onOpenModal,
  onCloseModal,
}) => {
  const ratio = duration > 0 ? Math.max(0, Math.min(1, secondsLeft / duration)) : 0;
  const timeStr = fmtTime(secondsLeft);

  return (
    <>
      {/* Floating Bottom-Right Mini-Pill */}
      <div className={`timer-pill-wrap ${isOpen ? 'hidden-float' : ''}`}>
        <div className="timer-pill">
          <button
            type="button"
            className="timer-pill-expand"
            onClick={onOpenModal}
            aria-label="Expand Rest Timer"
          >
            <div style={{ position: 'relative', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="32" height="32" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="3" />
                <circle
                  className="ring-circle"
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="#da6556"
                  strokeWidth="3"
                  strokeDasharray="94.25"
                  strokeDashoffset={94.25 * (1 - ratio)}
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <span className="timer-pill-time mono">{timeStr}</span>
              <span className="timer-pill-sub">Rest Timer</span>
            </div>
          </button>
          <div className="timer-pill-btns">
            <button type="button" className="pill-start-btn" onClick={onToggle}>
              {isRunning ? 'Pause' : 'Start'}
            </button>
            <button type="button" className="pill-add-btn" onClick={() => onAdjust(15)}>
              +15s
            </button>
          </div>
        </div>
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
                <span>ACSM Rest Timer</span>
              </div>
              <button type="button" className="modal-close-btn" onClick={onCloseModal}>
                Minimize &amp; Browse
              </button>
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
                    stroke="var(--accent)"
                    strokeWidth="10"
                    strokeDasharray="439.82"
                    strokeDashoffset={439.82 * (1 - ratio)}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="dial-center">
                  <span className="dial-big mono">{timeStr}</span>
                  <span className="dial-sub">
                    {isRunning ? 'Resting • Minimize to browse' : '60–120s Recovery'}
                  </span>
                </div>
              </div>
            </div>

            <div className="preset-row">
              {[60, 90, 120].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  className={`preset-btn ${duration === sec ? 'active' : ''}`}
                  onClick={() => onSelectPreset(sec)}
                >
                  {sec}s
                </button>
              ))}
            </div>

            <div className="ctrl-row">
              <button type="button" className="ctrl-sec-btn" onClick={() => onAdjust(-15)}>
                -15s
              </button>
              <button type="button" className="ctrl-main-btn" onClick={onToggle}>
                {isRunning ? 'Pause Rest' : 'Start Rest'}
              </button>
              <button type="button" className="ctrl-sec-btn" onClick={() => onAdjust(15)}>
                +15s
              </button>
              <button type="button" className="ctrl-sec-btn" onClick={onReset} title="Reset">
                ↺
              </button>
            </div>

            <div className="upnext-box">
              <div className="upnext-info">
                <div className="upnext-tag">Up Next</div>
                <div className="upnext-title">
                  #{upNextEx.num} {upNextEx.title}
                </div>
                <div className="upnext-meta mono">{upNextEx.target}</div>
              </div>
              <a
                href={upNextEx.url}
                target="_blank"
                rel="noopener noreferrer"
                className="yt-btn"
                style={{ padding: '7px 11px', fontSize: 11 }}
              >
                ▶ Form
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};