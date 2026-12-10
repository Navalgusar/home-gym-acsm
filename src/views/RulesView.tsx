import React from 'react';
import { SoundMode, ThemeMode } from '@/models/types';

interface RulesViewProps {
  theme: ThemeMode;
  soundMode: SoundMode;
  onSelectTheme: (theme: ThemeMode) => void;
  onSelectSound: (mode: SoundMode) => void;
  onReplayTour?: () => void;
}

const RULES = [
  {
    num: '01',
    title: 'Effort: 0–2 Reps Short of Failure',
    desc: 'With light home loads (bodyweight & 3–5 kg dumbbells), train close to momentary muscular failure to recruit full motor units.',
  },
  {
    num: '02',
    title: 'Rest: 60–120 Seconds Between Sets',
    desc: 'Use 60–90s for isolation moves and 90–120s for compound lifts (pull-ups, push-ups, split squats) to maintain rep quality.',
  },
  {
    num: '03',
    title: 'Tempo: Controlled 3-1-1',
    desc: 'Take 3 seconds to lower, pause 1 second at the stretch, and lift explosively in 1 second (under 8 seconds per rep).',
  },
  {
    num: '04',
    title: 'Progressive Overload: +1–2 Reps Weekly',
    desc: 'Add 1–2 reps per set each week across your A/B/A — B/A/B schedule so all 11 muscle groups progress steadily.',
  },
];

export const RulesView: React.FC<RulesViewProps> = ({
  theme,
  soundMode,
  onSelectTheme,
  onSelectSound,
  onReplayTour,
}) => {
  return (
    <div className="view-stack">
      <div className="view-intro">
        <h1 className="view-title">ACSM Rules &amp; Preferences</h1>
        <p className="view-sub">Execution standards and cockpit appearance settings.</p>
      </div>

      <section className="card-box pref-card">
        <div className="module-label">Cockpit Theme</div>
        <div className="pref-segment">
          {(
            [
              { id: 'coral', label: 'Obsidian Coral' },
              { id: 'light', label: 'Warm Light' },
              { id: 'monotone', label: 'Monotone' },
            ] as { id: ThemeMode; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              className={`pref-btn ${theme === t.id ? 'active' : ''}`}
              onClick={() => onSelectTheme(t.id)}
            >
              <span className={`theme-dot theme-dot-${t.id}`} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className="module-label" style={{ marginTop: 12 }}>Audio Feedback</div>
        <div className="pref-segment">
          {(
            [
              { id: 'voice', label: 'Voice + Beeps' },
              { id: 'beeps', label: 'Beeps Only' },
              { id: 'muted', label: 'Muted' },
            ] as { id: SoundMode; label: string }[]
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              className={`pref-btn ${soundMode === s.id ? 'active' : ''}`}
              onClick={() => onSelectSound(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        {onReplayTour && (
          <button
            type="button"
            className="secondary-cta"
            style={{ marginTop: 12, width: '100%' }}
            onClick={onReplayTour}
          >
            Replay App Walkthrough
          </button>
        )}
      </section>

      <div className="rules-grid">
        {RULES.map((r) => (
          <div key={r.num} className="rule-item">
            <div className="rule-head">
              <span className="rule-num mono">{r.num}</span>
              <h4>{r.title}</h4>
            </div>
            <p>{r.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};