import React, { useState } from 'react';
import { AVATAR_PRESETS } from '@/models/avatars';
import { ALL_WEEKDAYS, WEEKDAY_LABELS } from '@/models/rotation';
import { areDaysAdjacent, canSelectWorkoutDay, computeBmi } from '@/models/streak';
import { AvatarId, PresetAvatarId, UserProfile, WeekdayIndex } from '@/models/types';
import { AvatarBadge } from './AvatarBadge';

interface OnboardingWizardProps {
  isOpen: boolean;
  initialProfile: UserProfile;
  avatarUrls: Record<PresetAvatarId, string | null>;
  onSaveProfile: (profile: Partial<UserProfile>) => void;
  onCompleteSetup: (workoutDays: WeekdayIndex[]) => void;
}

function normalizeNonNegativeInput(value: string): string {
  return Number(value) < 0 ? '' : value;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  isOpen,
  initialProfile,
  avatarUrls,
  onSaveProfile,
  onCompleteSetup,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState(initialProfile.username);
  const [weightKg, setWeightKg] = useState(() => normalizeNonNegativeInput(initialProfile.weightKg));
  const [heightCm, setHeightCm] = useState(() => normalizeNonNegativeInput(initialProfile.heightCm));
  const [avatarId, setAvatarId] = useState<AvatarId>(initialProfile.avatarId);
  const [draftDays, setDraftDays] = useState<WeekdayIndex[]>([]);

  if (!isOpen) return null;

  const bmi = computeBmi(weightKg, heightCm);

  const handleToggleDay = (day: WeekdayIndex) => {
    if (draftDays.includes(day)) {
      setDraftDays((prev) => prev.filter((selectedDay) => selectedDay !== day));
      return;
    }
    if (!canSelectWorkoutDay(draftDays, day)) return;
    const nextDays = [...draftDays, day].sort((a, b) => a - b);
    setDraftDays(nextDays);
    if (nextDays.length === 3) onCompleteSetup(nextDays);
  };

  const saveProfile = () => {
    if (!username.trim()) return;
    onSaveProfile({
      username: username.trim(),
      weightKg: weightKg.trim(),
      heightCm: heightCm.trim(),
      avatarId,
    });
    setStep(2);
  };

  return (
    <div className="modal-overlay modal-open" role="dialog" aria-modal="true" aria-label="Welcome Setup">
      <div className="modal-card">
        <div className="modal-header">
          <div className="modal-title">
            <span className="modal-dot" />
            <span>Step {step} of 2 &bull; {step === 1 ? 'Create Profile' : 'Pick 3 Workout Days'}</span>
          </div>
          <span className="days-count-pill mono">{step}/2</span>
        </div>

        {step === 1 ? (
          <>
            <p className="view-sub">
              Welcome to Home Gym ACSM. Set up your local athlete profile. Your data stays on this device.
            </p>

            <div className="profile-preview-row">
              <AvatarBadge
                avatarId={avatarId}
                avatarUrls={avatarUrls}
                size={56}
              />
              <div className="profile-preview-info">
                <div className="profile-preview-name">{username.trim() || 'Athlete'}</div>
                <div className="profile-preview-sub mono">
                  {bmi ? `BMI ${bmi.value} (${bmi.label})` : 'Weight & height are optional'}
                </div>
              </div>
            </div>

            <div className="avatar-picker-grid">
              {AVATAR_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={avatarId === preset.id}
                  className={`avatar-pick-btn ${avatarId === preset.id ? 'is-selected' : ''}`}
                  onClick={() => setAvatarId(preset.id)}
                >
                  <AvatarBadge avatarId={preset.id} avatarUrls={avatarUrls} size={40} />
                  <span className="avatar-pick-label">{preset.label}</span>
                </button>
              ))}
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="onb-name">Your Name</label>
              <input
                id="onb-name"
                type="text"
                className="note-input"
                maxLength={32}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="e.g., Alex"
                autoFocus
              />
            </div>

            <div className="field-two-col">
              <div className="field-group">
                <label className="field-label" htmlFor="onb-weight">Weight (kg)</label>
                <input
                  id="onb-weight"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  className="note-input mono"
                  value={weightKg}
                  onChange={(event) => setWeightKg(normalizeNonNegativeInput(event.target.value))}
                  placeholder="65"
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="onb-height">Height (cm)</label>
                <input
                  id="onb-height"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  className="note-input mono"
                  value={heightCm}
                  onChange={(event) => setHeightCm(normalizeNonNegativeInput(event.target.value))}
                  placeholder="172"
                />
              </div>
            </div>

            <button
              type="button"
              className="primary-cta"
              style={{ width: '100%' }}
              disabled={!username.trim()}
              onClick={saveProfile}
            >
              Next: Pick Workout Days &rarr;
            </button>
          </>
        ) : (
          <>
            <p className="view-sub">
              Choose <strong>3 days per week</strong> to train. Leave at least one rest day between workouts.
            </p>

            <div className="days-picker-grid">
              {ALL_WEEKDAYS.map((day) => {
                const selected = draftDays.includes(day);
                const adjacentBlocked = !selected && draftDays.some((selectedDay) => areDaysAdjacent(selectedDay, day));
                const maxReached = !selected && draftDays.length >= 3;
                const disabled = !selected && (adjacentBlocked || maxReached);

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={disabled}
                    aria-pressed={selected}
                    className={`day-pick-btn ${selected ? 'is-selected' : ''} ${
                      adjacentBlocked ? 'is-rest-locked' : ''
                    }`}
                    onClick={() => handleToggleDay(day)}
                  >
                    <span className="day-pick-name">{WEEKDAY_LABELS[day]}</span>
                    <span className="day-pick-tag mono">
                      {selected ? 'WORK' : adjacentBlocked ? 'REST' : 'OPEN'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="days-picker-hint">
              {draftDays.length < 3
                ? `Select ${3 - draftDays.length} more ${3 - draftDays.length === 1 ? 'day' : 'days'} (e.g., Mon · Wed · Fri)`
                : 'Opening the app tour...'}
            </div>

            <button type="button" className="secondary-cta" onClick={() => setStep(1)}>
              &larr; Back to Profile
            </button>
          </>
        )}
      </div>
    </div>
  );
};