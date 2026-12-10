import React from 'react';
import { DECKS } from '@/models/exercises';
import { ROTATION_SLOTS } from '@/models/rotation';
import { DeckKey, Exercise, NavTab, RotationSlot, TempoKey } from '@/models/types';

interface CockpitViewProps {
  nextSlot: RotationSlot;
  rotationDone: Record<string, boolean>;
  sets: Record<string, boolean>;
  isExDone: (ex?: Exercise) => boolean;
  tempoKey: TempoKey;
  onStartDeck: (deck: DeckKey, idx?: number) => void;
  onOpenRest: () => void;
  onOpenPacer: () => void;
  onNavigate: (tab: NavTab) => void;
}

function HaloGauge({
  value,
  label,
  ratio,
}: {
  value: string;
  label: string;
  ratio: number;
}) {
  const clamped = Math.max(0, Math.min(1, ratio));
  const circ = 2 * Math.PI * 26;
  return (
    <div className="halo-gauge">
      <div className="halo-ring-box">
        <svg width="64" height="64" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="none" stroke="var(--border-color)" strokeWidth="5" />
          <circle
            className="ring-circle"
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="5"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - clamped)}
            strokeLinecap="round"
          />
        </svg>
        <span className="halo-val mono">{value}</span>
      </div>
      <span className="halo-lbl">{label}</span>
    </div>
  );
}

