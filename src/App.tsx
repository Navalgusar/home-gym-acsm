import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DECKS } from '@/models/exercises';
import { WEEKDAY_LABELS } from '@/models/rotation';
import { DeckKey, NavTab, SoundMode, ThemeMode, UserProfile, WeekdayIndex } from '@/models/types';
import { useWorkoutState } from '@/controllers/useWorkoutState';
import { useAudioEngine } from '@/controllers/useAudioEngine';
import { useRestTimer } from '@/controllers/useRestTimer';
import { useTempoPacer } from '@/controllers/useTempoPacer';
import { Header } from '@/views/Header';
import { BottomNav } from '@/views/BottomNav';
import { CockpitView } from '@/views/CockpitView';
import { DecksView } from '@/views/DecksView';
import { ExerciseCard } from '@/views/ExerciseCard';
import { ScheduleView } from '@/views/ScheduleView';
import { RulesView } from '@/views/RulesView';
import { RestTimerModal } from '@/views/RestTimerModal';
import { TempoPacerModal } from '@/views/TempoPacerModal';
import { ProfileModal } from '@/views/ProfileModal';
import { StreakModal } from '@/views/StreakModal';
import { OnboardingWizard } from '@/views/OnboardingWizard';
import { AppTourOverlay } from '@/views/AppTourOverlay';

interface ToastState {
  msg: string;
  onUndo?: () => void;
}

