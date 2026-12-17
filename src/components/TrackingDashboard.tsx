import React, { useMemo, useState } from 'react';
import { Check, ChevronRight, Search } from 'lucide-react';
import { DEPLOYMENT_ZONES } from '../data/initialData';
import { DetectionRecord, TableFilterKey } from '../types/fas';

interface TrackingDashboardProps {
  detections: DetectionRecord[];
  onMarkAcknowledged: (id: string) => void;
  onInspectRecord: (id: string) => void;
}

const FILTER_OPTIONS: { key: TableFilterKey; label: string }[] = [
  { key: 'all', label: 'All Detections' },
  { key: '1st Alert: Non-Penal', label: '1st Alert: Non-Penal' },
  { key: '2nd Alert: 50% Concession', label: '2nd Alert: 50% Concession' },
  { key: '3rd+ Violation: Standard Enforcement', label: '3rd+ Violation' },
  { key: 'Acknowledged', label: 'Acknowledged' },
];

export const TrackingDashboard: React.FC<TrackingDashboardProps> = ({
  detections,
  onMarkAcknowledged,
  onInspectRecord,
}) => {
  const [activeFilter, setActiveFilter] = useState<TableFilterKey>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [zoneFilter, setZoneFilter] = useState<string>('all');

  const kpiCounts = useMemo(() => {
    let tier1 = 0;
    let tier2 = 0;
    let tier3 = 0;
    let acknowledged = 0;
    for (const row of detections) {
      if (row.tier === 1) tier1++;
      else if (row.tier === 2) tier2++;
      else tier3++;
      if (row.status === 'Acknowledged') acknowledged++;
    }
    return { tier1, tier2, tier3, acknowledged };
  }, [detections]);

  const filteredDetections = useMemo(() => {
    const query = searchQuery.trim().toUpperCase().replace(/\s+/g, '');
    return detections.filter((row) => {
      const matchesFilter =
        activeFilter === 'all' ||
        row.tierKey === activeFilter ||
        row.status === activeFilter;

      const matchesZone = zoneFilter === 'all' || row.zone === zoneFilter;

      const plateNormalized = row.plate.toUpperCase().replace(/\s+/g, '');
      const matchesSearch = query.length === 0 || plateNormalized.includes(query);

      return matchesFilter && matchesZone && matchesSearch;
    });
  }, [detections, activeFilter, zoneFilter, searchQuery]);

  const resetFilters = () => {
    setActiveFilter('all');
    setZoneFilter('all');
    setSearchQuery('');
  };

  return (
    <section
      id="dashboard"
      className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-16 border-b border-outline-variant dark:border-dark-outline-variant"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface dark:text-dark-on-surface text-balance">
            Driver Tracking &amp; 2-Violation Monthly Concession Policy
          </h2>
          <p className="font-body text-body-md text-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
            A progressive behavioral framework that prioritizes family-led correction on the first
            two monthly detections before standard enforcement applies.
          </p>
        </div>
        <div className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
          <span>{detections.length} Total Detections</span>
          <span className="mx-2" aria-hidden="true">
            ·
          </span>
          <span>{kpiCounts.acknowledged} Family Acknowledged</span>
        </div>
      </div>

      {/* Top Row: 3 Clean KPI Policy Cards with Live Counts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch mb-gutter-xl">
        <article className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md h-full">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant uppercase">
              Tier 01 · ₹0 Fine
            </span>
            <span className="font-mono text-mono-md text-safe dark:text-dark-safe tabular-nums">
              {kpiCounts.tier1} {kpiCounts.tier1 === 1 ? 'record' : 'records'}
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-headline text-headline-sm text-on-surface dark:text-dark-on-surface">
              1st Alert: Non-Penal
            </h3>
            <p className="font-body text-body-md text-on-surface-variant dark:text-dark-on-surface-variant">
              Family Awareness Only (₹0 Fine). Gentle SMS dispatched to pre-consented contact.
            </p>
          </div>
        </article>

        <article className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md h-full">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant uppercase">
              Tier 02 · 50% Concession
            </span>
            <span className="font-mono text-mono-md text-caution dark:text-dark-caution tabular-nums">
              {kpiCounts.tier2} {kpiCounts.tier2 === 1 ? 'record' : 'records'}
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-headline text-headline-sm text-on-surface dark:text-dark-on-surface">
              2nd Alert: 50% Concession
            </h3>
            <p className="font-body text-body-md text-on-surface-variant dark:text-dark-on-surface-variant">
              50% Concession Fine + Family Alert. Reinforces behavioral habit before full penalties.
            </p>
          </div>
        </article>

        <article className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md h-full">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant uppercase">
              Tier 03+ · Standard Challan
            </span>
            <span className="font-mono text-mono-md text-alert dark:text-dark-alert tabular-nums">
              {kpiCounts.tier3} {kpiCounts.tier3 === 1 ? 'record' : 'records'}
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-headline text-headline-sm text-on-surface dark:text-dark-on-surface">
              3rd+ Violation: Standard Enforcement
            </h3>
            <p className="font-body text-body-md text-on-surface-variant dark:text-dark-on-surface-variant">
              Standard Enforcement Escalation. Full statutory e-Challan issued via VAHAN portal.
            </p>
          </div>
        </article>
      </div>

      {/* Search, Zone Dropdown & Policy Tier Filter Bar */}
      <div className="flex flex-col gap-gutter-md mb-gutter-md">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-gutter-sm">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm flex-1">
            {/* Search by Vehicle Plate */}
            <div className="relative flex-1 max-w-xs">
              <Search
                className="w-4 h-4 text-on-surface-muted dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by vehicle plate..."
                aria-label="Filter by vehicle plate"
                className="w-full rounded border border-outline dark:border-dark-outline bg-surface-card dark:bg-dark-surface-card pl-9 pr-3 py-2 font-mono text-mono-sm text-on-surface dark:text-dark-on-surface placeholder:text-on-surface-muted focus:border-primary dark:focus:border-dark-primary focus:outline-none uppercase tabular-nums"
              />
            </div>

            {/* Zone Filter Dropdown */}
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              aria-label="Filter by deployment zone"
              className="rounded border border-outline dark:border-dark-outline bg-surface-card dark:bg-dark-surface-card px-3 py-2 font-body text-body-sm text-on-surface dark:text-dark-on-surface focus:border-primary dark:focus:border-dark-primary focus:outline-none"
            >
              <option value="all">All Deployment Zones</option>
              {DEPLOYMENT_ZONES.map((z) => (
                <option key={z.name} value={z.name}>
                  {z.name} ({z.limit} km/h)
                </option>
              ))}
            </select>
          </div>

          <span className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            Showing {filteredDetections.length} of {detections.length} records
          </span>
        </div>

        {/* Policy Tier Filter Buttons */}
        <div
          className="flex flex-wrap items-center gap-gutter-sm"
          role="group"
          aria-label="Filter by Policy Tier"
        >
          {FILTER_OPTIONS.map((opt) => {
            const isActive = activeFilter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setActiveFilter(opt.key)}
                className={`px-3 py-1.5 rounded border font-label text-label-sm transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-primary dark:border-dark-primary bg-primary dark:bg-dark-primary text-on-primary dark:text-dark-on-primary'
                    : 'border-outline-variant dark:border-dark-outline-variant bg-surface-card dark:bg-dark-surface-card text-on-surface-variant dark:text-dark-on-surface-variant hover:bg-surface-subtle dark:hover:bg-dark-surface-subtle'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Data Table */}
      <div className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle dark:bg-dark-surface-subtle border-b border-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th
                  scope="col"
                  className="px-4 py-3 text-label-sm font-label text-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider whitespace-nowrap"
                >
                  Timestamp
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-label-sm font-label text-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider whitespace-nowrap"
                >
                  Vehicle Plate
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-label-sm font-label text-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider whitespace-nowrap"
                >
                  Deployment Zone
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-label-sm font-label text-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider whitespace-nowrap"
                >
                  Registered Contact
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-label-sm font-label text-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider whitespace-nowrap"
                >
                  Policy Tier
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-label-sm font-label text-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider whitespace-nowrap"
                >
                  Alert Status
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-label-sm font-label text-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider text-right whitespace-nowrap"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant dark:divide-dark-outline-variant">
              {filteredDetections.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-gutter-sm">
                      <p className="font-body text-body-md text-on-surface-variant dark:text-dark-on-surface-variant">
                        No detection records match the current plate or zone filters.
                      </p>
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="px-3.5 py-1.5 rounded border border-outline dark:border-dark-outline bg-surface dark:bg-dark-surface font-label text-label-sm text-on-surface dark:text-dark-on-surface hover:bg-surface-subtle dark:hover:bg-dark-surface-subtle cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredDetections.map((row) => {
                  const tierBadgeClass =
                    row.tier === 1
                      ? 'bg-safe-container dark:bg-dark-safe-container text-on-safe-container dark:text-dark-on-safe-container'
                      : row.tier === 2
                        ? 'bg-caution-container dark:bg-dark-caution-container text-on-caution-container dark:text-dark-on-caution-container'
                        : 'bg-alert-container dark:bg-dark-alert-container text-on-alert-container dark:text-dark-on-alert-container';

                  return (
                    <tr
                      key={row.id}
                      className={`transition-colors duration-surface-enter ${
                        row.isNew
                          ? 'bg-primary-container/25 dark:bg-dark-primary-container/25'
                          : 'hover:bg-surface dark:hover:bg-dark-surface'
                      }`}
                    >
                      <td className="px-4 py-3.5 font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                        {row.timestamp}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-mono-sm text-on-surface dark:text-dark-on-surface font-medium tabular-nums whitespace-nowrap">
                        {row.plate}
                      </td>
                      <td className="px-4 py-3.5 font-body text-body-md text-on-surface dark:text-dark-on-surface whitespace-nowrap">
                        {row.zone}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                        {row.contact}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-sm font-label text-label-sm ${tierBadgeClass}`}
                        >
                          {row.tierKey}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`font-body text-body-sm ${
                            row.status === 'Acknowledged'
                              ? 'text-safe dark:text-dark-safe font-medium'
                              : 'text-on-surface-variant dark:text-dark-on-surface-variant'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-3">
                          {row.status === 'Delivered' && (
                            <button
                              type="button"
                              onClick={() => onMarkAcknowledged(row.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline dark:border-dark-outline bg-surface dark:bg-dark-surface font-label text-label-sm text-on-surface dark:text-dark-on-surface hover:bg-surface-subtle dark:hover:bg-dark-surface-subtle transition-colors duration-state-change cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                              <span>Mark Acknowledged</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onInspectRecord(row.id)}
                            className="inline-flex items-center gap-0.5 font-label text-label-sm text-primary dark:text-dark-primary hover:underline cursor-pointer"
                          >
                            <span>Inspect</span>
                            <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
