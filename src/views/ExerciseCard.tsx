import React from 'react';
import { DeckKey, Exercise, RotationSlot, SheetKey } from '@/models/types';
import { AnatomyIllustration } from './AnatomyIllustration';

interface ExerciseCardProps {
  exercise: Exercise;
  index: number;
  total: number;
  deckKey: DeckKey;
  direction: 'next' | 'prev' | '';
  sets: Record<string, boolean>;
  note: string;
  sheetUrls: Record<SheetKey, string | null>;
  nextSlot: RotationSlot;
  onToggleSet: (setKey: string, checked: boolean) => void;
  onUpdateNote: (text: string) => void;
  onOpenPacer: () => void;
  onOpenRest: () => void;
  onJumpDeck: (deck: DeckKey) => void;
  onLogWorkout: () => void;
  onResetWorkout: () => void;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  index,
  total,
  deckKey,
  direction,
  sets,
  note,
  sheetUrls,
  nextSlot,
  onToggleSet,
  onUpdateNote,
  onOpenPacer,
  onOpenRest,
  onJumpDeck,
  onLogWorkout,
  onResetWorkout,
}) => {
  const isWarmup = deckKey === 'warmup';
  const isLast = index === total - 1;
  const animClass = direction === 'next' ? 'anim-next' : direction === 'prev' ? 'anim-prev' : '';
  const targetDeck: DeckKey = nextSlot.type === 'B' ? 'workoutB' : 'workoutA';

  return (
    <article key={`${exercise.id}-${index}`} className={`exercise-card ${animClass}`}>
      <div className="card-meta-row">
        <div className="badge-group">
          <span className="badge badge-index mono">
            {isWarmup ? 'Drill' : 'Exercise'} {index + 1} / {total}
          </span>
          <span className="badge badge-muscle">{exercise.muscle}</span>
        </div>
        <span className="badge badge-equip">{exercise.equip}</span>
      </div>

      <div className="card-header-row">
        <div>
          <h2 className="ex-title">{exercise.title}</h2>
          <div className="ex-target mono">{exercise.target}</div>
        </div>
        <a href={exercise.url} target="_blank" rel="noopener noreferrer" className="yt-btn">
          <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
          <span>Watch Form on YouTube</span>
        </a>
      </div>

      <AnatomyIllustration exercise={exercise} sheetUrls={sheetUrls} />

      <div className="cues-box">
        <div className="cue-line cue-form">
          <strong>Form:</strong> <span>{exercise.cues}</span>
        </div>
        <div className="cue-line cue-breath">
          <strong>Breathing:</strong> <span>{exercise.breath}</span>
        </div>
        <div className="cue-line cue-warn">
          <strong>Precautions:</strong> <span>{exercise.warn}</span>
        </div>
      </div>

      {!isWarmup && exercise.sets ? (
        <div className="tracker-section">
          <div className="tracker-top">
            <div className="set-list">
              {Array.from({ length: exercise.sets }, (_, i) => {
                const k = `${exercise.id}-s${i + 1}`;
                return (
                  <label key={k} className="set-pill">
                    <input
                      type="checkbox"
                      checked={!!sets[k]}
                      onChange={(e) => onToggleSet(k, e.target.checked)}
                    />
                    <span>Set {i + 1}</span>
                  </label>
                );
              })}
            </div>
            <div className="card-tools">
              <button type="button" className="tool-btn" onClick={onOpenPacer}>
                ⏱ Tempo Pacer
              </button>
              <button type="button" className="tool-btn tool-btn-accent" onClick={onOpenRest}>
                Rest Timer
              </button>
            </div>
          </div>

          <div className="note-row">
            <input
              type="text"
              className="note-input"
              value={note}
              onChange={(e) => onUpdateNote(e.target.value)}
              placeholder="Log reps / weight..."
            />
            {isLast && (
              <>
                <button type="button" className="success-cta" onClick={onLogWorkout}>
                  ✓ Log Workout to Schedule
                </button>
                <button type="button" className="tool-btn" onClick={onResetWorkout}>
                  Reset Workout
                </button>
              </>
            )}
          </div>
        </div>
      ) : isWarmup && isLast ? (
        <div className="tracker-section">
          <button
            type="button"
            className="primary-cta"
            style={{ width: '100%' }}
            onClick={() => onJumpDeck(targetDeck)}
          >
            Start Scheduled Workout (W{nextSlot.week} {nextSlot.day} — Workout {nextSlot.type}) &rarr;
          </button>
        </div>
      ) : (
        <div className="tracker-section">
          <div className="card-tools">
            <button type="button" className="tool-btn" onClick={onOpenPacer}>
              ⏱ Tempo Pacer
            </button>
          </div>
        </div>
      )}
    </article>
  );
};