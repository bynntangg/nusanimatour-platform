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
import type { CulturalEvent, EventStatus, RegionId } from '../types/models';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  EVENTS,
  REGIONS,
  getAllEventCategories,
  getAllEventProvinces,
} from '../services/dataService';
import { computeEventStatus } from '../services/progressionService';
import { t } from '../services/i18n';
import { EmptyState } from '../components/StateFeedback';
import { EventMediaSlot } from '../components/EventMediaSlot';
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

const PERIOD_TABS: { id: PeriodFilter; label: string }[] = [
  { id: 'ALL', label: 'Semua Periode' },
  { id: 'NEXT_3M', label: "3 Bulan (Des '26–Feb '27)" },
  { id: 'NEXT_4_6M', label: "4–6 Bulan (Mar–Jun '27)" },
  { id: 'CURATED_2027', label: 'Kalender Terkurasi 2027' },
];

export function renderEventStatusBadge(status: EventStatus) {
  if (status === 'Sedang Berlangsung') {
    return (
      <span className="badge badge-success">
        <Sparkles size={13} aria-hidden="true" />
        Sedang Berlangsung
      </span>
    );
  }
  if (status === 'Akan Datang') {
    return (
      <span className="badge badge-info">
        <Clock size={13} aria-hidden="true" />
        Akan Datang
      </span>
    );
  }
  if (status === 'Dibatalkan') {
    return (
      <span className="badge badge-danger">
        <Ban size={13} aria-hidden="true" />
        Dibatalkan
      </span>
    );
  }
  return (
    <span className="badge badge-neutral">
      <CheckCircle2 size={13} aria-hidden="true" />
      Selesai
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

  const enrichedEvents = useMemo(
    () =>
      EVENTS.map((ev) => ({
        ...ev,
        computedStatus: computeEventStatus(ev),
      })),
    [],
  );

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedEvents
      .filter((ev) => {
        if (statusTab !== 'ALL' && ev.computedStatus !== statusTab) return false;
        if (periodTab === 'NEXT_3M') {
          if (ev.event_date < '2026-12-01' || ev.event_date > '2027-02-28') return false;
        } else if (periodTab === 'NEXT_4_6M') {
          if (ev.event_date < '2027-03-01' || ev.event_date > '2027-06-30') return false;
        } else if (periodTab === 'CURATED_2027') {
          if (ev.isDemo) return false;
        }
        if (regionFilter !== 'all' && ev.regionId !== regionFilter) return false;
        if (provinceFilter !== 'all' && ev.province !== provinceFilter) return false;
        if (destinationFilter !== 'all' && ev.destinationSlug !== destinationFilter) {
          return false;
        }
        if (categoryFilter !== 'all' && ev.category !== categoryFilter) return false;
        if (dateFilter && !ev.event_date.startsWith(dateFilter)) return false;
        if (!q) return true;
        return (
          ev.title.toLowerCase().includes(q) ||
          ev.location.toLowerCase().includes(q) ||
          ev.destination.toLowerCase().includes(q) ||
          ev.organizer.toLowerCase().includes(q) ||
          ev.province.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.event_date.localeCompare(b.event_date));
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
        badgeText={`${EVENTS.length} Agenda Pilihan`}
        title="Event Discovery Nusantara"
        description={`${t(lang, 'demoEventBanner')} — festival budaya, kuliner, seni, olahraga, dan pameran pariwisata.`}
      />

      <div className="stack-sm">
        <div
          className="chip-row mobile-chip-scroll"
          role="tablist"
          aria-label="Filter status event"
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
              {tab === 'ALL' ? 'Semua Status' : tab}
            </button>
          ))}
        </div>

        <div
          className="chip-row mobile-chip-scroll"
          role="group"
          aria-label="Filter periode waktu mendatang"
        >
          {PERIOD_TABS.map((pt) => (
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
      <section className="card" aria-label="Pencarian dan Filter Event">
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
                Cari Event / Lokasi / Penyelenggara
              </label>
              <input
                id="event-search"
                type="search"
                className="input"
                style={{ paddingLeft: '2.2rem' }}
                placeholder="Cari event atau lokasi..."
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
              Filter{activeAdvancedCount > 0 ? ` (${activeAdvancedCount})` : ''}
            </button>
          </div>

          <div className="row-between" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <span>
              Menampilkan {filteredEvents.length} dari {EVENTS.length} event terdaftar
            </span>
            {(query || activeAdvancedCount > 0 || statusTab !== 'ALL' || periodTab !== 'ALL') && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                Reset Filter
              </button>
            )}
          </div>
        </div>
      </section>

      {filteredEvents.length === 0 ? (
        <EmptyState
          title="Event tidak ditemukan"
          description="Tidak ada event yang sesuai dengan filter yang dipilih."
          actionLabel="Tampilkan Semua Event"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid events-cards-grid">
          {filteredEvents.map((ev) => (
            <article key={ev.id} className="card event-visual-card">
              <button
                type="button"
                className="event-slot-trigger"
                aria-label={`Buka detail foto dan informasi ${ev.title}`}
                onClick={() => setSelectedEvent(ev)}
              >
                <EventMediaSlot event={ev} compact />
              </button>
              <div className="card-body stack-sm" style={{ flex: 1 }}>
                <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
                  <button
                    type="button"
                    className="event-title-trigger"
                    onClick={() => setSelectedEvent(ev)}
                  >
                    {ev.title}
                  </button>
                </h2>

                <div className="event-compact-meta">
                  <span className="event-meta-row">
                    <Calendar size={14} color="var(--brand-primary)" aria-hidden="true" />
                    <span>
                      <strong>Jadwal:</strong> {ev.event_date}
                      {ev.end_date ? ` s.d. ${ev.end_date}` : ''} ({ev.startTime}–{ev.endTime})
                    </span>
                  </span>
                  <span className="event-meta-row">
                    <MapPin size={14} color="var(--brand-primary)" aria-hidden="true" />
                    <span>
                      <strong>Lokasi:</strong> {ev.location}, {ev.province}
                    </span>
                  </span>
                  <span className="event-meta-row">
                    <Compass size={14} color="var(--brand-primary)" aria-hidden="true" />
                    <span>
                      <strong>Kawasan Wisata:</strong> {ev.destination}
                    </span>
                  </span>
                </div>

                <div style={{ marginTop: 'auto', paddingTop: '0.25rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelectedEvent(ev)}
                  >
                    Detail Event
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
                Filter Detail Event
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Tutup filter event"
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
                  Wilayah / Pulau
                </label>
                <select
                  id="event-region"
                  className="select"
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value as RegionId | 'all')}
                >
                  <option value="all">Semua Wilayah</option>
                  {REGIONS.map((r) => (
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
                  Provinsi
                </label>
                <select
                  id="event-province"
                  className="select"
                  value={provinceFilter}
                  onChange={(e) => setProvinceFilter(e.target.value)}
                >
                  <option value="all">Semua Provinsi</option>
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
                  Destinasi Terkait
                </label>
                <select
                  id="event-destination"
                  className="select"
                  value={destinationFilter}
                  onChange={(e) => setDestinationFilter(e.target.value)}
                >
                  <option value="all">Semua Destinasi</option>
                  {DESTINATIONS.map((d) => (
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
                  Kategori Kegiatan
                </label>
                <select
                  id="event-category"
                  className="select"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">Semua Kategori</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="event-month"
                  style={{ display: 'block', fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.3rem' }}
                >
                  Filter Bulan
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
                Reset Filter
              </button>
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={() => setFilterModalOpen(false)}
              >
                Terapkan ({filteredEvents.length})
              </button>
            </div>
          </div>
        </div>
      )}

      <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
};
