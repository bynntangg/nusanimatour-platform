import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ban,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  Info,
  MapPin,
  Search,
  Sparkles,
  Ticket,
  UserCheck,
} from 'lucide-react';
import type { EventStatus, RegionId } from '../types/models';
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
  { id: 'NEXT_3M', label: '3 Bulan Mendatang (Des 2026–Feb 2027)' },
  { id: 'NEXT_4_6M', label: '4–6 Bulan Mendatang (Mar–Jun 2027)' },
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
  const { state, isItemSaved, toggleSavedItem } = useApp();
  const lang = state.user.preferences.language;

  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionId | 'all'>('all');
  const [provinceFilter, setProvinceFilter] = useState('all');
  const [destinationFilter, setDestinationFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [statusTab, setStatusTab] = useState<'ALL' | EventStatus>('ALL');
  const [periodTab, setPeriodTab] = useState<PeriodFilter>('ALL');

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
        badgeText="Kegiatan Pariwisata • PRD v2.0"
        title="Event Discovery Nusantara"
        description="Temukan festival budaya, festival kuliner, pertunjukan seni, kegiatan olahraga, dan pameran pariwisata dari berbagai daerah Indonesia."
      >
        <div className="chip-row">
          <span className="badge badge-gold">{EVENTS.length} Agenda Pilihan</span>
          <span className="btn btn-sm btn-hero-glass" style={{ cursor: 'default' }}>
            {categories.length} Kategori • 6 Wilayah
          </span>
        </div>
      </PageHeroBanner>

      <div className="notice-banner notice-demo" role="note">
        <Info size={19} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
        <div>
          <strong>{t(lang, 'demoEventBanner')}.</strong> Katalog memuat gabungan
          referensi kalender festival Indonesia 2027 (termasuk agenda tentatif adat/KEN)
          serta item simulasi prototipe; pastikan tanggal final pada portal penyelenggara.
        </div>
      </div>

      <div className="stack-sm">
        <div className="chip-row" role="tablist" aria-label="Filter status event">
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

        <div className="chip-row" role="group" aria-label="Filter periode waktu mendatang">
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

      <section className="card" aria-label="Pencarian dan Filter Event">
        <div className="card-body stack-md">
          <div className="grid grid-3">
            <div>
              <label
                htmlFor="event-search"
                style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.3rem' }}
              >
                Cari Event / Lokasi / Penyelenggara
              </label>
              <div style={{ position: 'relative' }}>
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
                <input
                  id="event-search"
                  type="search"
                  className="input"
                  style={{ paddingLeft: '2.25rem' }}
                  placeholder="Festival, lokasi, atau penyelenggara..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="event-region"
                style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.3rem' }}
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
                style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.3rem' }}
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
                style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.3rem' }}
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
                style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.3rem' }}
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
                style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.3rem' }}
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
            <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Menampilkan {filteredEvents.length} dari {EVENTS.length} event terdaftar
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
              Reset Filter
            </button>
          </div>
        </div>
      </section>

      {filteredEvents.length === 0 ? (
        <EmptyState
          title="Event tidak ditemukan"
          description="Tidak ada event yang sesuai dengan filter wilayah, kategori, tanggal, atau status yang dipilih."
          actionLabel="Tampilkan Semua Event"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-2">
          {filteredEvents.map((ev) => {
            const saved = isItemSaved('event', ev.id);
            const hasReminder = state.reminders.some((r) => r.eventId === ev.id);
            return (
              <article key={ev.id} className="card event-visual-card">
                <EventMediaSlot event={ev} compact />
                <div className="card-body stack-sm" style={{ flex: 1 }}>
                  <div className="row-between">
                    <div className="chip-row">
                      <span className={`badge ${ev.isDemo ? 'badge-neutral' : 'badge-gold'}`}>
                        {ev.isDemo ? 'Simulasi Prototipe' : 'Kalender 2027 • Terkurasi'}
                      </span>
                      <span className="badge badge-brand">{ev.region}</span>
                      <span className="badge badge-neutral">{ev.category}</span>
                      {renderEventStatusBadge(ev.computedStatus)}
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${saved ? 'btn-gold' : 'btn-secondary'}`}
                      aria-pressed={saved}
                      aria-label={saved ? `Hapus simpanan ${ev.title}` : `Simpan ${ev.title}`}
                      onClick={() => toggleSavedItem('event', ev.id)}
                    >
                      {saved ? (
                        <BookmarkCheck size={15} aria-hidden="true" />
                      ) : (
                        <Bookmark size={15} aria-hidden="true" />
                      )}
                      {saved ? 'Tersimpan' : 'Simpan'}
                    </button>
                  </div>

                  <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{ev.title}</h2>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.28rem',
                      fontSize: '0.86rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Calendar size={14} color="var(--brand-primary)" aria-hidden="true" />
                      <strong>Jadwal:</strong> {ev.event_date}
                      {ev.end_date ? ` s.d. ${ev.end_date}` : ''} ({ev.startTime}–
                      {ev.endTime})
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <MapPin size={14} color="var(--brand-primary)" aria-hidden="true" />
                      <span>
                        <strong>Lokasi:</strong> {ev.location} • {ev.province}
                      </span>
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Compass size={14} color="var(--brand-primary)" aria-hidden="true" />
                      <span>
                        <strong>Kawasan Wisata:</strong>{' '}
                        <Link
                          to={`/destinasi/${ev.destinationSlug}`}
                          style={{ fontWeight: 700, color: 'var(--brand-primary)' }}
                        >
                          {ev.destination}
                        </Link>
                      </span>
                    </span>
                  </div>

                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    {ev.description}
                  </p>

                  <div
                    style={{
                      background: 'var(--bg-subtle)',
                      padding: '0.65rem 0.78rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.82rem',
                      color: 'var(--text-secondary)',
                      marginTop: 'auto',
                    }}
                    className="stack-sm"
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem' }}>
                      <Ticket size={14} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                      <div>
                        <strong>Tiket & Akses:</strong> {ev.ticketInformation}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem' }}>
                      <UserCheck size={14} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                      <div>
                        <strong>Penyelenggara:</strong> {ev.organizer}
                        {hasReminder ? ' • Pengingat aktif' : ''}
                      </div>
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                      Referensi: {ev.source} (diperbarui {ev.lastUpdated})
                    </div>
                  </div>

                  <div className="row-between" style={{ marginTop: '0.25rem' }}>
                    <div className="chip-row">
                      {ev.officialUrl && (
                        <a
                          href={ev.officialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-secondary btn-sm"
                        >
                          Portal Resmi
                          <ExternalLink size={13} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                    <Link to={`/events/${ev.id}`} className="btn btn-primary btn-sm">
                      Detail Event
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
