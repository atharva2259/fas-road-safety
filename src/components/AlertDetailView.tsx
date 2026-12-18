import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Edit3, MessageSquare, ShieldCheck } from 'lucide-react';
import { buildSmsParts } from '../data/initialData';
import { DetectionRecord } from '../types/fas';

interface AlertDetailViewProps {
  record: DetectionRecord;
  onBack: () => void;
  onMarkAcknowledged: (id: string) => void;
  onSendFollowUpSms: (id: string) => void;
  onUpdateContact: (id: string, newContact: string) => string;
}

export const AlertDetailView: React.FC<AlertDetailViewProps> = ({
  record,
  onBack,
  onMarkAcknowledged,
  onSendFollowUpSms,
  onUpdateContact,
}) => {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [contactDrawerOpen, setContactDrawerOpen] = useState<boolean>(false);
  const [contactInput, setContactInput] = useState<string>(record.fullContact);

  useEffect(() => {
    setContactInput(record.fullContact);
    setFeedback(null);
    setContactDrawerOpen(false);
  }, [record.id, record.fullContact]);

  const handleAcknowledge = () => {
    onMarkAcknowledged(record.id);
    setFeedback(
      `Detection ${record.recordCode} marked as Acknowledged by trusted family contact.`
    );
  };

  const handleFollowUpSms = () => {
    onSendFollowUpSms(record.id);
    setFeedback(`Gentle follow-up safety care SMS queued for ${record.contact}.`);
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    const masked = onUpdateContact(record.id, contactInput);
    setContactDrawerOpen(false);
    setFeedback(
      `Trusted opt-in family contact updated to ${masked} via VAHAN verification.`
    );
  };

  const tierBadgeClass =
    record.tier === 1
      ? 'bg-safe-container dark:bg-dark-safe-container text-on-safe-container dark:text-dark-on-safe-container'
      : record.tier === 2
        ? 'bg-caution-container dark:bg-dark-caution-container text-on-caution-container dark:text-dark-on-caution-container'
        : 'bg-alert-container dark:bg-dark-alert-container text-on-alert-container dark:text-dark-on-alert-container';

  const tierSummaryLabel =
    record.tier === 1
      ? '1st Alert: Non-Penal (₹0)'
      : record.tier === 2
        ? '2nd Alert: 50% Concession'
        : '3rd+ Violation: Standard Enforcement';

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-8 flex flex-col gap-gutter-xl">
      {/* Contextual Breadcrumb & Back Link */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Back to Tracking Dashboard</span>
        </button>
        <span className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          RECORD ID: {record.recordCode} · 30-DAY RETENTION
        </span>
      </div>

      {/* Item Header & Key Actions Bar */}
      <section className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg pb-gutter-lg border-b border-outline-variant dark:border-dark-outline-variant">
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <div className="inline-flex items-center gap-2 bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline px-3 py-1 rounded-sm">
                <span className="font-label text-label-sm text-primary dark:text-dark-primary">
                  IND
                </span>
                <span className="font-mono text-mono-md text-on-surface dark:text-dark-on-surface tabular-nums">
                  {record.plate}
                </span>
              </div>
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-sm font-label text-label-sm ${tierBadgeClass}`}
              >
                {tierSummaryLabel}
              </span>
              <span
                role="status"
                className="inline-flex items-center gap-1.5 bg-surface-subtle dark:bg-dark-surface-subtle text-on-surface dark:text-dark-on-surface border border-outline-variant dark:border-dark-outline-variant px-2.5 py-1 rounded-sm font-label text-label-sm"
              >
                {record.status === 'Acknowledged'
                  ? 'Acknowledged by Family'
                  : 'Delivered · Pending Ack'}
              </span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface dark:text-dark-on-surface text-balance">
              {record.zone} Detection
            </h1>
            <p className="font-body text-body-md text-on-surface-variant dark:text-dark-on-surface-variant">
              Captured {record.dateStr} at {record.timeStr} IST · Camera {record.cameraId} (
              {record.corridor})
            </p>
          </div>

          {/* Key Actions Row */}
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleAcknowledge}
              disabled={record.status === 'Acknowledged'}
              className="inline-flex items-center justify-center gap-gutter-sm bg-primary dark:bg-dark-primary text-on-primary dark:text-dark-on-primary px-4 py-2.5 rounded border border-primary dark:border-dark-primary hover:bg-on-primary-container dark:hover:bg-dark-on-primary-container disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary dark:focus-visible:outline-dark-primary transition-colors duration-state-change cursor-pointer font-label text-label-lg whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>
                {record.status === 'Acknowledged'
                  ? 'Family Acknowledged'
                  : 'Mark Family Acknowledged'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleFollowUpSms}
              className="inline-flex items-center justify-center gap-gutter-sm bg-surface-card dark:bg-dark-surface-card text-on-surface dark:text-dark-on-surface px-4 py-2.5 rounded border border-outline dark:border-dark-outline hover:bg-surface-subtle dark:hover:bg-dark-surface-subtle transition-colors duration-state-change cursor-pointer font-label text-label-lg whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Send Follow-Up Care SMS</span>
            </button>

            <button
              type="button"
              onClick={() => setContactDrawerOpen((prev) => !prev)}
              className="inline-flex items-center justify-center gap-gutter-sm bg-surface-card dark:bg-dark-surface-card text-on-surface dark:text-dark-on-surface px-4 py-2.5 rounded border border-outline dark:border-dark-outline hover:bg-surface-subtle dark:hover:bg-dark-surface-subtle transition-colors duration-state-change cursor-pointer font-label text-label-lg whitespace-nowrap"
            >
              <Edit3 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Update Opt-In Contact</span>
            </button>
          </div>
        </div>

        {/* Action Feedback Banner */}
        {feedback && (
          <div
            role="status"
            className="bg-safe-container dark:bg-dark-safe-container border border-safe/30 dark:border-dark-safe/40 rounded px-4 py-3 flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-sm">
              <ShieldCheck
                className="w-4 h-4 text-safe dark:text-dark-safe shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="font-body text-body-md text-on-safe-container dark:text-dark-on-safe-container">
                {feedback}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="font-label text-label-sm text-on-safe-container dark:text-dark-on-safe-container hover:underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Inline Update Contact Drawer */}
        {contactDrawerOpen && (
          <form
            onSubmit={handleSaveContact}
            className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded p-gutter-md flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md"
          >
            <label className="flex-1 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface dark:text-dark-on-surface">
                Trusted Family Contact (VAHAN OTP Verified)
              </span>
              <input
                type="tel"
                value={contactInput}
                onChange={(e) => setContactInput(e.target.value)}
                required
                className="w-full rounded border border-outline dark:border-dark-outline bg-surface-card dark:bg-dark-surface-card px-3 py-2 font-mono text-mono-md text-on-surface dark:text-dark-on-surface focus:border-primary dark:focus:border-dark-primary focus:outline-none tabular-nums"
              />
            </label>
            <button
              type="submit"
              className="bg-primary dark:bg-dark-primary text-on-primary dark:text-dark-on-primary px-4 py-2 rounded font-label text-label-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              Save Verified Contact
            </button>
          </form>
        )}
      </section>

      {/* Two-Column Detail Grid (12-column layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left Column (7 cols): ANPR Telemetry & 4-Stage Audit Timeline */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          {/* ANPR Camera Telemetry & Zone Context */}
          <article className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-on-surface dark:text-dark-on-surface">
                ANPR Camera Telemetry &amp; Zone Context
              </h2>
              <span className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {record.itmsNode}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md bg-surface dark:bg-dark-surface border border-outline-variant dark:border-dark-outline-variant rounded p-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                  Zone Limit
                </span>
                <span className="font-mono text-mono-md text-on-surface dark:text-dark-on-surface tabular-nums">
                  {record.zoneLimit} km/h
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                  Classification
                </span>
                <span className="font-body text-body-md text-alert dark:text-dark-alert font-medium">
                  Threshold Exceeded
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                  Vehicle Class
                </span>
                <span className="font-body text-body-md text-on-surface dark:text-dark-on-surface">
                  {record.vehicleClass}
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                  Hardware Cost
                </span>
                <span className="font-mono text-mono-md text-safe dark:text-dark-safe tabular-nums">
                  ₹0 (Existing)
                </span>
              </div>
            </div>

            <p className="font-body text-body-sm text-on-surface-variant dark:text-dark-on-surface-variant">
              Per FAS privacy protocol, exact km/h telemetry is withheld from the family SMS
              notification and purged from active logs after 30 days.
            </p>
          </article>

          {/* 4-Stage Audit & Dispatch Timeline */}
          <article className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface dark:text-dark-on-surface">
              Audit &amp; Dispatch Timeline
            </h2>

            <div className="flex flex-col divide-y divide-outline-variant dark:divide-dark-outline-variant">
              {record.timeline.map((step) => (
                <div
                  key={step.id}
                  className="py-3 flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-center gap-gutter-sm">
                    <CheckCircle2
                      className="w-4 h-4 text-safe dark:text-dark-safe shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span className="font-body text-body-md text-on-surface dark:text-dark-on-surface">
                      {step.label}
                    </span>
                  </div>
                  <span className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                    {step.time}
                  </span>
                </div>
              ))}
            </div>
          </article>
        </div>

        {/* Right Column (5 cols): Dispatched SMS & Monthly Concession Ledger */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          {/* Dispatched Family SMS & Consent Record */}
          <article className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-on-surface dark:text-dark-on-surface">
                Dispatched Family SMS
              </h2>
              <span className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {record.contact}
              </span>
            </div>

            <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between border-b border-outline-variant dark:border-dark-outline-variant pb-2">
                <span className="font-label text-label-lg text-on-surface dark:text-dark-on-surface">
                  IN-FAS-SAFETY
                </span>
                <span className="font-mono text-mono-sm text-on-surface-muted dark:text-dark-on-surface-variant tabular-nums">
                  {record.timeStr.slice(0, 5)} IST
                </span>
              </div>
              {(() => {
                const smsParts = buildSmsParts(record.timeStr.slice(0, 5), record.zone);
                return (
                  <p className="font-body text-body-md text-on-surface dark:text-dark-on-surface text-pretty leading-relaxed">
                    {smsParts.prefix}
                    <mark className="bg-caution-container dark:bg-dark-caution-container text-on-caution-container dark:text-dark-on-caution-container font-semibold px-1 py-0.5 rounded-sm box-decoration-clone">
                      {smsParts.highlight}
                    </mark>
                    {smsParts.suffix}
                  </p>
                );
              })()}
            </div>
          </article>

          {/* Monthly Concession Ledger */}
          <article className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-on-surface dark:text-dark-on-surface">
                Monthly Concession Ledger
              </h2>
              <span className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant">
                DEC 2026 CYCLE
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <div
                className={`border rounded p-3 flex items-center justify-between gap-2 ${
                  record.tier === 1
                    ? 'border-safe/40 dark:border-dark-safe/50 bg-safe-container/40 dark:bg-dark-safe-container/40'
                    : 'border-outline-variant dark:border-dark-outline-variant bg-surface dark:bg-dark-surface'
                }`}
              >
                <span
                  className={`font-body text-body-md ${
                    record.tier === 1
                      ? 'text-on-surface dark:text-dark-on-surface font-medium'
                      : 'text-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  1st Monthly Alert
                </span>
                <span
                  className={`font-label text-label-sm ${
                    record.tier === 1
                      ? 'text-on-safe-container dark:text-dark-on-safe-container'
                      : 'text-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {record.tier === 1 ? 'Active · ₹0 Fine' : 'Completed · ₹0 Fine'}
                </span>
              </div>

              <div
                className={`border rounded p-3 flex items-center justify-between gap-2 ${
                  record.tier === 2
                    ? 'border-caution/40 dark:border-dark-caution/50 bg-caution-container/40 dark:bg-dark-caution-container/40'
                    : 'border-outline-variant dark:border-dark-outline-variant bg-surface dark:bg-dark-surface'
                }`}
              >
                <span
                  className={`font-body text-body-md ${
                    record.tier === 2
                      ? 'text-on-surface dark:text-dark-on-surface font-medium'
                      : 'text-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  2nd Monthly Alert
                </span>
                <span
                  className={`font-label text-label-sm ${
                    record.tier === 2
                      ? 'text-on-caution-container dark:text-dark-on-caution-container'
                      : 'text-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {record.tier === 2
                    ? 'Active · 50% Concession'
                    : record.tier > 2
                      ? 'Completed · 50% Concession'
                      : 'Available · 50% Concession'}
                </span>
              </div>

              <div
                className={`border rounded p-3 flex items-center justify-between gap-2 ${
                  record.tier === 3
                    ? 'border-alert/40 dark:border-dark-alert/50 bg-alert-container/40 dark:bg-dark-alert-container/40'
                    : 'border-outline-variant dark:border-dark-outline-variant bg-surface dark:bg-dark-surface'
                }`}
              >
                <span
                  className={`font-body text-body-md ${
                    record.tier === 3
                      ? 'text-on-surface dark:text-dark-on-surface font-medium'
                      : 'text-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  3rd+ Violation
                </span>
                <span
                  className={`font-label text-label-sm ${
                    record.tier === 3
                      ? 'text-on-alert-container dark:text-dark-on-alert-container'
                      : 'text-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {record.tier === 3 ? 'Active · Standard e-Challan' : 'Standard e-Challan'}
                </span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </main>
  );
};
