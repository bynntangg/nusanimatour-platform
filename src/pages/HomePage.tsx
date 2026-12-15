import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Compass,
  Globe,
  Info,
  MapPin,
  Play,
  QrCode,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BADGES,
  DESTINATIONS,
  EVENTS,
  QUESTS,
  REGIONS,
  getDestinationBySlug,
  getDestinationsByRegion,
} from '../services/dataService';
import { computeEventStatus } from '../services/progressionService';
import { t } from '../services/i18n';
import type { CulturalEvent } from '../types/models';
import { EventDetailModal } from '../components/EventDetailModal';
import { IslandRegionCard } from '../components/IslandRegionCard';
import { EventMediaSlot } from '../components/EventMediaSlot';
import { CircularProgressRing } from '../components/SaasDashboardWidgets';
import {
  PesonaSceneArt,
  PillarIllustration,
} from '../components/LandingVisuals';

export const HomePage: React.FC = () => {
  const { state, levelInfo, exploredSlugs } = useApp();
  const lang = state.user.preferences.language;
  const [searchTerm, setSearchTerm] = useState('');
  const [statsTab, setStatsTab] = useState<'stats' | 'katalog'>('stats');
  const [selectedEvent, setSelectedEvent] = useState<CulturalEvent | null>(null);
  const [pillarsModalOpen, setPillarsModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!pillarsModalOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPillarsModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pillarsModalOpen]);

  const completedQuestsCount = useMemo(
    () =>
      Object.values(state.userQuests).filter((uq) => Boolean(uq.completed_at)).length,
    [state.userQuests],
  );

  const featuredEvents = useMemo(
    () =>
      EVENTS.filter((ev) => computeEventStatus(ev) !== 'Selesai')
        .sort((a, b) => {
          if (a.isDemo !== b.isDemo) return a.isDemo ? 1 : -1;
          return a.event_date.localeCompare(b.event_date);
        })
        .slice(0, 3),
    [],
  );

  const recentActivityItems = useMemo(() => {
    const explorationRows = state.explorations.slice(0, 2).map((exp) => {
      const dest = getDestinationBySlug(exp.destination_slug);
      return {
        id: exp.id,
        to: `/destinasi/${exp.destination_slug}`,
        title: dest?.name ?? exp.destination_slug,
        desc: `${dest?.province ?? 'Nusantara'} • ${exp.source.toUpperCase()}`,
        statusLabel: 'Dieksplorasi',
        statusVariant: 'badge-success',
        metricText: 'Tuntas',
      };
    });

    const questRows = QUESTS.slice(0, 3 - explorationRows.length).map((q) => {
      const uq = state.userQuests[q.id];
      const prog = uq?.progress ?? 0;
      const done = Boolean(uq?.completed_at);
      return {
        id: q.id,
        to: '/quest',
        title: q.title,
        desc: `Progres ${prog}/${q.target} • ${q.targetLabel}`,
        statusLabel: done ? 'Selesai' : 'Berjalan',
        statusVariant: done ? 'badge-success' : 'badge-warning',
        metricText: `+${q.reward_xp} XP`,
      };
    });

    return [...explorationRows, ...questRows];
  }, [state.explorations, state.userQuests]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <div className="stack-lg">
      {/* SaaS Hero Banner: Curved Yellow Top + Overlapping White Stats Card */}
      <section className="saas-dashboard-top" aria-labelledby="hero-heading">
        <div className="saas-yellow-band">
          <div style={{ maxWidth: '720px' }}>
            <div className="row-between" style={{ marginBottom: '0.35rem', gap: '0.4rem' }}>
              <span
                className="badge"
                style={{
                  background: 'rgba(32, 32, 32, 0.1)',
                  color: '#242424',
                }}
              >
                <Sparkles size={12} aria-hidden="true" />
                NUSANIMATOUR
              </span>
              <button
                type="button"
                className="btn btn-sm btn-hero-glass"
                style={{ minHeight: '32px', padding: '0.22rem 0.7rem', fontSize: '0.74rem' }}
                onClick={() => setPillarsModalOpen(true)}
              >
                <Info size={13} aria-hidden="true" />
                4 Pilar Platform
              </button>
            </div>
            <h1
              id="hero-heading"
              style={{
                margin: '0.1rem 0 0.3rem',
                fontSize: 'clamp(1.32rem, 2.5vw, 1.9rem)',
                lineHeight: 1.18,
                fontWeight: 800,
                color: '#242424',
              }}
            >
              Eksplorasi Pariwisata Indonesia Melalui Peta 3D, QR Code & Video
            </h1>
            <p
              style={{
                margin: '0 0 0.7rem',
                fontSize: '0.84rem',
                color: 'rgba(36, 36, 36, 0.84)',
              }}
            >
              Peta 3D, Video Edukasi via QR &amp; Misi Gamifikasi.
            </p>

            <form className="hero-search-form" style={{ marginBottom: 0 }} onSubmit={handleHeroSearch}>
              <label htmlFor="hero-search" className="sr-only">
                Cari destinasi wisata Indonesia
              </label>
              <input
                id="hero-search"
                type="search"
                className="hero-search-input"
                style={{ borderColor: 'rgba(36, 36, 36, 0.14)' }}
                placeholder="Cari Raja Ampat, Danau Toba, Borobudur..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                <Search size={17} aria-hidden="true" />
                Cari
              </button>
            </form>
          </div>
        </div>

        {/* Overlapping White Main Statistics Card */}
        <div className="saas-stats-overlap-card" aria-label="Statistik Utama Penjelajah">
          <div className="saas-stats-tabs" role="tablist" aria-label="Kategori Statistik Utama">
            <button
              type="button"
              role="tab"
              aria-selected={statsTab === 'stats'}
              className={`saas-tab-btn ${statsTab === 'stats' ? 'active' : ''}`}
              onClick={() => setStatsTab('stats')}
            >
              Stats
              <span className="saas-count-pill">HARI INI</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={statsTab === 'katalog'}
              className={`saas-tab-btn ${statsTab === 'katalog' ? 'active' : ''}`}
              onClick={() => setStatsTab('katalog')}
            >
              Katalog
              <span className="saas-count-pill">{DESTINATIONS.length}</span>
            </button>
          </div>

          {statsTab === 'stats' ? (
            <div>
              <div className="row-between" style={{ marginBottom: '0.35rem' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  {state.user.name} • {state.unlockedBadges.length}/{BADGES.length} Medali
                </span>
                <span className="badge badge-brand" style={{ fontSize: '0.7rem' }}>
                  Lv.{levelInfo.level} • {levelInfo.title}
                </span>
              </div>

              <div className="saas-gauge-grid">
                <CircularProgressRing
                  value={exploredSlugs.length}
                  max={DESTINATIONS.length}
                  centerText={`${exploredSlugs.length}`}
                  label="DESTINASI"
                />
                <CircularProgressRing
                  value={completedQuestsCount}
                  max={QUESTS.length}
                  centerText={`${completedQuestsCount}`}
                  label="QUEST"
                />
                <CircularProgressRing
                  value={state.user.total_xp}
                  max={Math.max(100, levelInfo.nextLevelMinXp ?? 1200)}
                  centerText={state.user.total_xp}
                  label="TOTAL XP"
                />
              </div>

              <div style={{ marginTop: '0.5rem' }}>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-valuenow={levelInfo.progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progres XP menuju level berikutnya"
                >
                  <div
                    className="progress-fill"
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                </div>
                <div className="row-between" style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.28rem' }}>
                  <span>{state.user.total_xp} XP</span>
                  <span>
                    {levelInfo.nextLevelMinXp !== null
                      ? `${levelInfo.xpToNextLevel} XP lagi ke Lv.${levelInfo.level + 1}`
                      : 'Level Maksimal'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="row-between" style={{ marginBottom: '0.35rem' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  Katalog Destinasi &amp; Event Nusantara
                </span>
                <span className="badge badge-gold" style={{ fontSize: '0.7rem' }}>
                  {REGIONS.length} Wilayah
                </span>
              </div>

              <div className="saas-gauge-grid">
                <CircularProgressRing
                  value={DESTINATIONS.length}
                  max={DESTINATIONS.length}
                  centerText={DESTINATIONS.length}
                  label="DESTINASI"
                />
                <CircularProgressRing
                  value={EVENTS.length}
                  max={30}
                  centerText={EVENTS.length}
                  label="EVENTS"
                />
                <CircularProgressRing
                  value={REGIONS.length}
                  max={REGIONS.length}
                  centerText={REGIONS.length}
                  label="WILAYAH"
                />
              </div>
            </div>
          )}

          <div className="chip-row hero-cta-row" style={{ marginTop: '0.75rem' }}>
            <Link to="/explore" className="btn btn-gold btn-sm">
              <Globe size={16} aria-hidden="true" />
              {t(lang, 'exploreNowCta')}
            </Link>
            <Link to="/qr" className="btn btn-primary btn-sm">
              <QrCode size={16} aria-hidden="true" />
              {t(lang, 'qrHubCta')}
            </Link>
          </div>
        </div>
      </section>

      {/* 2-Column Alternating Dark (#202020) & White (#FFFFFF) Feature Cards */}
      <section aria-labelledby="categories-heading">
        <div className="saas-section-heading-row">
          <div className="saas-section-label">
            <span id="categories-heading">FITUR UTAMA</span>
            <span className="saas-count-pill">4</span>
          </div>
          <Link to="/destinasi" style={{ fontSize: '0.78rem', fontWeight: 800, textDecoration: 'none' }}>
            LIHAT SEMUA
          </Link>
        </div>

        <div className="saas-categories-grid">
          <Link to="/explore" className="saas-category-card is-dark">
            <span className="saas-icon-circle" aria-hidden="true">
              <Globe size={19} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>Peta Globe 3D</div>
              <span className="saas-category-tag">INTERAKTIF</span>
            </div>
            <div className="stack-sm" style={{ gap: '0.3rem' }}>
              <div className="saas-category-bar">
                <div
                  className="saas-category-bar-fill"
                  style={{
                    width: `${Math.max(12, Math.round((exploredSlugs.length / DESTINATIONS.length) * 100))}%`,
                  }}
                />
              </div>
              <span className="saas-category-meta">
                {exploredSlugs.length}/{DESTINATIONS.length} DIBUKA
              </span>
            </div>
          </Link>

          <Link to="/destinasi" className="saas-category-card is-light">
            <span className="saas-icon-circle" aria-hidden="true">
              <Compass size={19} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>30 Destinasi</div>
              <span className="saas-category-tag">6 WILAYAH</span>
            </div>
            <div className="stack-sm" style={{ gap: '0.3rem' }}>
              <div className="saas-category-bar">
                <div className="saas-category-bar-fill" style={{ width: '100%' }} />
              </div>
              <span className="saas-category-meta">KATALOG PENUH</span>
            </div>
          </Link>

          <Link to="/quest" className="saas-category-card is-dark">
            <span className="saas-icon-circle" aria-hidden="true">
              <Trophy size={19} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>Misi &amp; Quest</div>
              <span className="saas-category-tag">GAMIFIKASI</span>
            </div>
            <div className="stack-sm" style={{ gap: '0.3rem' }}>
              <div className="saas-category-bar">
                <div
                  className="saas-category-bar-fill"
                  style={{
                    width: `${Math.max(14, Math.round((completedQuestsCount / QUESTS.length) * 100))}%`,
                  }}
                />
              </div>
              <span className="saas-category-meta">
                {completedQuestsCount}/{QUESTS.length} TUNTAS
              </span>
            </div>
          </Link>

          <Link to="/events" className="saas-category-card is-light">
            <span className="saas-icon-circle" aria-hidden="true">
              <Calendar size={19} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>Event Budaya</div>
              <span className="saas-category-tag">AGENDA</span>
            </div>
            <div className="stack-sm" style={{ gap: '0.3rem' }}>
              <div className="saas-category-bar">
                <div className="saas-category-bar-fill" style={{ width: '78%' }} />
              </div>
              <span className="saas-category-meta">{EVENTS.length} EVENT</span>
            </div>
          </Link>
        </div>
      </section>

      {/* Recent Activity White Grouped Card */}
      <section aria-labelledby="recent-activity-heading">
        <div className="saas-section-heading-row">
          <div className="saas-section-label">
            <span id="recent-activity-heading">AKTIVITAS &amp; MISI</span>
            <span className="saas-count-pill">{recentActivityItems.length}</span>
          </div>
          <Link to="/quest" style={{ fontSize: '0.78rem', fontWeight: 800, textDecoration: 'none' }}>
            LIHAT SEMUA QUEST
          </Link>
        </div>

        <div className="saas-recent-card">
          {recentActivityItems.map((item) => (
            <Link key={item.id} to={item.to} className="saas-recent-row">
              <span className="saas-recent-icon" aria-hidden="true">
                <Compass size={17} />
              </span>
              <div className="saas-recent-info">
                <div className="saas-recent-title">{item.title}</div>
                <div className="saas-recent-desc">{item.desc}</div>
              </div>
              <div className="saas-recent-right">
                <span className={`badge ${item.statusVariant}`} style={{ fontSize: '0.68rem', padding: '0.12rem 0.48rem' }}>
                  {item.statusLabel}
                </span>
                <span style={{ fontWeight: 800, fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                  {item.metricText}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Enam Kelompok Wilayah — Kartu Berbentuk Pulau Asli Indonesia */}
      <section aria-labelledby="regions-heading" className="regions-showcase-section">
        <div className="section-header">
          <div>
            <h2 id="regions-heading" className="section-title">
              30 Destinasi di Enam Wilayah Indonesia
            </h2>
          </div>
          <Link to="/destinasi" className="btn btn-ghost btn-sm">
            Lihat Semua
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="regions-archipelago-grid">
          {REGIONS.map((region) => (
            <IslandRegionCard
              key={region.id}
              region={region}
              destinations={getDestinationsByRegion(region.id)}
            />
          ))}
        </div>
      </section>

      {/* Galeri Visual Pesona Nusantara */}
      <section aria-labelledby="pesona-gallery-heading">
        <div className="section-header">
          <div>
            <h2 id="pesona-gallery-heading" className="section-title">
              Galeri Visual Pesona Nusantara
            </h2>
          </div>
        </div>

        <div className="grid pesona-cards-grid">
          <Link
            to="/explore?region=maluku-papua"
            className="card landing-showcase-card"
            style={{ textDecoration: 'none' }}
          >
            <div className="landing-showcase-media">
              <PesonaSceneArt scene="bahari" />
              <span className="badge badge-gold landing-showcase-tag">Bahari Timur</span>
            </div>
            <div className="card-body" style={{ padding: '0.85rem' }}>
              <h3 style={{ margin: 0, fontSize: '0.98rem' }}>Karst Zamrud &amp; Terumbu Karang</h3>
            </div>
          </Link>

          <Link
            to="/explore?region=jawa"
            className="card landing-showcase-card"
            style={{ textDecoration: 'none' }}
          >
            <div className="landing-showcase-media">
              <PesonaSceneArt scene="warisan" />
              <span className="badge badge-brand landing-showcase-tag">Warisan &amp; Vulkanik</span>
            </div>
            <div className="card-body" style={{ padding: '0.85rem' }}>
              <h3 style={{ margin: 0, fontSize: '0.98rem' }}>Candi Agung &amp; Kaldera Fajar</h3>
            </div>
          </Link>

          <Link
            to="/explore?region=sulawesi"
            className="card landing-showcase-card"
            style={{ textDecoration: 'none' }}
          >
            <div className="landing-showcase-media">
              <PesonaSceneArt scene="adat" />
              <span className="badge badge-gold landing-showcase-tag">Adat &amp; Rimba</span>
            </div>
            <div className="card-body" style={{ padding: '0.85rem' }}>
              <h3 style={{ margin: 0, fontSize: '0.98rem' }}>Arsitektur Adat &amp; Hutan Hujan</h3>
            </div>
          </Link>
        </div>
      </section>

      {/* Featured Events */}
      <section aria-labelledby="events-heading">
        <div className="section-header">
          <div>
            <h2 id="events-heading" className="section-title">
              Event Discovery Pilihan
            </h2>
            <p className="section-subtitle">{t(lang, 'demoEventBanner')}.</p>
          </div>
          <Link to="/events" className="btn btn-ghost btn-sm">
            Semua Event
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid events-featured-grid">
          {featuredEvents.map((ev) => (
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
                <h3 style={{ margin: 0, fontSize: '1.02rem' }}>
                  <button
                    type="button"
                    className="event-title-trigger"
                    onClick={() => setSelectedEvent(ev)}
                  >
                    {ev.title}
                  </button>
                </h3>
                <div className="event-compact-meta">
                  <span className="event-meta-row">
                    <Calendar size={14} color="var(--text-primary)" aria-hidden="true" />
                    <span>
                      <strong>Jadwal:</strong> {ev.event_date}
                    </span>
                  </span>
                  <span className="event-meta-row">
                    <MapPin size={14} color="var(--text-primary)" aria-hidden="true" />
                    <span>
                      <strong>Lokasi:</strong> {ev.province}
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
      </section>

      {/* Modal: Tentang 4 Pilar Eksplorasi (Compact on Home, Detailed in Modal) */}
      {pillarsModalOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPillarsModalOpen(false);
          }}
        >
          <div
            className="modal-card stack-md"
            style={{ maxWidth: '820px' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pillars-heading"
          >
            <div className="row-between">
              <h2 id="pillars-heading" style={{ margin: 0, fontSize: '1.15rem' }}>
                Tentang NUSANIMATOUR — Empat Pilar Eksplorasi
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Tutup 4 pilar eksplorasi"
                onClick={() => setPillarsModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-2">
              <Link
                to="/explore"
                className="card pillar-visual-card"
                style={{ textDecoration: 'none' }}
                onClick={() => setPillarsModalOpen(false)}
              >
                <div className="pillar-visual-header">
                  <PillarIllustration variant="globe" />
                </div>
                <div className="card-body stack-sm">
                  <div className="row-between">
                    <span className="badge badge-brand">Pilar 1 • Peta 3D</span>
                    <Globe size={17} color="var(--text-primary)" aria-hidden="true" />
                  </div>
                  <h3 style={{ margin: 0, fontSize: '0.96rem' }}>Globe 3D 30 Destinasi</h3>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Titik wisata tampil langsung pada peta 3D &amp; 2D.
                  </p>
                </div>
              </Link>

              <Link
                to="/qr"
                className="card pillar-visual-card"
                style={{ textDecoration: 'none' }}
                onClick={() => setPillarsModalOpen(false)}
              >
                <div className="pillar-visual-header">
                  <PillarIllustration variant="qr" />
                </div>
                <div className="card-body stack-sm">
                  <div className="row-between">
                    <span className="badge badge-gold">Pilar 2 • QR Code</span>
                    <QrCode size={17} color="var(--text-primary)" aria-hidden="true" />
                  </div>
                  <h3 style={{ margin: 0, fontSize: '0.96rem' }}>QR Code per Destinasi</h3>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Pindai di lokasi untuk langsung memutar kisah destinasi.
                  </p>
                </div>
              </Link>

              <Link
                to="/destinasi/raja-ampat"
                className="card pillar-visual-card"
                style={{ textDecoration: 'none' }}
                onClick={() => setPillarsModalOpen(false)}
              >
                <div className="pillar-visual-header">
                  <PillarIllustration variant="video" />
                </div>
                <div className="card-body stack-sm">
                  <div className="row-between">
                    <span className="badge badge-brand">Pilar 3 • Video</span>
                    <Play size={17} color="var(--text-primary)" aria-hidden="true" />
                  </div>
                  <h3 style={{ margin: 0, fontSize: '0.96rem' }}>Video Gaya Kok Bisa?</h3>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Sejarah, demografi, dan informasi singkat tiap tempat.
                  </p>
                </div>
              </Link>

              <Link
                to="/quest"
                className="card pillar-visual-card"
                style={{ textDecoration: 'none' }}
                onClick={() => setPillarsModalOpen(false)}
              >
                <div className="pillar-visual-header">
                  <PillarIllustration variant="quest" />
                </div>
                <div className="card-body stack-sm">
                  <div className="row-between">
                    <span className="badge badge-gold">Pilar 4 • Misi</span>
                    <Trophy size={17} color="var(--text-primary)" aria-hidden="true" />
                  </div>
                  <h3 style={{ margin: 0, fontSize: '0.96rem' }}>Kuis &amp; Medali Digital</h3>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Kumpulkan XP, buka medali digital, dan naik peringkat.
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}

      <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
};
