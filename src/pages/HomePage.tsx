import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Compass,
  Globe,
  MapPin,
  Play,
  QrCode,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  EVENTS,
  QUESTS,
  REGIONS,
  getDestinationsByRegion,
} from '../services/dataService';
import { computeEventStatus } from '../services/progressionService';
import { t } from '../services/i18n';
import type { CulturalEvent } from '../types/models';
import { EventDetailModal } from '../components/EventDetailModal';
import { IslandRegionCard } from '../components/IslandRegionCard';
import { EventMediaSlot } from '../components/EventMediaSlot';
import {
  CatalogPreviewIllustration,
  HeroArchipelagoBackdrop,
  HeroNusantaraShowcase,
  PesonaSceneArt,
  PillarIllustration,
} from '../components/LandingVisuals';

export const HomePage: React.FC = () => {
  const { state, levelInfo, exploredSlugs } = useApp();
  const lang = state.user.preferences.language;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<CulturalEvent | null>(null);
  const navigate = useNavigate();

  const completedQuestsCount = useMemo(
    () =>
      Object.values(state.userQuests).filter((uq) => Boolean(uq.completed_at)).length,
    [state.userQuests],
  );

  const featuredQuests = useMemo(() => QUESTS.slice(0, 4), []);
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

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <div className="stack-lg">
      {/* Hero Section (PRD v2.0 Page 6 + Supporting Nusantara Scenic Visual) */}
      <section className="hero-panel" aria-labelledby="hero-heading">
        <HeroArchipelagoBackdrop />

        <div className="hero-grid hero-grid-layered">
          <div>
            <span className="hero-kicker">
              <Sparkles size={14} aria-hidden="true" />
              NUSANIMATOUR v2.0 • Pindai Cerita, Jelajahi Pesona
            </span>
            <h1 id="hero-heading" className="hero-title">
              Eksplorasi Pariwisata Indonesia Melalui Peta 3D, QR Code & Video
            </h1>
            <p className="hero-desc">
              NUSANIMATOUR adalah media storytelling digital yang memadukan Globe 3D
              berlabel 30 destinasi langsung di peta, akses QR Code di lokasi wisata,
              pengalaman video-first pada setiap destinasi, serta tantangan QUEST.
            </p>

            <form className="hero-search-form" onSubmit={handleHeroSearch}>
              <label htmlFor="hero-search" className="sr-only">
                Cari destinasi wisata Indonesia
              </label>
              <input
                id="hero-search"
                type="search"
                className="hero-search-input"
                placeholder="Cari Raja Ampat, Danau Toba, Candi Borobudur..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" className="btn btn-gold">
                <Search size={17} aria-hidden="true" />
                Cari
              </button>
            </form>

            <div className="chip-row">
              <Link to="/explore" className="btn btn-gold">
                <Globe size={17} aria-hidden="true" />
                {t(lang, 'exploreNowCta')}
              </Link>
              <Link
                to="/qr"
                className="btn"
                style={{
                  background: 'rgba(255,255,255,0.16)',
                  color: '#ffffff',
                  borderColor: 'rgba(255,255,255,0.35)',
                }}
              >
                <QrCode size={17} aria-hidden="true" />
                {t(lang, 'qrHubCta')}
              </Link>
            </div>
          </div>

          <div className="hero-aside-stack">
            <HeroNusantaraShowcase />

            <aside
              className="hero-progress-card"
              aria-label="Ringkasan Progres Penjelajah"
            >
              <div className="row-between">
                <div>
                  <div style={{ fontSize: '0.78rem', color: '#fde68a', fontWeight: 700 }}>
                    EXPLORER PROFILE
                  </div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                    {state.user.name}
                  </div>
                </div>
                <span className="badge badge-gold">
                  Lv.{levelInfo.level} • {levelInfo.title}
                </span>
              </div>

              <div style={{ marginTop: '0.85rem' }}>
                <div
                  className="row-between"
                  style={{ fontSize: '0.8rem', marginBottom: '0.35rem', color: '#e2e8f0' }}
                >
                  <span>{state.user.total_xp} XP</span>
                  <span>
                    {levelInfo.nextLevelMinXp !== null
                      ? `${levelInfo.xpToNextLevel} XP menuju Lv.${levelInfo.level + 1}`
                      : 'Level Tertinggi Tercapai'}
                  </span>
                </div>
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
              </div>

              <div className="hero-stat-grid">
                <div className="hero-stat-box">
                  <div className="hero-stat-val">
                    {exploredSlugs.length}/{DESTINATIONS.length}
                  </div>
                  <div className="hero-stat-lbl">Destinasi Dieksplorasi</div>
                </div>
                <div className="hero-stat-box">
                  <div className="hero-stat-val">
                    {completedQuestsCount}/{QUESTS.length}
                  </div>
                  <div className="hero-stat-lbl">Quest Selesai</div>
                </div>
                <div className="hero-stat-box">
                  <div className="hero-stat-val">{state.user.total_xp}</div>
                  <div className="hero-stat-lbl">Total XP</div>
                </div>
                <div className="hero-stat-box">
                  <div className="hero-stat-val">
                    {state.unlockedBadges.length}
                  </div>
                  <div className="hero-stat-lbl">Badge Pencapaian</div>
                </div>
              </div>

              <div style={{ marginTop: '0.9rem', display: 'flex', justifyContent: 'flex-end' }}>
                <Link
                  to="/profile"
                  style={{
                    color: '#fde68a',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                  }}
                >
                  Buka Profile & Riwayat Eksplorasi
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Galeri Visual Pendukung Landing Page: Pesona Alam & Budaya Nusantara */}
      <section aria-labelledby="pesona-gallery-heading">
        <div className="section-header">
          <div>
            <h2 id="pesona-gallery-heading" className="section-title">
              Galeri Visual Pesona Nusantara
            </h2>
            <p className="section-subtitle">
              Cuplikan visual bahari, warisan agung, dan arsitektur adat dari Sabang
              sampai Merauke.
            </p>
          </div>
        </div>

        <div className="grid grid-3">
          <Link
            to="/explore?region=maluku-papua"
            className="card landing-showcase-card"
            style={{ textDecoration: 'none' }}
          >
            <div className="landing-showcase-media">
              <PesonaSceneArt scene="bahari" />
              <span className="badge badge-gold landing-showcase-tag">
                Bahari Timur
              </span>
            </div>
            <div className="card-body stack-sm">
              <h3 style={{ margin: 0, fontSize: '1.06rem' }}>
                Karst Zamrud & Terumbu Karang
              </h3>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Telusuri pesona bahari Raja Ampat, Teluk Cenderawasih, Bunaken, hingga
                Wakatobi lewat Peta 3D.
              </p>
            </div>
          </Link>

          <Link
            to="/explore?region=jawa"
            className="card landing-showcase-card"
            style={{ textDecoration: 'none' }}
          >
            <div className="landing-showcase-media">
              <PesonaSceneArt scene="warisan" />
              <span className="badge badge-brand landing-showcase-tag">
                Warisan & Vulkanik
              </span>
            </div>
            <div className="card-body stack-sm">
              <h3 style={{ margin: 0, fontSize: '1.06rem' }}>
                Candi Agung & Kaldera Fajar
              </h3>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Menyaksikan kemegahan Candi Borobudur, kabut Bromo, kawah biru Ijen, dan
                kaldera Rinjani.
              </p>
            </div>
          </Link>

          <Link
            to="/explore?region=sulawesi"
            className="card landing-showcase-card"
            style={{ textDecoration: 'none' }}
          >
            <div className="landing-showcase-media">
              <PesonaSceneArt scene="adat" />
              <span className="badge badge-gold landing-showcase-tag">
                Adat & Rimba Tropis
              </span>
            </div>
            <div className="card-body stack-sm">
              <h3 style={{ margin: 0, fontSize: '1.06rem' }}>
                Arsitektur Tradisional & Hutan Hujan
              </h3>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Mengenal rumah adat Tongkonan, kampung Batak Toba, dan suaka alam
                Kalimantan–Sumatera.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Empat Pilar NUSANIMATOUR (PRD v2.0 Gambar 1 + Visual Ilustrasi Tiap Pilar) */}
      <section aria-labelledby="pillars-heading">
        <div className="section-header">
          <div>
            <h2 id="pillars-heading" className="section-title">
              Tentang NUSANIMATOUR — Empat Pilar Eksplorasi
            </h2>
            <p className="section-subtitle">
              Lihat destinasi melalui peta 3D, pilih tempat yang ingin dijelajahi,
              pindai QR Code untuk mengakses cerita, dan temukan pesona Indonesia.
            </p>
          </div>
        </div>

        <div className="grid grid-2">
          <Link to="/explore" className="card pillar-visual-card" style={{ textDecoration: 'none' }}>
            <div className="pillar-visual-header">
              <PillarIllustration variant="globe" />
            </div>
            <div className="card-body stack-sm">
              <div className="row-between">
                <span className="badge badge-brand">Pilar 1 • Peta 3D</span>
                <Globe size={20} color="var(--brand-primary)" aria-hidden="true" />
              </div>
              <h3 style={{ margin: 0 }}>Globe 3D Berlabel 30 Destinasi</h3>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Nama destinasi tampil langsung di globe tanpa perlu membuka kategori
                pulau terlebih dahulu, disertai marker klik dan daftar alternatif.
              </p>
            </div>
          </Link>

          <Link to="/qr" className="card pillar-visual-card" style={{ textDecoration: 'none' }}>
            <div className="pillar-visual-header">
              <PillarIllustration variant="qr" />
            </div>
            <div className="card-body stack-sm">
              <div className="row-between">
                <span className="badge badge-gold">Pilar 2 • QR Code</span>
                <QrCode size={20} color="var(--brand-primary)" aria-hidden="true" />
              </div>
              <h3 style={{ margin: 0 }}>QR Code Unik per Destinasi</h3>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Setiap destinasi menyimpan URL permanen <code>/destinasi/{'{slug}'}</code>{' '}
                yang dapat dipindai kamera ponsel tanpa instal aplikasi tambahan.
              </p>
            </div>
          </Link>

          <Link
            to="/destinasi/raja-ampat"
            className="card pillar-visual-card"
            style={{ textDecoration: 'none' }}
          >
            <div className="pillar-visual-header">
              <PillarIllustration variant="video" />
            </div>
            <div className="card-body stack-sm">
              <div className="row-between">
                <span className="badge badge-brand">Pilar 3 • Video</span>
                <Play size={20} color="var(--brand-primary)" aria-hidden="true" />
              </div>
              <h3 style={{ margin: 0 }}>Video-First Experience</h3>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Setiap halaman detail menampilkan video pembuka sebagai konten pertama
                dengan kontrol suara, pause, layar penuh, dan poster fallback.
              </p>
            </div>
          </Link>

          <Link to="/quest" className="card pillar-visual-card" style={{ textDecoration: 'none' }}>
            <div className="pillar-visual-header">
              <PillarIllustration variant="quest" />
            </div>
            <div className="card-body stack-sm">
              <div className="row-between">
                <span className="badge badge-gold">Pilar 4 • Gamifikasi</span>
                <Trophy size={20} color="var(--brand-primary)" aria-hidden="true" />
              </div>
              <h3 style={{ margin: 0 }}>NUSANIMATOUR QUEST & Badge</h3>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Selesaikan tantangan eksplorasi seperti Jelajah Nusantara, Pesona
                Sumatera, Penjelajah Budaya, Pecinta Alam, dan Digital Explorer.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Enam Kelompok Wilayah — Kartu Berbentuk Pulau Asli Indonesia (Bukan Kotak!) */}
      <section aria-labelledby="regions-heading" className="regions-showcase-section">
        <div className="section-header">
          <div>
            <h2 id="regions-heading" className="section-title">
              30 Destinasi di Enam Wilayah Indonesia
            </h2>
            <p className="section-subtitle">
              Setiap kartu dibentuk mengikuti siluet pulau asli Nusantara dengan titik
              sebaran 5 destinasi unggulan — klik pulau untuk langsung membuka Peta 3D.
            </p>
          </div>
          <Link to="/destinasi" className="btn btn-ghost btn-sm">
            Lihat Semua Destinasi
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

      {/* Featured Quests */}
      <section aria-labelledby="quest-preview-heading">
        <div className="section-header">
          <div>
            <h2 id="quest-preview-heading" className="section-title">
              Tantangan Eksplorasi (QUEST)
            </h2>
            <p className="section-subtitle">
              Aktivitas membuka halaman destinasi dihitung secara adil tanpa duplikasi.
            </p>
          </div>
          <Link to="/quest" className="btn btn-ghost btn-sm">
            Lihat Semua Quest
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid quest-cards-grid">
          {featuredQuests.map((q) => {
            const uq = state.userQuests[q.id];
            const prog = uq?.progress ?? 0;
            const pct = Math.min(100, Math.round((prog / q.target) * 100));
            return (
              <div
                key={q.id}
                className="card"
                style={{ borderTop: '4px solid var(--brand-gold)' }}
              >
                <div className="card-body stack-sm">
                  <div className="row-between">
                    <span className="badge badge-brand">
                      <Trophy size={13} aria-hidden="true" />
                      Target: {q.targetLabel}
                    </span>
                    <span className="badge badge-gold">+{q.reward_xp} XP</span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{q.title}</h3>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    {q.description}
                  </p>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="row-between" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    <span>
                      Progres: {prog}/{q.target}
                    </span>
                    <Link to="/quest" style={{ fontWeight: 700, color: 'var(--brand-primary)' }}>
                      Buka Quest
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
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
          {featuredEvents.map((ev) => {
            const status = computeEventStatus(ev);
            return (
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
                  <div className="row-between">
                    <div className="chip-row">
                      <span className="badge badge-brand">{ev.region}</span>
                      <span className="badge badge-neutral">{ev.category}</span>
                    </div>
                    <span className="badge badge-info">{status}</span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.02rem' }}>
                    <button
                      type="button"
                      className="event-title-trigger"
                      onClick={() => setSelectedEvent(ev)}
                    >
                      {ev.title}
                    </button>
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: '0.84rem',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    <MapPin size={14} aria-hidden="true" />
                    {ev.province}
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: '0.84rem',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    <Calendar size={14} aria-hidden="true" />
                    {ev.event_date}
                    {ev.end_date ? ` s.d. ${ev.end_date}` : ''}
                  </p>
                  <p className="event-card-hint">
                    Klik foto atau nama event untuk detail
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Quick shortcut to Destinasi catalog */}
      <section className="card" aria-label="Pintasan Katalog Destinasi">
        <div className="card-body catalog-cta-body">
          <CatalogPreviewIllustration />
          <div style={{ flex: 1, minWidth: '220px' }}>
            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
              Ingin langsung mencari tanpa membuka Peta 3D?
            </h2>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Akses katalog lengkap 30 destinasi dan QR Code masing-masing tempat
              melalui menu Destinasi.
            </p>
          </div>
          <Link to="/destinasi" className="btn btn-primary">
            <Compass size={17} aria-hidden="true" />
            Buka Daftar Destinasi
          </Link>
        </div>
      </section>

      <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
};
