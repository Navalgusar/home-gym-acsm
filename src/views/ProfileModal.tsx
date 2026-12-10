import React, { useEffect, useRef, useState } from 'react';
import { AVATAR_PRESETS } from '@/models/avatars';
import { computeBmi } from '@/models/streak';
import { AvatarId, PresetAvatarId, UserProfile } from '@/models/types';
import { AvatarBadge } from './AvatarBadge';

interface ProfileModalProps {
  isOpen: boolean;
  profile: UserProfile;
  avatarUrls: Record<PresetAvatarId, string | null>;
  onSave: (patch: Partial<UserProfile>) => void;
  onDeleteAccount: () => void;
  onClose: () => void;
}

function resizeImageToDataUrl(file: File, maxSize = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.84));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function normalizeNonNegativeInput(value: string): string {
  return Number(value) < 0 ? '' : value;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  profile,
  avatarUrls,
  onSave,
  onDeleteAccount,
  onClose,
}) => {
  const [username, setUsername] = useState(profile.username);
  const [weightKg, setWeightKg] = useState(() => normalizeNonNegativeInput(profile.weightKg));
  const [heightCm, setHeightCm] = useState(() => normalizeNonNegativeInput(profile.heightCm));
  const [avatarId, setAvatarId] = useState<AvatarId>(profile.avatarId);
  const [customUrl, setCustomUrl] = useState<string | undefined>(profile.customAvatarDataUrl);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setUsername(profile.username);
    setWeightKg(normalizeNonNegativeInput(profile.weightKg));
    setHeightCm(normalizeNonNegativeInput(profile.heightCm));
    setAvatarId(profile.avatarId);
    setCustomUrl(profile.customAvatarDataUrl);
    setConfirmDelete(false);
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const bmi = computeBmi(weightKg, heightCm);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setCustomUrl(dataUrl);
      setAvatarId('custom');
    } catch {
      // Ignore unreadable image
    }
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      username: username.trim(),
      weightKg: weightKg.trim(),
      heightCm: heightCm.trim(),
      avatarId,
      customAvatarDataUrl: customUrl,
    });
    onClose();
  };

  return (
    <div
      className="modal-overlay modal-open"
      role="dialog"
      aria-modal="true"
      aria-label="Profile"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <form className="modal-card" onSubmit={handleSubmit}>
        <div className="modal-header">
          <div className="modal-title">
            <span className="modal-dot" />
            <span>Profile</span>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            Cancel
          </button>
        </div>

        <div className="profile-preview-row">
          <AvatarBadge
            avatarId={avatarId}
            customAvatarDataUrl={customUrl}
            avatarUrls={avatarUrls}
            size={64}
          />
          <div className="profile-preview-info">
            <div className="profile-preview-name">{username.trim() || 'Athlete'}</div>
            <div className="profile-preview-sub mono">
              {bmi ? `BMI ${bmi.value} (${bmi.label})` : 'Add weight & height to see BMI'}
            </div>
          </div>
        </div>

        <div className="field-group">
          <div className="field-label-row">
            <label className="field-label">Choose Avatar</label>
            <button
              type="button"
              className="link-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              + Custom Photo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleFileChange}
            />
          </div>

          <div className="avatar-picker-grid">
            {AVATAR_PRESETS.map((preset) => {
              const selected = avatarId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={`avatar-pick-btn ${selected ? 'is-selected' : ''}`}
                  onClick={() => setAvatarId(preset.id)}
                  aria-pressed={selected}
                >
                  <AvatarBadge avatarId={preset.id} avatarUrls={avatarUrls} size={44} />
                  <span className="avatar-pick-label">{preset.label}</span>
                </button>
              );
            })}
            {customUrl && (
              <button
                type="button"
                className={`avatar-pick-btn ${avatarId === 'custom' ? 'is-selected' : ''}`}
                onClick={() => setAvatarId('custom')}
                aria-pressed={avatarId === 'custom'}
              >
                <AvatarBadge
                  avatarId="custom"
                  customAvatarDataUrl={customUrl}
                  avatarUrls={avatarUrls}
                  size={44}
                />
                <span className="avatar-pick-label">Photo</span>
              </button>
            )}
          </div>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="prof-username">
            Name
          </label>
          <input
            id="prof-username"
            type="text"
            className="note-input"
            maxLength={32}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your name"
          />
        </div>

        <div className="field-two-col">
          <div className="field-group">
            <label className="field-label" htmlFor="prof-weight">
              Weight (kg)
            </label>
            <input
              id="prof-weight"
              type="number"
              inputMode="decimal"
              step="0.1"
              min="20"
              max="300"
              className="note-input mono"
              value={weightKg}
              onChange={(e) => setWeightKg(normalizeNonNegativeInput(e.target.value))}
              placeholder="65"
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="prof-height">
              Height (cm)
            </label>
            <input
              id="prof-height"
              type="number"
              inputMode="decimal"
              step="0.5"
              min="80"
              max="250"
              className="note-input mono"
              value={heightCm}
              onChange={(e) => setHeightCm(normalizeNonNegativeInput(e.target.value))}
              placeholder="172"
            />
          </div>
        </div>

        <button type="submit" className="primary-cta" style={{ width: '100%' }}>
          Save Profile
        </button>

        {confirmDelete ? (
          <div className="profile-delete-confirm" role="alert">
            <p>
              Delete your profile and all locally saved workout data? This cannot be undone.
            </p>
            <div className="profile-delete-actions">
              <button
                type="button"
                className="secondary-cta"
                onClick={() => setConfirmDelete(false)}
              >
                Keep Account
              </button>
              <button type="button" className="delete-account-btn" onClick={onDeleteAccount}>
                Delete Everything
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="profile-delete-trigger"
            onClick={() => setConfirmDelete(true)}
          >
            Delete Account
          </button>
        )}
      </form>
    </div>
  );
};