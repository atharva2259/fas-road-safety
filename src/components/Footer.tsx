import React from 'react';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onInspectSample: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateSection, onInspectSample }) => {
  return (
    <footer className="bg-surface-card dark:bg-dark-surface-card border-t border-outline-variant dark:border-dark-outline-variant py-gutter-xl mt-auto">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <p className="font-headline text-headline-sm text-on-surface dark:text-dark-on-surface">
            &ldquo;Fines punish. Families persuade.&rdquo;
          </p>
          <p className="font-body text-body-sm text-on-surface-variant dark:text-dark-on-surface-variant">
            Interactive policy and behavioral road-safety platform for Indian urban mobility
            corridors.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-lg">
          <button
            type="button"
            onClick={() => onNavigateSection('simulator')}
            className="font-label text-label-lg text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface dark:hover:text-dark-on-surface cursor-pointer whitespace-nowrap shrink-0"
          >
            Live Simulator
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('dashboard')}
            className="font-label text-label-lg text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface dark:hover:text-dark-on-surface cursor-pointer whitespace-nowrap shrink-0"
          >
            Tracking Policy
          </button>
          <button
            type="button"
            onClick={onInspectSample}
            className="font-label text-label-lg text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface dark:hover:text-dark-on-surface cursor-pointer whitespace-nowrap shrink-0"
          >
            Sample Alert Detail
          </button>
        </div>
      </div>
    </footer>
  );
};