export const CockpitView: React.FC<CockpitViewProps> = ({
  nextSlot,
  rotationDone,
  sets,
  isExDone,
  tempoKey,
  onStartDeck,
  onOpenRest,
  onOpenPacer,
  onNavigate,
}) => {
  const doneSessions = ROTATION_SLOTS.filter((s) => rotationDone[s.id]).length;
  const scheduledDeck: DeckKey = nextSlot.type === 'B' ? 'workoutB' : 'workoutA';

  const countDeckSets = (dk: 'workoutA' | 'workoutB') => {
    let total = 0;
    let done = 0;
    DECKS[dk].forEach((ex) => {
      const n = ex.sets || 0;
      total += n;
      for (let i = 1; i <= n; i++) {
        if (sets[`${ex.id}-s${i}`]) done++;
      }
    });
    return { done, total };
  };

  const setsA = countDeckSets('workoutA');
  const setsB = countDeckSets('workoutB');
  const todayStats = scheduledDeck === 'workoutA' ? setsA : setsB;
  const todayPct = todayStats.total > 0 ? Math.round((todayStats.done / todayStats.total) * 100) : 0;

  const doneExA = DECKS.workoutA.filter(isExDone).length;
  const doneExB = DECKS.workoutB.filter(isExDone).length;

  return (
    <div className="view-stack">
      {/* Folder-style Cockpit Hero Card */}
      <section className="cockpit-hero">
        <div className="folder-tab-row">
          <div className="folder-tab-active">
            <span className="folder-dot" />
            <span>Today&rsquo;s Protocol</span>
          </div>
          <div className="folder-tab-meta mono">
            W{nextSlot.week} &bull; {nextSlot.day} &bull; Deck {nextSlot.type}
          </div>
        </div>

        <div className="cockpit-hero-body">
          <div className="cockpit-hero-head">
            <div>
              <h1 className="cockpit-title">
                Workout {nextSlot.type} Session
              </h1>
              <p className="cockpit-sub">
                Start with 5-drill mobility warm-up, then hit {DECKS[scheduledDeck].length} strength movements.
              </p>
            </div>
          </div>

          <div className="halo-row">
            <HaloGauge
              value={`${doneSessions}/12`}
              label="4-Wk Plan"
              ratio={doneSessions / 12}
            />
            <HaloGauge
              value={`${todayPct}%`}
              label={`Deck ${nextSlot.type}`}
              ratio={todayPct / 100}
            />
            <HaloGauge
              value={tempoKey}
              label="Tempo"
              ratio={0.78}
            />
          </div>

          <div className="cockpit-cta-row">
            <button
              type="button"
              className="primary-cta"
              onClick={() => onStartDeck('warmup', 0)}
            >
              Start Warm-Up &rarr;
            </button>
            <button
              type="button"
              className="secondary-cta"
              onClick={() => onStartDeck(scheduledDeck)}
            >
              Jump to Deck {nextSlot.type}
            </button>
          </div>
        </div>
      </section>

      {/* Workout A / B Asymmetric Bento Pair */}
      <section className="section-block">
        <div className="section-head">
          <h2 className="section-label">Strength Decks</h2>
          <button type="button" className="link-btn" onClick={() => onNavigate('decks')}>
            View All 24 &rarr;
          </button>
        </div>

        <div className="bento-two-col">
          <button
            type="button"
            className={`deck-bento-card ${scheduledDeck === 'workoutA' ? 'is-featured' : ''}`}
            onClick={() => onStartDeck('workoutA')}
          >
            <div className="deck-bento-top">
              <span className="deck-pill mono">DECK A</span>
              {scheduledDeck === 'workoutA' && <span className="next-chip">UP NEXT</span>}
            </div>
            <div className="deck-bento-title">Workout A</div>
            <div className="deck-bento-meta">
              {DECKS.workoutA.length} exercises &bull; {setsA.done}/{setsA.total} sets
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${Math.round((setsA.done / setsA.total) * 100)}%` }}
              />
            </div>
            <div className="deck-bento-foot mono">
              {doneExA}/{DECKS.workoutA.length} complete
            </div>
          </button>

          <button
            type="button"
            className={`deck-bento-card ${scheduledDeck === 'workoutB' ? 'is-featured' : ''}`}
            onClick={() => onStartDeck('workoutB')}
          >
            <div className="deck-bento-top">
              <span className="deck-pill mono">DECK B</span>
              {scheduledDeck === 'workoutB' && <span className="next-chip">UP NEXT</span>}
            </div>
            <div className="deck-bento-title">Workout B</div>
            <div className="deck-bento-meta">
              {DECKS.workoutB.length} exercises &bull; {setsB.done}/{setsB.total} sets
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${Math.round((setsB.done / setsB.total) * 100)}%` }}
              />
            </div>
            <div className="deck-bento-foot mono">
              {doneExB}/{DECKS.workoutB.length} complete
            </div>
          </button>
        </div>

        <button
          type="button"
          className="warmup-banner"
          onClick={() => onStartDeck('warmup', 0)}
        >
          <div>
            <div className="warmup-banner-title">Dynamic Warm-Up Deck</div>
            <div className="warmup-banner-sub">5 joint-prep &amp; activation drills (~5 min)</div>
          </div>
          <span className="warmup-go mono">OPEN &rarr;</span>
        </button>
      </section>

      {/* Quick Tools Grid */}
      <section className="section-block">
        <div className="section-head">
          <h2 className="section-label">Quick Tools</h2>
        </div>
        <div className="quick-tools-grid">
          <button type="button" className="quick-tile" onClick={onOpenRest}>
            <span className="quick-icon">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <circle cx="12" cy="13" r="8" />
                <path d="M12 9v4l2.5 2.5M9 2h6" />
              </svg>
            </span>
            <span className="quick-label">Rest Timer</span>
          </button>

          <button type="button" className="quick-tile" onClick={onOpenPacer}>
            <span className="quick-icon">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path d="M6 19 9.5 5h5L18 19H6Z" />
                <path d="m12 15 4.5-6.5" />
              </svg>
            </span>
            <span className="quick-label">Tempo {tempoKey}</span>
          </button>

          <button type="button" className="quick-tile" onClick={() => onNavigate('schedule')}>
            <span className="quick-icon">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            </span>
            <span className="quick-label">4-Wk Plan</span>
          </button>

          <button type="button" className="quick-tile" onClick={() => onNavigate('rules')}>
            <span className="quick-icon">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
              </svg>
            </span>
            <span className="quick-label">ACSM Rules</span>
          </button>
        </div>
      </section>
    </div>
  );
};