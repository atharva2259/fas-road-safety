import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { ActiveView, ThemeMode } from '../types/fas';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: (mode: ThemeMode) => void;
  activeView: ActiveView;
  onNavigateSection: (sectionId: string) => void;
  onRunSimulation: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  theme,
  onToggleTheme,
  activeView,
  onNavigateSection,
  onRunSimulation,
}) => {
  return (
    <header className="sticky top-0 z-30 h-16 bg-surface-card dark:bg-dark-surface-card border-b border-outline-variant dark:border-dark-outline-variant">
      <div className="max-w-7xl mx-auto h-full px-gutter-md md:px-page-margin flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigateSection('top')}
          className="flex items-center gap-gutter-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary dark:focus-visible:outline-dark-primary rounded-sm whitespace-nowrap shrink-0 cursor-pointer text-left"
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
            <rect x="1" y="1" width="26" height="26" rx="6" fill="#1E3A8A" />
            <path
              d="M8 14.5C8 11.4624 10.4624 9 13.5 9H14.5C17.5376 9 20 11.4624 20 14.5V19H8V14.5Z"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <circle cx="14" cy="14" r="2" fill="#FFFFFF" />
          </svg>
          <span className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="font-title text-title-md text-on-surface dark:text-dark-on-surface tracking-tight">
              FAS
            </span>
            <span className="hidden sm:inline font-body text-body-sm text-on-surface-variant dark:text-dark-on-surface-variant">
              Family Alert System
            </span>
          </span>
        </button>

        {/* Zone 2: 4 Clean Navigation Links */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigateSection('simulator')}
            className="font-label text-label-lg text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            Live Simulator
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('dashboard')}
            className={`font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'detail'
                ? 'text-primary dark:text-dark-primary font-semibold'
                : 'text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            Tracking Dashboard
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('architecture')}
            className="font-label text-label-lg text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('privacy')}
            className="font-label text-label-lg text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            Privacy &amp; Ethics
          </button>
        </nav>

        {/* Zone 3: Theme Switcher + Primary CTA */}
        <div className="flex items-center gap-gutter-sm md:gap-gutter-md shrink-0">
          <div
            role="group"
            aria-label="Color theme"
            className="inline-flex items-center p-0.5 rounded bg-surface-subtle dark:bg-dark-surface-subtle border border-outline-variant dark:border-dark-outline-variant shrink-0"
          >
            <button
              type="button"
              onClick={() => onToggleTheme('light')}
              aria-pressed={theme === 'light'}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm font-label text-label-sm transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                theme === 'light'
                  ? 'bg-surface-card dark:bg-dark-surface-card text-on-surface dark:text-dark-on-surface shadow-sm'
                  : 'text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <Sun className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">Light</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm font-label text-label-sm transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                theme === 'dark'
                  ? 'bg-surface-card dark:bg-dark-surface-card text-on-surface dark:text-dark-on-surface shadow-sm'
                  : 'text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <Moon className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">Dark</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onRunSimulation}
            className="shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-gutter-sm bg-primary dark:bg-dark-primary text-on-primary dark:text-dark-on-primary px-4 py-2 rounded border border-primary dark:border-dark-primary hover:bg-on-primary-container dark:hover:bg-dark-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:focus-visible:outline-dark-primary transition-colors duration-state-change ease-state-change cursor-pointer font-label text-label-lg"
          >
            Run Simulation
          </button>
        </div>
      </div>
    </header>
  );
};
