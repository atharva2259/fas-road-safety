import React from 'react';
import { MessageSquare, Video } from 'lucide-react';

interface HeroSectionProps {
  onScrollToSimulator: () => void;
  onScrollToDashboard: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onScrollToSimulator,
  onScrollToDashboard,
}) => {
  return (
    <section
      id="top"
      className="max-w-7xl mx-auto px-gutter-md md:px-page-margin pt-12 pb-16 border-b border-outline-variant dark:border-dark-outline-variant"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        {/* Left Column (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <span className="font-label text-label-sm text-primary dark:text-dark-primary tracking-wider">
              Behavioural Road Safety Intervention
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface dark:text-dark-on-surface text-balance">
              When speed becomes a family concern, safety becomes a habit.
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
              Integrating with existing speed cameras to replace impersonal fines with real-time,
              compassionate family accountability.
            </p>
          </div>

          {/* CTA Row */}
          <div className="flex flex-wrap items-center gap-gutter-md">
            <button
              type="button"
              onClick={onScrollToSimulator}
              className="inline-flex items-center justify-center gap-gutter-sm bg-primary dark:bg-dark-primary text-on-primary dark:text-dark-on-primary px-5 py-3 rounded border border-primary dark:border-dark-primary hover:bg-on-primary-container dark:hover:bg-dark-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:focus-visible:outline-dark-primary transition-colors duration-state-change ease-state-change font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Launch Interactive Simulator
            </button>
            <button
              type="button"
              onClick={onScrollToDashboard}
              className="inline-flex items-center justify-center gap-gutter-sm bg-surface-card dark:bg-dark-surface-card text-on-surface dark:text-dark-on-surface px-5 py-3 rounded border border-outline dark:border-dark-outline hover:bg-surface-subtle dark:hover:bg-dark-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:focus-visible:outline-dark-primary transition-colors duration-state-change ease-state-change font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Tracking Policy
            </button>
          </div>

          {/* Bottom Metric Strip (3 vertical-divider columns) */}
          <div className="pt-gutter-lg mt-gutter-sm border-t border-outline-variant dark:border-dark-outline-variant grid grid-cols-3 divide-x divide-outline-variant dark:divide-dark-outline-variant">
            <div className="pr-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-lg text-on-surface dark:text-dark-on-surface tabular-nums">
                150K+
              </span>
              <span className="font-body text-body-sm text-on-surface-variant dark:text-dark-on-surface-variant">
                Annual Road Fatalities
              </span>
            </div>
            <div className="px-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-lg text-primary dark:text-dark-primary tabular-nums">
                60%
              </span>
              <span className="font-body text-body-sm text-on-surface-variant dark:text-dark-on-surface-variant">
                Expected Speed Reduction
              </span>
            </div>
            <div className="pl-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-lg text-safe dark:text-dark-safe tabular-nums">
                ₹0
              </span>
              <span className="font-body text-body-sm text-on-surface-variant dark:text-dark-on-surface-variant">
                New Hardware Cost
              </span>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Structured UI Showcase Card */}
        <div className="lg:col-span-5">
          <article className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col">
            {/* Top: Stylized Indian Urban Arterial Speed-Camera Detection Frame */}
            <div className="border border-outline-variant dark:border-dark-outline-variant rounded bg-surface dark:bg-dark-surface p-gutter-md flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <Video
                    className="w-4 h-4 text-primary dark:text-dark-primary shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-mono-sm text-on-surface dark:text-dark-on-surface truncate tabular-nums">
                    ANPR-CAM-04 · LUCKNOW ARTERIAL
                  </span>
                </div>
                <span className="font-label text-label-sm bg-caution-container dark:bg-dark-caution-container text-on-caution-container dark:text-dark-on-caution-container px-2 py-0.5 rounded-sm shrink-0">
                  Captured
                </span>
              </div>

              {/* Stylized Camera Reticle & Indian Plate */}
              <div className="relative bg-surface-subtle dark:bg-dark-surface-subtle border border-outline dark:border-dark-outline rounded p-gutter-md flex items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant">
                    Detected Vehicle ID
                  </span>
                  <div className="inline-flex items-center gap-2 bg-surface-card dark:bg-dark-surface-card border border-outline dark:border-dark-outline px-3 py-1.5 rounded-sm">
                    <span className="font-label text-label-sm text-primary dark:text-dark-primary">
                      IND
                    </span>
                    <span className="font-mono text-mono-md text-on-surface dark:text-dark-on-surface tabular-nums">
                      UP 32 AB 1234
                    </span>
                  </div>
                </div>
                <div className="text-right flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant">
                    Zone Limit
                  </span>
                  <span className="font-mono text-mono-md text-on-surface dark:text-dark-on-surface tabular-nums">
                    60 km/h
                  </span>
                </div>
              </div>
            </div>

            {/* Subtle Hairline Connector */}
            <div className="flex flex-col items-center py-gutter-sm">
              <div className="w-px h-4 bg-outline dark:bg-dark-outline" />
              <span className="font-mono text-mono-sm text-primary dark:text-dark-on-primary-container bg-primary-container dark:bg-dark-primary-container px-3 py-0.5 rounded border border-primary/20 dark:border-dark-primary/30 tabular-nums">
                VAHAN Consent Verified · 0.8s
              </span>
              <div className="w-px h-4 bg-outline dark:bg-dark-outline" />
            </div>

            {/* Bottom: Realistic Minimal SMS Preview Card */}
            <div className="border border-outline-variant dark:border-dark-outline-variant rounded bg-surface-card dark:bg-dark-surface p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-gutter-sm">
                  <MessageSquare
                    className="w-4 h-4 text-primary dark:text-dark-primary shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-lg text-on-surface dark:text-dark-on-surface">
                    Family Care SMS
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  To: +91 ••••• 4821
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant dark:text-dark-on-surface-variant bg-surface dark:bg-dark-surface-card p-3 rounded border border-outline-variant dark:border-dark-outline-variant text-pretty leading-relaxed">
                &ldquo;This is a road safety alert.{' '}
                <mark className="bg-caution-container dark:bg-dark-caution-container text-on-caution-container dark:text-dark-on-caution-container font-semibold px-1 py-0.5 rounded-sm box-decoration-clone">
                  Your family member exceeded the speed limit today near Urban Arterial Road.
                </mark>{' '}
                Overspeeding puts their life and others at risk. Your care can help them drive
                safer.&rdquo;
              </p>
              <div className="flex items-center justify-between gap-2 pt-gutter-xs text-xs text-on-surface-muted dark:text-dark-on-surface-variant">
                <span className="font-label text-label-sm text-on-safe-container dark:text-dark-on-safe-container bg-safe-container dark:bg-dark-safe-container px-2 py-0.5 rounded-sm">
                  1st Monthly Alert · ₹0 Fine
                </span>
                <span className="font-mono text-mono-sm">Non-Shaming Protocol</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
