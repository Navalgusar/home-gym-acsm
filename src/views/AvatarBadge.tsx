import React from 'react';
import { AVATAR_PRESETS } from '@/models/avatars';
import { AvatarId, PresetAvatarId } from '@/models/types';

interface AvatarBadgeProps {
  avatarId: AvatarId;
  customAvatarDataUrl?: string;
  avatarUrls: Record<PresetAvatarId, string | null>;
  size?: number;
}

function renderPresetSvg(id: PresetAvatarId, fg: string) {
  switch (id) {
    case 'avatar1': // Barbell
      return (
        <svg viewBox="0 0 64 64" width="66%" height="66%" fill={fg}>
          <rect x="8" y="21" width="5" height="22" rx="2.5" />
          <rect x="15" y="17" width="6" height="30" rx="3" />
          <rect x="21" y="29" width="22" height="6" rx="2" />
          <rect x="43" y="17" width="6" height="30" rx="3" />
          <rect x="51" y="21" width="5" height="22" rx="2.5" />
        </svg>
      );
    case 'avatar2': // Lightning Bolt
      return (
        <svg viewBox="0 0 24 24" width="58%" height="58%" fill={fg}>
          <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />
        </svg>
      );
    case 'avatar3': // Mountain Apex
      return (
        <svg viewBox="0 0 24 24" width="60%" height="60%" fill="none" stroke={fg} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m3 19 6.5-11 4.5 7 3-4.5L21 19H3Z" />
        </svg>
      );
    case 'avatar4': // Shield Crest
      return (
        <svg viewBox="0 0 24 24" width="58%" height="58%" fill="none" stroke={fg} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      );
    case 'avatar5': // Flame
      return (
        <svg viewBox="0 0 24 24" width="58%" height="58%" fill={fg}>
          <path d="M12 2c.6 3.6-2 5.7-2 8.5 0 1.4 1 2.5 2.4 2.5 1.8 0 2.9-1.7 2.6-3.7 2.4 1.6 4 4.1 4 6.9A7 7 0 0 1 5 16.2C5 11.4 8.2 7 12 2Z" />
        </svg>
      );
    case 'avatar6': // A/B Monogram
      return (
        <span style={{ color: fg, fontWeight: 900, fontSize: '42%', letterSpacing: '0.04em' }}>
          A/B
        </span>
      );
  }
}

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({
  avatarId,
  customAvatarDataUrl,
  avatarUrls,
  size = 40,
}) => {
  if (avatarId === 'custom' && customAvatarDataUrl) {
    return (
      <span className="avatar-badge" style={{ width: size, height: size }}>
        <img src={customAvatarDataUrl} alt="Profile avatar" />
      </span>
    );
  }

  const preset = AVATAR_PRESETS.find((p) => p.id === avatarId) || AVATAR_PRESETS[0];
  const fileUrl = avatarUrls[preset.id];

  return (
    <span
      className="avatar-badge"
      style={{
        width: size,
        height: size,
        backgroundColor: preset.bg,
        fontSize: size,
      }}
    >
      {fileUrl ? (
        <img src={fileUrl} alt={preset.label} />
      ) : (
        renderPresetSvg(preset.id, preset.fg)
      )}
    </span>
  );
};