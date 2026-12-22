import React, { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import type { CulturalEvent, EventStatus, LanguageCode, RegionId } from '../types/models';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  EVENTS,
  REGIONS,
  getAllEventCategories,
  getAllEventProvinces,
} from '../services/dataService';
import { computeEventStatus } from '../services/progressionService';
import {
  t,
  tr,
  translateEventCategory,
  translateEventStatus,
} from '../services/i18n';
import {
  localizeDestination,
  localizeEvent,
  localizeRegion,
} from '../services/contentI18n';
import { EmptyState } from '../components/StateFeedback';
import { EventDetailModal } from '../components/EventDetailModal';
import { PageHeroBanner } from '../components/PageVisuals';

const STATUS_TABS: ('ALL' | EventStatus)[] = [
  'ALL',
  'Akan Datang',
  'Sedang Berlangsung',
  'Selesai',
  'Dibatalkan',
];

type PeriodFilter = 'ALL' | 'NEXT_3M' | 'NEXT_4_6M' | 'CURATED_2027';

export function renderEventStatusBadge(status: EventStatus, lang: LanguageCode = 'id') {
  const label = translateEventStatus(lang, status);
  if (status === 'Sedang Berlangsung') {
    return (
      <span className="badge badge-success">
        <Sparkles size={13} aria-hidden="true" />
        {label}
      </span>
    );
  }
  if (status === 'Akan Datang') {
    return (
      <span className="badge badge-info">
        <Clock size={13} aria-hidden="true" />
        {label}
      </span>
    );
  }
  if (status === 'Dibatalkan') {
    return (
      <span className="badge badge-danger">
        <Ban size={13} aria-hidden="true" />
        {label}
      </span>
    );
  }
  return (
    <span className="badge badge-neutral">
      <CheckCircle2 size={13} aria-hidden="true" />
      {label}
    </span>
  );
}

