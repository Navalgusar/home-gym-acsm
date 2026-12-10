import React from 'react';
import { computeBmi } from '@/models/streak';
import { PresetAvatarId, SoundMode, ThemeMode, UserProfile } from '@/models/types';
import { AvatarBadge } from './AvatarBadge';

interface HeaderProps {
  theme: ThemeMode;
  soundMode: SoundMode;
  profile: UserProfile;
  avatarUrls: Record<PresetAvatarId, string | null>;
  onCycleTheme: () => void;
  onCycleSound: () => void;
  onOpenProfile: () => void;
}

const THEME_LABELS: Record<ThemeMode, string> = {
  coral: 'Coral',
  light: 'Light',
  monotone: 'Mono',
};

export const Header: React.FC<HeaderProps> = ({
  theme,
  soundMode,
  profile,
  avatarUrls,
  onCycleTheme,
  onCycleSound,
  onOpenProfile,
}) => {
  const soundLabel =
    soundMode === 'voice' ? 'Voice' : soundMode === 'beeps' ? 'Beeps' : 'Muted';

  const bmi = computeBmi(profile.weightKg, profile.heightCm);
  const metricParts: string[] = [];
  if (profile.weightKg) metricParts.push(`${profile.weightKg} kg`);
  if (profile.heightCm) metricParts.push(`${profile.heightCm} cm`);
  if (bmi) metricParts.push(`BMI ${bmi.value}`);

  return (
    <header className="app-header">
      <div className="header-inner">
        <button
          type="button"
          className="brand header-profile-btn"
          onClick={onOpenProfile}
          aria-label={profile.username ? `Edit profile for ${profile.username}` : 'Set up profile'}
        >
          <AvatarBadge
            avatarId={profile.avatarId}
            customAvatarDataUrl={profile.customAvatarDataUrl}
            avatarUrls={avatarUrls}
            size={40}
          />
          <div className="brand-text">
            <div className="brand-title">{profile.username || 'Set Up Profile'}</div>
            <div className="brand-sub mono">
              {metricParts.length > 0 ? metricParts.join(' • ') : 'Tap to edit profile'}
            </div>
          </div>
        </button>

        <div className="header-actions" data-tour="header-controls">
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