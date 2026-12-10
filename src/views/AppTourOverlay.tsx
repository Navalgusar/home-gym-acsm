import React, { useEffect, useLayoutEffect, useState } from 'react';
import { NavTab } from '@/models/types';

interface TourStep {
  target: string;
  tab: NavTab;
  title: string;
  description: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    target: 'header-controls',
    tab: 'cockpit',
    title: 'Profile, Theme & Audio',
    description:
      'Tap your avatar anytime to edit your profile. Use the top-right controls to change themes and audio modes.',
  },
  {
    target: 'weekly-streak',
    tab: 'cockpit',
    title: 'Weekly Streak & Check-In',
    description:
      'Track your 3 scheduled workout days here. Complete all 3 sessions in a week to grow your streak. Check in on a scheduled workout day or finish a deck to log today.',
  },
  {
    target: 'today-protocol',
    tab: 'cockpit',
    title: "Today's Protocol (A/B Rotation)",
    description:
      'Your plan alternates between Workout A and Workout B across 4 weeks. Start with the 5-drill warm-up or jump into your scheduled strength deck.',
  },
  {
    target: 'quick-tools',
    tab: 'cockpit',
    title: 'Rest Timer & Tempo Pacer',
    description:
      'Open the rest timer or tempo pacer anytime. Minimize a running timer and the Live Dock stays available while you browse.',
  },
  {
    target: 'workout-player',
    tab: 'workout',
    title: 'Interactive Workout Player',
    description:
      'Move between exercises, open form videos, check sets off in order, and record reps or weights in the notes field.',
  },
  {
    target: 'schedule-calendar',
    tab: 'schedule',
    title: 'Calendar & 4-Week Schedule',
    description:
      'Review workout history, edit your weekly training days, and follow the 12-session A/B/A — B/A/B rotation in order.',
  },
  {
    target: 'bottom-nav',
    tab: 'cockpit',
    title: '5-Tab Navigation',
    description:
      'Switch between Cockpit, Decks, Workout, Schedule, and Rules from the bottom navigation.',
  },
];

interface AppTourOverlayProps {
  isOpen: boolean;
  onSwitchTab: (tab: NavTab) => void;
  onFinish: () => void;
}

export const AppTourOverlay: React.FC<AppTourOverlayProps> = ({
  isOpen,
  onSwitchTab,
  onFinish,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const step = TOUR_STEPS[stepIdx];

  useEffect(() => {
    if (!isOpen) return;
    setStepIdx(0);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !step) return;
    onSwitchTab(step.tab);
  }, [isOpen, step, onSwitchTab]);

  useLayoutEffect(() => {
    if (!isOpen || !step) {
      setRect(null);
      return;
    }

    let frame = 0;
    let retryCount = 0;
    let target: HTMLElement | null = null;

    const updateRect = () => {
      const element = document.querySelector(`[data-tour="${step.target}"]`) as HTMLElement | null;
      if (element) setRect(element.getBoundingClientRect());
    };

    const findTarget = () => {
      target = document.querySelector(`[data-tour="${step.target}"]`) as HTMLElement | null;
      if (!target && retryCount < 20) {
        retryCount++;
        frame = window.requestAnimationFrame(findTarget);
        return;
      }
      if (!target) {
        setRect(null);
        return;
      }

      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      updateRect();
      window.setTimeout(updateRect, 300);
    };

    frame = window.requestAnimationFrame(findTarget);
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
    };
  }, [isOpen, step]);

  if (!isOpen || !step) return null;

  const isLast = stepIdx === TOUR_STEPS.length - 1;
  const placeAtTop = rect ? rect.top > window.innerHeight * 0.45 : false;

  return (
    <div className="tour-layer" role="dialog" aria-modal="true" aria-label="App Feature Tour">
      {rect ? (
        <div
          className="tour-spotlight"
          style={{
            top: Math.max(4, rect.top - 6),
            left: Math.max(4, rect.left - 6),
            width: Math.min(window.innerWidth - 8, rect.width + 12),
            height: rect.height + 12,
          }}
        />
      ) : (
        <div className="tour-backdrop-fallback" />
      )}

      <div className={`tour-card ${placeAtTop ? 'is-top' : 'is-bottom'}`}>
        <div className="modal-header">
          <div className="modal-title">
            <span className="modal-dot" />
            <span>App Guide &bull; {stepIdx + 1}/{TOUR_STEPS.length}</span>
          </div>
          <button type="button" className="link-btn" onClick={onFinish}>Skip</button>
        </div>

        <h3 className="tour-title">{step.title}</h3>
        <p className="tour-desc">{step.description}</p>

        <div className="tour-actions">
          <button
            type="button"
            className="secondary-cta"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((idx) => Math.max(0, idx - 1))}
          >
            &larr; Back
          </button>
          <button
            type="button"
            className="primary-cta"
            onClick={() => {
              if (isLast) onFinish();
              else setStepIdx((idx) => idx + 1);
            }}
          >
            {isLast ? 'Finish & Train' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};