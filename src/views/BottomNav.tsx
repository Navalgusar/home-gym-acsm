import React from 'react';
import { NavTab } from '@/models/types';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'cockpit', label: 'Cockpit' },
  { id: 'decks', label: 'Decks' },
  { id: 'workout', label: 'Workout' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'rules', label: 'Rules' },
];

function renderNavIcon(id: NavTab) {
  switch (id) {
    case 'cockpit':
      return (
        <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2h-4a1 1 0 0 1-1-1v-5h-4v5a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V10Z" />
        </svg>
      );
    case 'decks':
      return (
        <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'workout':
      return (
        <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
          <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />
        </svg>
      );
    case 'schedule':
      return (
        <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case 'rules':
      return (
        <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
  }
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  const activeIdx = Math.max(0, NAV_ITEMS.findIndex((item) => item.id === activeTab));
  // Aligns the single deep cradle notch at x=500 (of a 1000-unit, 200%-wide SVG)
  // directly under whichever of the 5 equal slots (10%, 30%, 50%, 70%, 90%) is active.
  const notchShiftPercent = -(45 - activeIdx * 10);

  return (
    <nav className="bottom-nav-shell" aria-label="Main Navigation">
      <div className="bottom-nav-container" data-tour="bottom-nav">
        <div className="bottom-nav-svg-clip" aria-hidden="true">
          <svg
            className="bottom-nav-svg"
            viewBox="0 0 1000 84"
            preserveAspectRatio="none"
            style={{ transform: `translateX(${notchShiftPercent}%)` }}
          >
            <path
              className="bottom-nav-fill"
              d="M 0 22 L 444 22 C 464 22, 466 66, 500 66 C 534 66, 536 22, 556 22 L 1000 22 L 1000 84 L 0 84 Z"
            />
            <path
              className="bottom-nav-stroke"
              fill="none"
              strokeWidth="1.5"
              d="M 0 22 L 444 22 C 464 22, 466 66, 500 66 C 534 66, 536 22, 556 22 L 1000 22"
            />
          </svg>
        </div>

        <div className="bottom-nav-items">
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                className={`bottom-nav-btn ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                onClick={() => onSelectTab(item.id)}
              >
                <span className="bottom-nav-orb">{renderNavIcon(item.id)}</span>
                <span className="bottom-nav-label">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};