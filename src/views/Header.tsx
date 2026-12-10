import React from 'react';
import { SoundMode, ThemeMode } from '@/models/types';

interface HeaderProps {
  theme: ThemeMode;
  soundMode: SoundMode;
  onOpenRules: () => void;
  onToggleTheme: () => void;
  onCycleSound: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  soundMode,
  onOpenRules,
  onToggleTheme,
  onCycleSound,
}) => {
  const isDark = theme === 'dark';
  const soundLabel =
    soundMode === 'voice' ? 'Voice + Beeps' : soundMode === 'beeps' ? 'Beeps Only' : 'Muted';

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand">
          <div className="brand-badge">
            <img src="./icon.svg" alt="" />
          </div>
          <div className="brand-text">
            <div className="brand-title">Home Gym ACSM Protocol</div>
            <div className="brand-sub">3&times;/Wk Full-Body &bull; 11 Muscle Groups</div>
          </div>
        </div>

        <div className="header-actions">
          <button type="button" className="hdr-btn" onClick={onOpenRules} aria-label="Open ACSM Rules">
            <svg fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            <span>Rules</span>
          </button>

          <button type="button" className="hdr-btn" onClick={onToggleTheme} aria-label="Toggle Night or Light Mode">
            {isDark ? (
              <svg fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="5" />
                <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72 1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
              </svg>
            ) : (
              <svg fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
            <span>{isDark ? 'Light' : 'Night'}</span>
          </button>

          <button type="button" className="hdr-btn" onClick={onCycleSound} aria-label="Toggle Sound Mode">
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