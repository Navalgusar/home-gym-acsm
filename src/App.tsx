import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DECKS } from '@/models/exercises';
import { DeckKey } from '@/models/types';
import { useWorkoutState } from '@/controllers/useWorkoutState';
import { useAudioEngine } from '@/controllers/useAudioEngine';
import { useRestTimer } from '@/controllers/useRestTimer';
import { useTempoPacer } from '@/controllers/useTempoPacer';
import { Header } from '@/views/Header';
import { RotationCard } from '@/views/RotationCard';
import { ExerciseCard } from '@/views/ExerciseCard';
import { RulesModal } from '@/views/RulesModal';
import { RestTimerModal } from '@/views/RestTimerModal';
import { TempoPacerModal } from '@/views/TempoPacerModal';

export const App: React.FC = () => {
  const workout = useWorkoutState();
  const { state, sheetUrls, nextSlot, isExDone } = workout;
  const audio = useAudioEngine(state.soundMode);

  const [rulesOpen, setRulesOpen] = useState(false);
  const [slideDir, setSlideDir] = useState<'next' | 'prev' | ''>('');
  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef<number | null>(null);
  const touchRef = useRef({ x: 0, y: 0, active: false });

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 1800);
  }, []);

  const items = DECKS[state.activeDeck] || DECKS.warmup;
  const currentIdx = Math.max(0, Math.min(items.length - 1, state.deckIdx[state.activeDeck] || 0));
  const currentExercise = items[currentIdx];

  const restTimer = useRestTimer({
    isExDone,
    unlockAudio: audio.unlockAudio,
    playTone: audio.playTone,
    playChime: audio.playChime,
    speak: audio.speak,
  });

  const tempoPacer = useTempoPacer({
    activeExerciseId: currentExercise.id,
    unlockAudio: audio.unlockAudio,
    playTone: audio.playTone,
    playChime: audio.playChime,
    onCompleteSet: (ex) => {
      workout.markNextSetDone(ex);
      restTimer.openAndStart(ex.id);
    },
  });

  const goNext = useCallback(() => {
    if (currentIdx < items.length - 1) {
      setSlideDir('next');
      workout.setStepIndex(state.activeDeck, currentIdx + 1);
    } else if (state.activeDeck === 'warmup') {
      const target: DeckKey = nextSlot.type === 'B' ? 'workoutB' : 'workoutA';
      setSlideDir('next');
      workout.setActiveDeck(target);
      workout.setStepIndex(target, 0);
    }
  }, [currentIdx, items.length, state.activeDeck, nextSlot.type, workout]);

  const goPrev = useCallback(() => {
    if (currentIdx > 0) {
      setSlideDir('prev');
      workout.setStepIndex(state.activeDeck, currentIdx - 1);
    }
  }, [currentIdx, state.activeDeck, workout]);

  // Keyboard shortcuts (ArrowLeft, ArrowRight, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        if (tempoPacer.isOpen) return tempoPacer.closeModal();
        if (restTimer.isOpen) return restTimer.closeModal();
        if (rulesOpen) return setRulesOpen(false);
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tempoPacer, restTimer, rulesOpen, goNext, goPrev]);

  const doneA = DECKS.workoutA.filter(isExDone).length;
  const doneB = DECKS.workoutB.filter(isExDone).length;
  const isWarmup = state.activeDeck === 'warmup';

  return (
    <>
      <div className={`toast ${toastMsg ? 'show' : ''}`} role="status" aria-live="polite">
        {toastMsg}
      </div>

      <Header
        theme={state.theme}
        soundMode={state.soundMode}
        onOpenRules={() => setRulesOpen(true)}
        onToggleTheme={() => {
          workout.toggleTheme();
          showToast(state.theme === 'dark' ? 'Light Mode Enabled' : 'Night Mode Enabled');
        }}
        onCycleSound={() => {
          const mode = workout.cycleSoundMode();
          if (mode !== 'muted') {
            audio.unlockAudio();
            audio.playChime();
          } else {
            audio.cancelSpeech();
          }
          const label = mode === 'voice' ? 'Voice + Beeps' : mode === 'beeps' ? 'Beeps Only' : 'Muted';
          showToast(`Audio: ${label}`);
        }}
      />

      <main className="app-main">
        <RotationCard
          isOpen={state.rotationOpen}
          rotationDone={state.rotationDone}
          nextSlot={nextSlot}
          onToggleOpen={workout.toggleRotationOpen}
          onToggleSlot={(id) => {
            if (workout.toggleSlotDone(id)) audio.playChime();
          }}
          onReset={() => {
            workout.resetSchedule();
            showToast('4-Week Schedule Reset');
          }}
        />

        {/* Deck Switcher Tabs */}
        <nav className="deck-tabs" aria-label="Workout Decks">
          {(['warmup', 'workoutA', 'workoutB'] as DeckKey[]).map((dk) => (
            <button
              key={dk}
              type="button"
              className={`deck-tab ${state.activeDeck === dk ? 'active' : ''}`}
              onClick={() => {
                setSlideDir('');
                workout.setActiveDeck(dk);
              }}
            >
              <span>{dk === 'warmup' ? 'Warm-Up' : dk === 'workoutA' ? 'Workout A' : 'Workout B'}</span>
              <span className="tab-badge mono">
                {dk === 'warmup'
                  ? DECKS.warmup.length
                  : dk === 'workoutA'
                  ? `${doneA}/${DECKS.workoutA.length}`
                  : `${doneB}/${DECKS.workoutB.length}`}
              </span>
            </button>
          ))}
        </nav>

        {/* Step Pills */}
        <div className="step-bar">
          <div className="step-pills">
            {items.map((it, i) => {
              const cur = i === currentIdx;
              const done = isExDone(it);
              return (
                <button
                  key={it.id}
                  type="button"
                  className={`step-pill mono ${cur ? 'current' : ''} ${done ? 'completed' : ''}`}
                  onClick={() => {
                    if (i === currentIdx) return;
                    setSlideDir(i > currentIdx ? 'next' : 'prev');
                    workout.setStepIndex(state.activeDeck, i);
                  }}
                >
                  {i + 1}
                  {done && !cur ? '✓' : ''}
                </button>
              );
            })}
          </div>
          <span className="step-counter mono">
            {currentIdx + 1} / {items.length}
          </span>
        </div>

        {/* Swipeable Card Stage */}
        <section
          id="swipeStage"
          aria-live="polite"
          onTouchStart={(e) => {
            if (e.touches.length !== 1) return;
            touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, active: true };
          }}
          onTouchEnd={(e) => {
            if (!touchRef.current.active || !e.changedTouches.length) return;
            touchRef.current.active = false;
            const dx = e.changedTouches[0].clientX - touchRef.current.x;
            const dy = e.changedTouches[0].clientY - touchRef.current.y;
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
              if (dx < 0) goNext();
              else goPrev();
            }
          }}
        >
          <ExerciseCard
            exercise={currentExercise}
            index={currentIdx}
            total={items.length}
            deckKey={state.activeDeck}
            direction={slideDir}
            sets={state.sets}
            note={state.notes[currentExercise.id] || ''}
            sheetUrls={sheetUrls}
            nextSlot={nextSlot}
            onToggleSet={(k, checked) => {
              workout.toggleSet(k, checked);
              if (checked) {
                audio.playChime();
                restTimer.openAndStart(currentExercise.id);
              }
            }}
            onUpdateNote={(text) => workout.updateNote(currentExercise.id, text)}
            onOpenPacer={() => tempoPacer.openModal(currentExercise.id)}
            onOpenRest={() => restTimer.openAndStart(currentExercise.id)}
            onJumpDeck={(target) => {
              setSlideDir('next');
              workout.setActiveDeck(target);
              workout.setStepIndex(target, 0);
            }}
            onLogWorkout={() => {
              const wt = state.activeDeck === 'workoutA' ? 'A' : 'B';
              const slot = workout.logWorkoutToSchedule(wt);
              if (slot) {
                audio.playChime();
                showToast(`Logged W${slot.week} ${slot.day} (Workout ${wt})`);
              } else {
                showToast(`All Workout ${wt} slots already logged!`);
              }
            }}
            onResetWorkout={() => {
              workout.resetDeckSets(state.activeDeck);
              showToast('Workout sets cleared');
            }}
          />
        </section>

        {/* Bottom Prev / Next Bar */}
        <div className="nav-bar">
          <button
            type="button"
            className="nav-btn nav-btn-prev"
            disabled={currentIdx === 0}
            onClick={goPrev}
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path d="m15 18-6-6 6-6" />
            </svg>
            <span>Previous</span>
          </button>
          <span className="kbd-hint">Swipe card or use &larr; / &rarr; keys</span>
          <button
            type="button"
            className="nav-btn nav-btn-next"
            disabled={currentIdx === items.length - 1 && !isWarmup}
            onClick={goNext}
          >
            <span>
              {currentIdx === items.length - 1
                ? isWarmup
                  ? `Workout ${nextSlot.type}`
                  : 'Finished'
                : 'Next'}
            </span>
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </main>

      <TempoPacerModal
        tempoKey={tempoPacer.tempoKey}
        phases={tempoPacer.phases}
        activePhase={tempoPacer.activePhase}
        stepIdx={tempoPacer.stepIdx}
        reps={tempoPacer.reps}
        isRunning={tempoPacer.isRunning}
        isOpen={tempoPacer.isOpen}
        exercise={tempoPacer.exercise}
        onToggle={tempoPacer.toggle}
        onReset={tempoPacer.reset}
        onSelectTempo={tempoPacer.selectTempo}
        onOpenModal={() => tempoPacer.openModal()}
        onCloseModal={tempoPacer.closeModal}
        onFinishSet={tempoPacer.finishSetAndRest}
      />

      <RestTimerModal
        duration={restTimer.duration}
        secondsLeft={restTimer.secondsLeft}
        isRunning={restTimer.isRunning}
        isOpen={restTimer.isOpen}
        upNextEx={restTimer.upNextEx}
        onToggle={restTimer.toggle}
        onReset={restTimer.reset}
        onSelectPreset={restTimer.selectPreset}
        onAdjust={restTimer.adjustTime}
        onOpenModal={() => restTimer.openModal(currentExercise.id)}
        onCloseModal={restTimer.closeModal}
      />

      <RulesModal
        isOpen={rulesOpen}
        onClose={() => setRulesOpen(false)}
      />
    </>
  );
};