export const EventsPage: React.FC = () => {
  const { state } = useApp();
  const lang = state.user.preferences.language;

  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionId | 'all'>('all');
  const [provinceFilter, setProvinceFilter] = useState('all');
  const [destinationFilter, setDestinationFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [statusTab, setStatusTab] = useState<'ALL' | EventStatus>('ALL');
  const [periodTab, setPeriodTab] = useState<PeriodFilter>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<CulturalEvent | null>(null);
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  useEffect(() => {
    if (!filterModalOpen) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFilterModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filterModalOpen]);

  const categories = useMemo(() => getAllEventCategories(), []);
  const provinces = useMemo(() => getAllEventProvinces(), []);
  const localizedRegions = useMemo(
    () => REGIONS.map((r) => localizeRegion(r, lang)),
    [lang],
  );
  const localizedDestinations = useMemo(
    () => DESTINATIONS.map((d) => localizeDestination(d, lang)),
    [lang],
  );

  const periodTabs: { id: PeriodFilter; label: string }[] = useMemo(
    () => [
      { id: 'ALL', label: t(lang, 'eventsPeriodAll') },
      { id: 'NEXT_3M', label: t(lang, 'eventsPeriod3M') },
      { id: 'NEXT_4_6M', label: t(lang, 'eventsPeriod4_6M') },
      { id: 'CURATED_2027', label: t(lang, 'eventsPeriodCurated') },
    ],
    [lang],
  );

  const enrichedEvents = useMemo(
    () =>
      EVENTS.map((ev) => ({
        raw: ev,
        localized: localizeEvent(ev, lang),
        computedStatus: computeEventStatus(ev),
      })),
    [lang],
  );

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedEvents
      .filter(({ raw, localized, computedStatus }) => {
        if (statusTab !== 'ALL' && computedStatus !== statusTab) return false;
        if (periodTab === 'NEXT_3M') {
          if (raw.event_date < '2026-12-01' || raw.event_date > '2027-02-28') return false;
        } else if (periodTab === 'NEXT_4_6M') {
          if (raw.event_date < '2027-03-01' || raw.event_date > '2027-06-30') return false;
        } else if (periodTab === 'CURATED_2027') {
          if (raw.isDemo) return false;
        }
        if (regionFilter !== 'all' && raw.regionId !== regionFilter) return false;
        if (provinceFilter !== 'all' && raw.province !== provinceFilter) return false;
        if (destinationFilter !== 'all' && raw.destinationSlug !== destinationFilter) {
          return false;
        }
        if (categoryFilter !== 'all' && raw.category !== categoryFilter) return false;
        if (dateFilter && !raw.event_date.startsWith(dateFilter)) return false;
        if (!q) return true;
        return [
          localized.title,
          localized.location,
          localized.destination,
          localized.organizer,
          localized.province,
          raw.title,
          raw.location,
          raw.destination,
          raw.organizer,
          raw.province,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => a.raw.event_date.localeCompare(b.raw.event_date));
  }, [
    enrichedEvents,
    query,
    regionFilter,
    provinceFilter,
    destinationFilter,
    categoryFilter,
    dateFilter,
    statusTab,
    periodTab,
  ]);

  const activeAdvancedCount =
    (regionFilter !== 'all' ? 1 : 0) +
    (provinceFilter !== 'all' ? 1 : 0) +
    (destinationFilter !== 'all' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (dateFilter ? 1 : 0);

  const resetFilters = () => {
    setQuery('');
    setRegionFilter('all');
    setProvinceFilter('all');
    setDestinationFilter('all');
    setCategoryFilter('all');
    setDateFilter('');
    setStatusTab('ALL');
    setPeriodTab('ALL');
  };

  return (
    <div className="stack-lg">
      <PageHeroBanner
        variant="events"
        showArt={false}
        badgeText={t(lang, 'eventsBadgeCount', { n: EVENTS.length })}
        title={t(lang, 'eventsHeroTitle')}
        description={t(lang, 'demoEventBanner')}
      />

      <div className="stack-sm">
        <div
          className="chip-row mobile-chip-scroll"
          role="tablist"
          aria-label={t(lang, 'eventsHeroTitle')}
        >
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={statusTab === tab}
              className={`filter-chip ${statusTab === tab ? 'active' : ''}`}
              onClick={() => setStatusTab(tab)}
            >
              {tab === 'ALL' ? t(lang, 'eventsAllStatus') : translateEventStatus(lang, tab)}
            </button>
          ))}
        </div>

        <div
          className="chip-row mobile-chip-scroll"
          role="group"
          aria-label={t(lang, 'eventsPeriodAll')}
        >
          {periodTabs.map((pt) => (
            <button
              key={pt.id}
              type="button"
              className={`filter-chip ${periodTab === pt.id ? 'active' : ''}`}
              aria-pressed={periodTab === pt.id}
              onClick={() => setPeriodTab(pt.id)}
            >
              {pt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Compact Single-Row Search & Filter Modal Trigger */}
      <section className="card" aria-label={t(lang, 'eventsFilterTitle')}>
        <div className="card-body stack-sm" style={{ padding: '0.85rem 1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
              <Search
                size={16}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <label htmlFor="event-search" className="sr-only">
                {t(lang, 'eventsSearchPlaceholder')}
              </label>
              <input
                id="event-search"
                type="search"
                className="input"
                style={{ paddingLeft: '2.2rem' }}
                placeholder={t(lang, 'eventsSearchPlaceholder')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <button
              type="button"
              className={`btn btn-sm ${activeAdvancedCount > 0 ? 'btn-gold' : 'btn-primary'}`}
              style={{ flexShrink: 0, minHeight: '44px' }}
              onClick={() => setFilterModalOpen(true)}
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              {t(lang, 'destFilterBtn')}
              {activeAdvancedCount > 0 ? ` (${activeAdvancedCount})` : ''}
            </button>
          </div>

          <div className="row-between" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <span>
              {t(lang, 'eventsShowingOf', {
                shown: filteredEvents.length,
                total: EVENTS.length,
              })}
            </span>
            {(query || activeAdvancedCount > 0 || statusTab !== 'ALL' || periodTab !== 'ALL') && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                {t(lang, 'destResetFilter')}
              </button>
            )}
          </div>
        </div>
      </section>

      {filteredEvents.length === 0 ? (
        <EmptyState
          title={t(lang, 'eventsEmptyTitle')}
          description={t(lang, 'eventsEmptyDesc')}
          actionLabel={t(lang, 'eventsShowAllBtn')}
          onAction={resetFilters}
        />
      ) : (
        <div className="grid events-cards-grid">
          {filteredEvents.map(({ localized, computedStatus }) => (
            <article key={localized.id} className="card event-visual-card">
              <div className="card-body stack-sm" style={{ flex: 1 }}>
                <div className="row-between" style={{ gap: '0.4rem', alignItems: 'center' }}>
                  <span className="retro-mono-kicker" style={{ color: 'var(--coral)' }}>
                    {translateEventCategory(lang, localized.category)}
                  </span>
                  {renderEventStatusBadge(computedStatus, lang)}
                </div>

                <h2 style={{ margin: 0, fontSize: '1.12rem' }}>
                  <button
                    type="button"
                    className="event-title-trigger"
                    onClick={() => setSelectedEvent(localized)}
                  >
                    {localized.title}
                  </button>
                </h2>

                <p
                  style={{
                    margin: 0,
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                  }}
                >
                  {localized.description}
                </p>

                <div className="event-compact-meta">
                  <span className="event-meta-row">
                    <Calendar size={14} color="var(--brand-primary)" aria-hidden="true" />
                    <span>
                      <strong>{t(lang, 'homeScheduleLabel')}:</strong> {localized.event_date}
                      {localized.end_date ? ` — ${localized.end_date}` : ''} ({localized.startTime}–
                      {localized.endTime})
                    </span>
                  </span>
                  <span className="event-meta-row">
                    <MapPin size={14} color="var(--brand-primary)" aria-hidden="true" />
                    <span>
                      <strong>{t(lang, 'homeLocationLabel')}:</strong> {localized.location},{' '}
                      {localized.province}
                    </span>
                  </span>
                  <span className="event-meta-row">
                    <Compass size={14} color="var(--brand-primary)" aria-hidden="true" />
                    <span>
                      <strong>{t(lang, 'homeTourismAreaLabel')}:</strong> {localized.destination}
                    </span>
                  </span>
                </div>

                <div style={{ marginTop: 'auto', paddingTop: '0.3rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    aria-label={tr(lang, {
                      id: `Buka detail informasi ${localized.title}`,
                      en: `Open event details ${localized.title}`,
                      ja: `${localized.title}の詳細を開く`,
                      zh: `打开活动详情 ${localized.title}`,
                      ko: `${localized.title} 상세 열기`,
                      fr: `Voir les détails ${localized.title}`,
                    })}
                    onClick={() => setSelectedEvent(localized)}
                  >
                    {t(lang, 'homeEventDetailBtn')}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Advanced Event Filters Modal */}
      {filterModalOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFilterModalOpen(false);
          }}
        >
          <div
            className="modal-card stack-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-filter-modal-title"
          >
            <div className="row-between">
              <h2 id="event-filter-modal-title" style={{ margin: 0, fontSize: '1.12rem' }}>
                {t(lang, 'eventsFilterTitle')}
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label={t(lang, 'langCloseBtn')}
                onClick={() => setFilterModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-2">
              <div>
                <label
                  htmlFor="event-region"
                  style={{ display: 'block', fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.3rem' }}
                >
                  {t(lang, 'destChooseRegion')}
                </label>
                <select
                  id="event-region"
                  className="select"
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value as RegionId | 'all')}
                >
                  <option value="all">{t(lang, 'exploreAllCount', { n: EVENTS.length })}</option>
                  {localizedRegions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="event-province"
                  style={{ display: 'block', fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.3rem' }}
                >
                  {tr(lang, {
                    id: 'Provinsi',
                    en: 'Province',
                    ja: '州・地域',
                    zh: '省份',
                    ko: '주 (Province)',
                    fr: 'Province',
                  })}
                </label>
                <select
                  id="event-province"
                  className="select"
                  value={provinceFilter}
                  onChange={(e) => setProvinceFilter(e.target.value)}
                >
                  <option value="all">
                    {tr(lang, {
                      id: 'Semua Provinsi',
                      en: 'All Provinces',
                      ja: 'すべての州',
                      zh: '全部省份',
                      ko: '전체 주',
                      fr: 'Toutes les provinces',
                    })}
                  </option>
                  {provinces.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="event-destination"
                  style={{ display: 'block', fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.3rem' }}
                >
                  {t(lang, 'homeTourismAreaLabel')}
                </label>
                <select
                  id="event-destination"
                  className="select"
                  value={destinationFilter}
                  onChange={(e) => setDestinationFilter(e.target.value)}
                >
                  <option value="all">{t(lang, 'destShowAllBtn')}</option>
                  {localizedDestinations.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="event-category"
                  style={{ display: 'block', fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.3rem' }}
                >
                  {t(lang, 'destChooseCat')}
                </label>
                <select
                  id="event-category"
                  className="select"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">{t(lang, 'destAllCat')}</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {translateEventCategory(lang, c)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="event-month"
                  style={{ display: 'block', fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.3rem' }}
                >
                  {tr(lang, {
                    id: 'Filter Bulan',
                    en: 'Month Filter',
                    ja: '月別フィルター',
                    zh: '按月份筛选',
                    ko: '월별 필터',
                    fr: 'Filtrer par mois',
                  })}
                </label>
                <input
                  id="event-month"
                  type="month"
                  className="input"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                />
              </div>
            </div>

            <div className="row-between">
              <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
                {t(lang, 'destResetFilter')}
              </button>
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={() => setFilterModalOpen(false)}
              >
                {t(lang, 'destApplyFilter', { n: filteredEvents.length })}
              </button>
            </div>
          </div>
        </div>
      )}

      <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
};
