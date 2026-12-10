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
  onCloseModal,
}) => {
  if (!isOpen) return null;

  const ratio = duration > 0 ? Math.max(0, Math.min(1, secondsLeft / duration)) : 0;
  const timeStr = fmtTime(secondsLeft);

  return (
    <div
      className="modal-overlay modal-open"
      role="dialog"
      aria-modal="true"
      aria-label="ACSM Rest Timer"
      onClick={(e) => e.target === e.currentTarget && onCloseModal()}
    >
      <div className="modal-card">
        <div className="modal-header">
          <div className="modal-title">
            <span className="modal-dot" />
            <span>ACSM Rest Timer</span>
          </div>
          <button type="button" className="modal-close-btn" onClick={onCloseModal}>
            Minimize
          </button>
        </div>

        <div className="dial-wrap">
          <div className="dial-box">
            <svg width="176" height="176" viewBox="0 0 160 160">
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
                {isRunning ? 'Resting • Tap Minimize to browse' : '60–120s Recovery'}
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
          <button type="button" className="ctrl-sec-btn" onClick={onReset} aria-label="Reset Timer">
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
          >
            ▶ Form
          </a>
        </div>
      </div>
    </div>
  );
};