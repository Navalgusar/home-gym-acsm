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
  pendingSlot: RotationSlot | null;
  isDeckComplete: boolean;
  onToggleSet: (setKey: string, checked: boolean) => void;
  onUpdateNote: (text: string) => void;
  onOpenPacer: () => void;
  onOpenRest: () => void;
  onJumpDeck: (deck: DeckKey) => void;
  onLogWorkout: () => void;
  onResetWorkout: () => void;
}

function getBrowserVideoUrl(url: string) {
  const videoUrl = new URL(url);
  const videoId = videoUrl.searchParams.get('v');

  if (videoUrl.hostname === 'www.youtube.com' && videoUrl.pathname === '/watch' && videoId) {
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`;
  }

  return url;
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
  pendingSlot,
  isDeckComplete,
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
  const currentDeckType = deckKey === 'workoutA' ? 'A' : deckKey === 'workoutB' ? 'B' : null;
  const canLogCurrentDeck = Boolean(
    pendingSlot && currentDeckType && pendingSlot.type === currentDeckType
  );

  let completedSets = 0;
  if (exercise.sets) {
    for (let setNum = 1; setNum <= exercise.sets; setNum++) {
      if (sets[`${exercise.id}-s${setNum}`]) completedSets++;
      else break;
    }
  }

  const logBtnLabel = !pendingSlot
    ? '✓ 4-Week Cycle Done'
    : canLogCurrentDeck
    ? `✓ Log W${pendingSlot.week} ${pendingSlot.day} (Deck ${pendingSlot.type})`
    : `🔒 Finish W${pendingSlot.week} ${pendingSlot.day} (Deck ${pendingSlot.type}) First`;

  return (
    <article key={`${exercise.id}-${index}`} className={`exercise-card ${animClass}`}>
      {/* Peak-End Trophy Banner when all sets in Deck A or B are complete */}
      {!isWarmup && isDeckComplete && (
        <div className="trophy-banner">
          <div className="trophy-icon" aria-hidden="true">🏆</div>
          <div className="trophy-text">
            <strong>{deckKey === 'workoutA' ? 'Workout A' : 'Workout B'} Complete!</strong>
            <span>
              {canLogCurrentDeck
                ? `Ready to log W${pendingSlot!.week} ${pendingSlot!.day} to your rotation.`
                : pendingSlot
                ? `Complete W${pendingSlot.week} ${pendingSlot.day} (Workout ${pendingSlot.type}) first to log in order.`
                : 'All 12 sessions in your 4-week rotation are logged.'}
            </span>
          </div>
          <button
            type="button"
            className="success-cta"
            disabled={!canLogCurrentDeck}
            onClick={onLogWorkout}
          >
            {canLogCurrentDeck ? 'Log Session' : pendingSlot ? `Deck ${pendingSlot.type} First` : 'Cycle Done'}
          </button>
        </div>
      )}

      {/* Bento Module A: Visual & Form */}
      <div className="bento-module">
        <div className="card-meta-row">
          <div className="badge-group">
            <span className="badge badge-index mono">
              {isWarmup ? 'DRILL' : 'EX'} {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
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
          <a href={getBrowserVideoUrl(exercise.url)} target="_blank" rel="noopener noreferrer" className="yt-btn">
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            <span>Form Video</span>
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
      </div>

      {/* Bento Module B: Active Set Logger & Timers */}
      {!isWarmup && exercise.sets ? (
        <div className="bento-module">
          <div className="module-label">Set Tracker</div>
          <div className="set-grid">
            {Array.from({ length: exercise.sets }, (_, i) => {
              const setNum = i + 1;
              const k = `${exercise.id}-s${setNum}`;
              const checked = setNum <= completedSets;
              const isNextSet = setNum === completedSets + 1;
              const isLastDone = setNum === completedSets;
              const isLockedFuture = setNum > completedSets + 1;
              const isLockedPast = checked && !isLastDone;
              return (
                <button
                  key={k}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  disabled={isLockedFuture || isLockedPast}
                  className={`set-tile ${checked ? 'is-checked' : ''} ${
                    isNextSet ? 'is-next-set' : ''
                  } ${isLockedFuture ? 'is-locked' : ''} ${
                    isLockedPast ? 'is-past-locked' : ''
                  }`}
                  onClick={() => onToggleSet(k, !checked)}
                >
                  <span className="set-tile-num mono">SET {setNum}</span>
                  <span className="set-tile-state">
                    {checked ? (isLastDone ? '✓ Undo' : '✓ Done') : isNextSet ? 'Tap' : '🔒 Lock'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="card-tools-row">
            <button type="button" className="tool-btn" onClick={onOpenPacer}>
              ⏱ Tempo Pacer
            </button>
            <button type="button" className="tool-btn tool-btn-accent" onClick={onOpenRest}>
              Rest Timer
            </button>
          </div>

          <div className="note-row">
            <input
              type="text"
              className="note-input"
              maxLength={64}
              value={note}
              onChange={(e) => onUpdateNote(e.target.value)}
              placeholder="Log reps / weight (e.g., 14, 12, 11 @ 5kg)..."
            />
          </div>

          {isLast && (
            <div className="deck-end-actions">
              <button
                type="button"
                className="success-cta"
                disabled={!canLogCurrentDeck}
                onClick={onLogWorkout}
              >
                {logBtnLabel}
              </button>
              <button type="button" className="tool-btn" onClick={onResetWorkout}>
                Reset Deck Sets
              </button>
            </div>
          )}
        </div>
      ) : isWarmup && isLast ? (
        <div className="bento-module">
          <button
            type="button"
            className="primary-cta"
            style={{ width: '100%' }}
            onClick={() => onJumpDeck(targetDeck)}
          >
            Start Scheduled Workout (W{nextSlot.week} {nextSlot.day} — Deck {nextSlot.type}) &rarr;
          </button>
        </div>
      ) : (
        <div className="bento-module">
          <div className="card-tools-row">
            <button type="button" className="tool-btn" onClick={onOpenPacer}>
              ⏱ Tempo Pacer
            </button>
            <button type="button" className="tool-btn tool-btn-accent" onClick={onOpenRest}>
              Rest Timer
            </button>
          </div>
        </div>
      )}
    </article>
  );
};