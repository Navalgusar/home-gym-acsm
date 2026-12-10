import React from 'react';
import { SoundMode, ThemeMode } from '@/models/types';

interface HeaderProps {
  theme: ThemeMode;
  soundMode: SoundMode;
  onCycleTheme: () => void;
  onCycleSound: () => void;
  onGoHome: () => void;
}

const THEME_LABELS: Record<ThemeMode, string> = {
  coral: 'Coral',
  light: 'Light',
  monotone: 'Mono',
};

export const Header: React.FC<HeaderProps> = ({
  theme,
  soundMode,
  onCycleTheme,
  onCycleSound,
  onGoHome,
}) => {
  const soundLabel =
    soundMode === 'voice' ? 'Voice' : soundMode === 'beeps' ? 'Beeps' : 'Muted';

  return (
    <header className="app-header">
      <div className="header-inner">
        <button type="button" className="brand" onClick={onGoHome} aria-label="Go to Cockpit">
          <div className="brand-badge">
            <img src="./icon.svg" alt="Home Gym ACSM Logo" />
          </div>
          <div className="brand-text">
            <div className="brand-title">Home Gym ACSM</div>
            <div className="brand-sub">3&times;/Wk Protocol &bull; 11 Muscle Groups</div>
          </div>
        </button>

        <div className="header-actions">
          <button
            type="button"
            className="hdr-btn"
            onClick={onCycleTheme}
            aria-label={`Switch theme, current: ${THEME_LABELS[theme]}`}
          >
            <span className={`theme-dot theme-dot-${theme}`} />
            <span>{THEME_LABELS[theme]}</span>
          </button>

          <button
            type="button"
            className="hdr-btn"
            onClick={onCycleSound}
            aria-label={`Audio mode: ${soundLabel}`}
          >
            {soundMode === 'muted' ? (
              <svg fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                {soundMode === 'voice' && <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />}
              </svg>
            )}
            <span className="hdr-btn-label">{soundLabel}</span>
          </button>
        </div>
      </div>
    </header>
  );
};