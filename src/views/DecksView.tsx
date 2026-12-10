import React from 'react';
import { DECKS } from '@/models/exercises';
import { DeckKey, Exercise } from '@/models/types';

interface DecksViewProps {
  activeDeck: DeckKey;
  sets: Record<string, boolean>;
  isExDone: (ex?: Exercise) => boolean;
  onSelectDeck: (deck: DeckKey) => void;
  onJumpToExercise: (deck: DeckKey, idx: number) => void;
}

export const DecksView: React.FC<DecksViewProps> = ({
  activeDeck,
  sets,
  isExDone,
  onSelectDeck,
  onJumpToExercise,
}) => {
  const items = DECKS[activeDeck];
  const doneA = DECKS.workoutA.filter(isExDone).length;
  const doneB = DECKS.workoutB.filter(isExDone).length;

  return (
    <div className="view-stack">
      <div className="view-intro">
        <h1 className="view-title">Exercise Directory</h1>
        <p className="view-sub">Tap any movement to launch it in the active workout player.</p>
      </div>

      <div className="deck-tabs" role="tablist" aria-label="Filter Exercise Deck">
        {(['warmup', 'workoutA', 'workoutB'] as DeckKey[]).map((dk) => (
          <button
            key={dk}
            type="button"
            role="tab"
            aria-selected={activeDeck === dk}
            className={`deck-tab ${activeDeck === dk ? 'active' : ''}`}
            onClick={() => onSelectDeck(dk)}
          >
            <span>{dk === 'warmup' ? 'Warm-Up' : dk === 'workoutA' ? 'Deck A' : 'Deck B'}</span>
            <span className="tab-badge mono">
              {dk === 'warmup'
                ? DECKS.warmup.length
                : dk === 'workoutA'
                ? `${doneA}/${DECKS.workoutA.length}`
                : `${doneB}/${DECKS.workoutB.length}`}
            </span>
          </button>
        ))}
      </div>

      <div className="directory-list">
        {items.map((ex, idx) => {
          const done = isExDone(ex);
          let completedSets = 0;
          if (ex.sets) {
            for (let s = 1; s <= ex.sets; s++) {
              if (sets[`${ex.id}-s${s}`]) completedSets++;
            }
          }

          return (
            <button
              key={ex.id}
              type="button"
              className={`dir-row ${done ? 'is-done' : ''}`}
              onClick={() => onJumpToExercise(activeDeck, idx)}
            >
              <span className="dir-num mono">
                {done ? '✓' : String(idx + 1).padStart(2, '0')}
              </span>
              <div className="dir-info">
                <div className="dir-title">{ex.title}</div>
                <div className="dir-meta">
                  <span>{ex.muscle}</span>
                  <span>&bull;</span>
                  <span className="mono">{ex.target}</span>
                </div>
              </div>
              <div className="dir-right">
                {ex.sets ? (
                  <span className="dir-set-badge mono">
                    {completedSets}/{ex.sets}
                  </span>
                ) : (
                  <span className="dir-set-badge mono">DRILL</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};