function fmtTime(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export const App: React.FC = () => {
  const workout = useWorkoutState();
  const {
    state,
    sheetUrls,
    avatarUrls,
    todayKey,
    rotationSlots,
    streakStats,
    nextSlot,
    pendingSlot,
    isExDone,
  } = workout;
  const audio = useAudioEngine(state.soundMode);

  const [activeTab, setActiveTab] = useState<NavTab>('cockpit');
  const [onboardingPhase, setOnboardingPhase] = useState<'none' | 'setup' | 'tour'>(() =>
    state.hasCompletedOnboarding ? 'none' : 'setup'
  );
  const [profileOpen, setProfileOpen] = useState(false);
  const [streakModalOpen, setStreakModalOpen] = useState(false);
  const [slideDir, setSlideDir] = useState<'next' | 'prev' | ''>('');
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const touchRef = useRef({ x: 0, y: 0, active: false });

  const showToast = useCallback((msg: string, onUndo?: () => void) => {
    setToast({ msg, onUndo });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), onUndo ? 5000 : 2200);
  }, []);

  const maybeOpenStreakCelebration = useCallback(() => {
    if (state.lastStreakClaimDate !== todayKey) {
      setStreakModalOpen(true);
    }
  }, [state.lastStreakClaimDate, todayKey]);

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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (onboardingPhase !== 'none') return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        if (streakModalOpen) {
          workout.claimStreakToday();
          return setStreakModalOpen(false);
        }
        if (profileOpen) return setProfileOpen(false);
        if (tempoPacer.isOpen) return tempoPacer.closeModal();
        if (restTimer.isOpen) return restTimer.closeModal();
      }
      if (activeTab === 'workout' && !profileOpen && !streakModalOpen) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          goNext();
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goPrev();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, onboardingPhase, profileOpen, streakModalOpen, tempoPacer, restTimer, workout, goNext, goPrev]);

  const handleStartDeck = useCallback(
    (deck: DeckKey, idx?: number) => {
      setSlideDir('');
      workout.setActiveDeck(deck);
      if (idx !== undefined) workout.setStepIndex(deck, idx);
      setActiveTab('workout');
    },
    [workout]
  );

  const handleSaveOnboardingProfile = useCallback(
    (profilePatch: Partial<UserProfile>) => {
      workout.updateProfile(profilePatch);
    },
    [workout]
  );

  const handleCompleteSetup = useCallback(
    (days: WeekdayIndex[]) => {
      if (!workout.setWorkoutDays(days)) return;
      audio.playChime();
      setActiveTab('cockpit');
      setOnboardingPhase('tour');
    },
    [workout, audio]
  );

  const handleFinishTour = useCallback(() => {
    workout.setOnboardingCompleted(true);
    setOnboardingPhase('none');
    setActiveTab('cockpit');
    showToast('You are all set! Tap Start Warm-Up when ready.');
  }, [workout, showToast]);

  const handleThemeChange = useCallback(
    (mode: ThemeMode) => {
      workout.setTheme(mode);
      const label = mode === 'coral' ? 'Obsidian Coral' : mode === 'light' ? 'Warm Sand Light' : 'Monotone Noir';
      showToast(`Theme: ${label}`);
    },
    [workout, showToast]
  );

  const handleSoundChange = useCallback(
    (mode: SoundMode) => {
      workout.setSoundMode(mode);
      if (mode !== 'muted') {
        audio.unlockAudio();
        audio.playChime();
      } else {
        audio.cancelSpeech();
      }
      const label = mode === 'voice' ? 'Voice + Beeps' : mode === 'beeps' ? 'Beeps Only' : 'Muted';
      showToast(`Audio: ${label}`);
    },
    [workout, audio, showToast]
  );

  const handleUpdateWorkoutDays = useCallback(
    (days: WeekdayIndex[]) => {
      if (workout.setWorkoutDays(days)) {
        const labels = days.map((d) => WEEKDAY_LABELS[d]).join(' · ');
        showToast(`Workout days: ${labels}`);
      }
    },
    [workout, showToast]
  );

  const handleQuickCheckIn = useCallback(() => {
    if (streakStats.todayDone) {
      setStreakModalOpen(true);
      return;
    }
    if (!streakStats.isTodayScheduled) {
      showToast(`Rest day — next workout is ${streakStats.nextWorkoutDayLabel}`);
      return;
    }
    const logged = workout.logActivityForDate(todayKey);
    if (logged) {
      audio.playChime();
      setStreakModalOpen(true);
    }
  }, [streakStats, workout, todayKey, audio, showToast]);

  const doneA = DECKS.workoutA.filter(isExDone).length;
  const doneB = DECKS.workoutB.filter(isExDone).length;
  const isWarmup = state.activeDeck === 'warmup';
  const isDeckComplete =
    (state.activeDeck === 'workoutA' && doneA === DECKS.workoutA.length) ||
    (state.activeDeck === 'workoutB' && doneB === DECKS.workoutB.length);

  const showLiveBar =
    (restTimer.isRunning && !restTimer.isOpen) ||
    (tempoPacer.isRunning && !tempoPacer.isOpen);

  return (
    <>
      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        <span>{toast?.msg}</span>
        {toast?.onUndo && (
          <button
            type="button"
            className="toast-undo-btn"
            onClick={() => {
              toast.onUndo?.();
              setToast(null);
            }}
          >
            Undo
          </button>
        )}
      </div>

      <Header
        theme={state.theme}
        soundMode={state.soundMode}
        profile={state.profile}
        avatarUrls={avatarUrls}
        onOpenProfile={() => setProfileOpen(true)}
        onCycleTheme={() => {
          const next = workout.cycleTheme();
          const label = next === 'coral' ? 'Obsidian Coral' : next === 'light' ? 'Warm Sand Light' : 'Monotone Noir';
          showToast(`Theme: ${label}`);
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
        {activeTab === 'cockpit' && (
          <CockpitView
            streakStats={streakStats}
            workoutDays={state.workoutDays}
            rotationSlots={rotationSlots}
            nextSlot={nextSlot}
            rotationDone={state.rotationDone}
            sets={state.sets}
            isExDone={isExDone}
            tempoKey={tempoPacer.tempoKey}
            onOpenProfile={() => setProfileOpen(true)}
            onQuickCheckIn={handleQuickCheckIn}
            onStartDeck={handleStartDeck}
            onOpenRest={() => restTimer.openModal(currentExercise.id)}
            onOpenPacer={() => tempoPacer.openModal(currentExercise.id)}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'decks' && (
          <DecksView
            activeDeck={state.activeDeck}
            sets={state.sets}
            isExDone={isExDone}
            onSelectDeck={workout.setActiveDeck}
            onJumpToExercise={(deck, idx) => handleStartDeck(deck, idx)}
          />
        )}

        {activeTab === 'workout' && (
          <div className="view-stack">
            <div className="deck-tabs" role="tablist" aria-label="Workout Decks">
              {(['warmup', 'workoutA', 'workoutB'] as DeckKey[]).map((dk) => (
                <button
                  key={dk}
                  type="button"
                  role="tab"
                  aria-selected={state.activeDeck === dk}
                  className={`deck-tab ${state.activeDeck === dk ? 'active' : ''}`}
                  onClick={() => {
                    setSlideDir('');
                    workout.setActiveDeck(dk);
                  }}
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

            <div className="step-bar">
              <div className="step-pills">
                {items.map((it, i) => {
                  const cur = i === currentIdx;
                  const done = isExDone(it);
                  return (
                    <button
                      key={it.id}
                      type="button"
                      aria-current={cur ? 'step' : undefined}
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
                {currentIdx + 1}/{items.length}
              </span>
            </div>

            <section
              id="swipeStage"
              data-tour="workout-player"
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
                pendingSlot={pendingSlot}
                isDeckComplete={isDeckComplete}
                onToggleSet={(k, checked) => {
                  const changed = workout.toggleSet(k, checked);
                  if (changed && checked) {
                    audio.playChime();
                    restTimer.startBackground(currentExercise.id);
                    showToast('Set complete — Rest timer started');
                  }
                }}
                onUpdateNote={(text) => workout.updateNote(currentExercise.id, text)}
                onOpenPacer={() => tempoPacer.openModal(currentExercise.id)}
                onOpenRest={() => restTimer.openAndStart(currentExercise.id)}
                onJumpDeck={(target) => handleStartDeck(target, 0)}
                onLogWorkout={() => {
                  const wt = state.activeDeck === 'workoutA' ? 'A' : 'B';
                  const res = workout.logWorkoutToSchedule(wt);
                  if (res.reason === 'wrong_order' && res.expectedSlot) {
                    showToast(
                      `Complete W${res.expectedSlot.week} ${res.expectedSlot.day} (Workout ${res.expectedSlot.type}) first`
                    );
                    return;
                  }
                  if (res.reason === 'all_done') {
                    showToast('All 12 sessions are already logged');
                    return;
                  }
                  audio.playChime();
                  if (res.loggedToCalendar) maybeOpenStreakCelebration();
                  if (res.slot) {
                    showToast(
                      res.loggedToCalendar
                        ? `Logged W${res.slot.week} ${res.slot.day} (Workout ${wt})`
                        : `Logged W${res.slot.week} ${res.slot.day} (Rest day — streak unchanged)`
                    );
                  }
                }}
                onResetWorkout={() => {
                  const prevSets = workout.resetDeckSets(state.activeDeck);
                  showToast('Deck sets cleared', () => workout.restoreSets(prevSets));
                }}
              />
            </section>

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
          </div>
        )}

        {activeTab === 'schedule' && (
          <ScheduleView
            activityLog={state.activityLog}
            workoutDays={state.workoutDays}
            todayKey={todayKey}
            streakStats={streakStats}
            rotationSlots={rotationSlots}
            rotationDone={state.rotationDone}
            nextSlot={nextSlot}
            pendingSlot={pendingSlot}
            onUpdateWorkoutDays={handleUpdateWorkoutDays}
            onClearActivityLog={() => {
              const prev = workout.clearActivityLog();
              showToast('Calendar history cleared', () => workout.restoreActivityLog(prev));
            }}
            onToggleSlot={(id) => {
              const { changed, becameDone } = workout.toggleSlotDone(id);
              if (changed && becameDone) {
                const logged = workout.logActivityForDate(todayKey);
                audio.playChime();
                if (logged) maybeOpenStreakCelebration();
              }
            }}
            onReset={() => {
              const prev = workout.resetSchedule();
              showToast('4-Week Schedule Reset', () => workout.restoreRotationDone(prev));
            }}
            onStartScheduled={(deck) => handleStartDeck(deck)}
          />
        )}

        {activeTab === 'rules' && (
          <RulesView
            theme={state.theme}
            soundMode={state.soundMode}
            onSelectTheme={handleThemeChange}
            onSelectSound={handleSoundChange}
            onReplayTour={() => setOnboardingPhase('tour')}
          />
        )}
      </main>

      {showLiveBar && (
        <div className="live-dock-wrap">
          <div className="live-dock-pill">
            {restTimer.isRunning && !restTimer.isOpen ? (
              <>
                <button
                  type="button"
                  className="live-dock-expand"
                  onClick={() => restTimer.openModal(currentExercise.id)}
                >
                  <span className="live-pulse" />
                  <span className="live-time mono">{fmtTime(restTimer.secondsLeft)}</span>
                  <span className="live-lbl">Rest &bull; Tap to expand</span>
                </button>
                <div className="live-dock-actions">
                  <button type="button" className="live-btn" onClick={() => restTimer.adjustTime(15)}>
                    +15s
                  </button>
                  <button type="button" className="live-btn live-btn-accent" onClick={restTimer.toggle}>
                    Pause
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="live-dock-expand"
                  onClick={() => tempoPacer.openModal()}
                >
                  <span className="live-pulse" />
                  <span className="live-time mono">
                    R{tempoPacer.reps} {tempoPacer.activePhase?.s || ''}
                  </span>
                  <span className="live-lbl">Tempo {tempoPacer.tempoKey}</span>
                </button>
                <div className="live-dock-actions">
                  <button type="button" className="live-btn live-btn-accent" onClick={tempoPacer.toggle}>
                    Pause
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      <ProfileModal
        isOpen={profileOpen}
        profile={state.profile}
        avatarUrls={avatarUrls}
        onSave={(patch) => {
          workout.updateProfile(patch);
          showToast('Profile saved');
        }}
        onDeleteAccount={() => {
          workout.deleteAccount();
          setProfileOpen(false);
          setActiveTab('cockpit');
          setOnboardingPhase('setup');
        }}
        onClose={() => setProfileOpen(false)}
      />

      <StreakModal
        isOpen={streakModalOpen}
        stats={streakStats}
        onClaim={() => {
          workout.claimStreakToday();
          setStreakModalOpen(false);
          showToast(
            streakStats.weekGoalMet
              ? `Weekly streak: ${streakStats.currentWeeklyStreak} wk${streakStats.currentWeeklyStreak === 1 ? '' : 's'}`
              : `${streakStats.weeklyCount}/${streakStats.weeklyTarget} workouts this week`
          );
        }}
      />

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
        onCloseModal={restTimer.closeModal}
      />

      <OnboardingWizard
        isOpen={onboardingPhase === 'setup'}
        initialProfile={state.profile}
        avatarUrls={avatarUrls}
        onSaveProfile={handleSaveOnboardingProfile}
        onCompleteSetup={handleCompleteSetup}
      />

      <AppTourOverlay
        isOpen={onboardingPhase === 'tour'}
        onSwitchTab={setActiveTab}
        onFinish={handleFinishTour}
      />
    </>
  );
};