import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Accessibility,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Map as MapIcon,
  MapPin,
  Navigation,
  QrCode,
  ShieldCheck,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import type { ExplorationSource, GalleryImage, RegionId } from '../types/models';
import { useApp } from '../context/AppContext';
import {
  getDestinationBySlug,
  getEventsForDestination,
  getNearbyDestinations,
} from '../services/dataService';
import { REGION_COASTS, buildOrganicIslandPath } from '../utils/indonesiaGeo';
import { DestinationVideoPlayer } from '../components/DestinationVideoPlayer';
import { DestinationPhotoCarousel } from '../components/DestinationPhotoCarousel';
import { DestinationVisitUploadCard } from '../components/DestinationVisitUploadCard';
import { DestinationQuizCard } from '../components/DestinationQuizCard';
import { QRCodeGenerator } from '../components/QRCodeGenerator';
import { ErrorState } from '../components/StateFeedback';
import { getDestinationEducationBrief } from '../services/quizService';

function formatDms(deg: number, positiveDir: string, negativeDir: string): string {
  const dir = deg >= 0 ? positiveDir : negativeDir;
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const minFloat = (abs - d) * 60;
  const m = Math.floor(minFloat);
  const s = Math.round((minFloat - m) * 60);
  const fixedS = s === 60 ? 59 : s;
  return `${d}°${String(m).padStart(2, '0')}′${String(fixedS).padStart(2, '0')}″ ${dir}`;
}

function buildRegionMapProjection(regionId: RegionId, lat: number, lon: number) {
  const cfg = REGION_COASTS[regionId];
  const { minLat, maxLat, minLon, maxLon } = cfg.bounds;
  const yBias = cfg.yBias ?? 1;
  const W = 480;
  const H = 220;
  const PAD = 22;

  const dLon = maxLon - minLon;
  const dLat = (maxLat - minLat) * yBias;
  const scale = Math.min((W - PAD * 2) / dLon, (H - PAD * 2) / dLat);
  const ox = (W - dLon * scale) / 2;
  const oy = (H - dLat * scale) / 2;

  const project = (ptLat: number, ptLon: number): [number, number] => [
    ox + (ptLon - minLon) * scale,
    oy + (maxLat - ptLat) * yBias * scale,
  ];

  const paths = cfg.polys.map((poly) =>
    buildOrganicIslandPath(poly.map(([pLat, pLon]) => project(pLat, pLon))),
  );
  const [rawX, rawY] = project(lat, lon);
  const pinX = Math.max(24, Math.min(W - 24, rawX));
  const pinY = Math.max(26, Math.min(H - 22, rawY));

  return { W, H, paths, pinX, pinY };
}

export const DestinationDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const sourceParam = searchParams.get('source') as ExplorationSource | null;
  const destination = getDestinationBySlug(slug);
  const {
    state,
    exploredSlugs,
    isIntroReady,
    isQrScanEntry,
    recordExploration,
    isItemSaved,
    toggleSavedItem,
    updatePreferences,
  } = useApp();

  const source: ExplorationSource =
    sourceParam && ['map', 'qr', 'search', 'recommendation'].includes(sourceParam)
      ? sourceParam
      : isQrScanEntry
        ? 'qr'
        : 'map';

  const [enlargedPhoto, setEnlargedPhoto] = useState<GalleryImage | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [infoTab, setInfoTab] = useState<'cerita' | 'panduan'>('cerita');
  const [simulatedDelay, setSimulatedDelay] = useState(false);
  const [copiedCoord, setCopiedCoord] = useState(false);
  const [showLiveMap, setShowLiveMap] = useState(false);

  useEffect(() => {
    if (destination && isIntroReady) {
      recordExploration(destination, source);
    }
    setCopiedCoord(false);
    setShowLiveMap(false);
  }, [destination, source, isIntroReady, recordExploration]);

  useEffect(() => {
    if (!qrModalOpen && !enlargedPhoto) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQrModalOpen(false);
        setEnlargedPhoto(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [qrModalOpen, enlargedPhoto]);

  const nearbyDestinations = useMemo(
    () => (destination ? getNearbyDestinations(destination, 3) : []),
    [destination],
  );
  const relatedEvents = useMemo(
    () => (destination ? getEventsForDestination(destination.slug) : []),
    [destination],
  );

  const destinationUploads = useMemo(
    () =>
      destination
        ? (state.visitorUploads ?? []).filter(
            (u) => u.destination_slug === destination.slug,
          )
        : [],
    [destination, state.visitorUploads],
  );
  const customAnimationUrl = useMemo(
    () =>
      destinationUploads.find(
        (u) => u.media_type === 'animation' && u.mime_type.startsWith('video/'),
      )?.data_url ?? '',
    [destinationUploads],
  );

  if (!destination) {
    return (
      <div className="stack-md" style={{ maxWidth: '640px', margin: '1rem auto' }}>
        <ErrorState
          title="Destinasi tidak ditemukan"
          description={`Slug destinasi "${slug ?? ''}" tidak dikenal atau belum tersedia pada data destinasi.`}
        />
        <div className="chip-row">
          <Link to="/explore" className="btn btn-primary">
            <Globe size={16} aria-hidden="true" />
            Kembali ke Explore
          </Link>
          <Link to="/destinasi" className="btn btn-secondary">
            Daftar Destinasi
          </Link>
        </div>
      </div>
    );
  }

  const saved = isItemSaved('destination', destination.slug);
  const exploredHere = exploredSlugs.includes(destination.slug);
  const quizDone = state.completedQuizzes.includes(destination.slug);
  const offlineActive =
    state.user.preferences.simulateOfflineMedia ||
    (typeof navigator !== 'undefined' && navigator.onLine === false);

  const latFixed = destination.latitude.toFixed(4);
  const lonFixed = destination.longitude.toFixed(4);
  const coordText = `${latFixed}, ${lonFixed}`;
  const isValidIndonesiaCoord =
    destination.latitude >= -11.2 &&
    destination.latitude <= 6.2 &&
    destination.longitude >= 94.8 &&
    destination.longitude <= 141.1;

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${destination.latitude},${destination.longitude}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destination.latitude},${destination.longitude}`;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${(
    destination.longitude - 0.08
  ).toFixed(4)}%2C${(destination.latitude - 0.06).toFixed(4)}%2C${(
    destination.longitude + 0.08
  ).toFixed(4)}%2C${(destination.latitude + 0.06).toFixed(
    4,
  )}&layer=mapnik&marker=${destination.latitude}%2C${destination.longitude}`;

  const regionProjection = buildRegionMapProjection(
    destination.regionId,
    destination.latitude,
    destination.longitude,
  );

  const handleCopyCoord = async () => {
    try {
      await navigator.clipboard?.writeText(coordText);
      setCopiedCoord(true);
      window.setTimeout(() => setCopiedCoord(false), 2000);
    } catch {
      setCopiedCoord(true);
      window.setTimeout(() => setCopiedCoord(false), 2000);
    }
  };

  return (
    <div className="stack-lg">
      {/* Unified Yellow Curated Hero Banner for Destination Detail */}
      <section className="page-hero-banner detail-hero-banner" aria-label={`Ringkasan ${destination.name}`}>
        <div className="stack-sm">
          <div className="row-between" style={{ gap: '0.4rem' }}>
            <Link to="/explore" className="btn btn-hero-glass btn-sm hero-compact-btn">
              <ArrowLeft size={14} aria-hidden="true" />
              Peta
            </Link>
            <div className="chip-row hero-compact-actions">
              <button
                type="button"
                className="btn btn-gold btn-sm hero-compact-btn"
                onClick={() => setQrModalOpen(true)}
              >
                <QrCode size={14} aria-hidden="true" />
                QR Destinasi
              </button>
              <button
                type="button"
                className={`btn btn-sm hero-compact-btn ${saved ? 'btn-primary' : 'btn-hero-glass'}`}
                aria-pressed={saved}
                onClick={() => toggleSavedItem('destination', destination.slug)}
              >
                {saved ? (
                  <>
                    <BookmarkCheck size={14} aria-hidden="true" />
                    Tersimpan
                  </>
                ) : (
                  <>
                    <Bookmark size={14} aria-hidden="true" />
                    Simpan
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="chip-row" style={{ marginTop: '0.2rem', gap: '0.32rem' }}>
            <span className="badge badge-brand badge-singleline">{destination.region}</span>
            <span className="badge badge-neutral badge-singleline">{destination.province}</span>
            {source === 'qr' && (
              <span className="badge badge-gold badge-singleline">
                <Sparkles size={12} aria-hidden="true" />
                Akses via QR Code
              </span>
            )}
            {exploredHere && (
              <span className="badge badge-success badge-singleline">Tercatat Dieksplorasi</span>
            )}
          </div>

          <h1 className="page-hero-title" style={{ margin: '0.15rem 0 0.1rem' }}>
            {destination.name}
          </h1>
          <p className="page-hero-desc" style={{ margin: 0 }}>
            {destination.summary}
          </p>

          <div className="detail-hero-kpis">
            <div className="hero-stat-box">
              <div className="hero-stat-lbl">Kuis Edukasi</div>
              <div className="hero-stat-val">{quizDone ? '10 Soal • Lulus' : '10 Soal • +60 XP'}</div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-lbl">Galeri Media</div>
              <div className="hero-stat-val">Animasi • 10 Slide</div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-lbl">Koordinat GPS</div>
              <div className="hero-stat-val">{destination.latitude.toFixed(2)}, {destination.longitude.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Offline warning */}
      {offlineActive && (
        <div className="notice-banner notice-error" role="alert">
          <WifiOff size={20} style={{ flexShrink: 0 }} aria-hidden="true" />
          <div style={{ flex: 1 }}>
            <strong>Mode Luring Aktif</strong> — menampilkan teks &amp; poster fallback.
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSimulatedDelay(false);
              updatePreferences({ simulateOfflineMedia: false });
            }}
          >
            Coba Hubungkan Kembali
          </button>
        </div>
      )}

      {/* BAGIAN 1: ANIMASI PEMBUKA */}
      <DestinationVideoPlayer
        destination={destination}
        autoOpenFullscreen={source === 'qr'}
        customAnimationUrl={customAnimationUrl}
      />

      {/* BAGIAN 2: INFORMASI DESTINASI (Compact Tabbed Card) */}
      <section className="card" aria-labelledby="info-dest-heading">
        <div className="card-body stack-md">
          <div className="row-between" style={{ gap: '0.45rem' }}>
            <h2 id="info-dest-heading" style={{ margin: 0, fontSize: 'clamp(1.08rem, 2.6vw, 1.28rem)' }}>
              Wawasan &amp; Informasi Destinasi
            </h2>
            <div className="chip-row" style={{ gap: '0.28rem' }}>
              {destination.category.map((c) => (
                <span key={c} className="badge badge-neutral badge-singleline">
                  {c}
                </span>
              ))}
            </div>
          </div>

          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.55 }}>
            {destination.description}
          </p>

          <div className="chip-row" style={{ gap: '0.32rem' }}>
            {destination.highlights.map((hl) => (
              <span key={hl} className="badge badge-gold">
                <Sparkles size={11} aria-hidden="true" />
                {hl}
              </span>
            ))}
          </div>

          {/* Info Tab Selector */}
          <div className="tab-bar" role="tablist" aria-label="Detail informasi destinasi">
            <button
              type="button"
              role="tab"
              aria-selected={infoTab === 'cerita'}
              className={`filter-chip hero-compact-btn ${infoTab === 'cerita' ? 'active' : ''}`}
              onClick={() => setInfoTab('cerita')}
            >
              Sejarah &amp; Budaya
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={infoTab === 'panduan'}
              className={`filter-chip hero-compact-btn ${infoTab === 'panduan' ? 'active' : ''}`}
              onClick={() => setInfoTab('panduan')}
            >
              Aktivitas &amp; Fasilitas
            </button>
          </div>

          {infoTab === 'cerita' ? (
            <div className="stack-sm">
              <div>
                <h2 style={{ margin: 0, fontSize: '1rem' }}>Sejarah &amp; Cerita</h2>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {destination.history}
                </p>
              </div>
              <div>
                <h3 style={{ margin: '0.35rem 0 0', fontSize: '0.96rem' }}>Budaya &amp; Tradisi</h3>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {destination.culture}
                </p>
              </div>
              <div>
                <h3 style={{ margin: '0.35rem 0 0', fontSize: '0.96rem' }}>Demografi Masyarakat</h3>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {getDestinationEducationBrief(destination).demographyPoint}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-2">
              <div className="stack-sm">
                <h2 style={{ margin: 0, fontSize: '1rem' }}>Aktivitas Wisata</h2>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.9rem' }}>
                  {destination.activities.map((act) => (
                    <li key={act} style={{ marginBottom: '0.2rem' }}>
                      {act}
                    </li>
                  ))}
                </ul>

                <div
                  style={{
                    background: 'var(--bg-subtle)',
                    padding: '0.78rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.88rem',
                  }}
                  className="stack-sm"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Clock size={15} aria-hidden="true" />
                    <strong>Waktu Terbaik:</strong>
                  </div>
                  <span>{destination.bestTime}</span>
                  <div>
                    <strong>Akses &amp; Tips:</strong> {destination.accessTips}
                  </div>
                </div>
              </div>

              <div
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.85rem',
                }}
                className="stack-sm"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Accessibility size={16} aria-hidden="true" />
                  <strong>Fasilitas &amp; Aksesibilitas</strong>
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.88rem' }}>
                  {destination.facilities.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {destination.accessibility.wheelchairInfo} {destination.accessibility.notes}
                </p>
              </div>
            </div>
          )}

          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <BookOpen size={14} aria-hidden="true" />
              Sumber:
            </strong>{' '}
            {destination.sources.map((s) => `${s.label} (${s.year})`).join('; ')}.
          </div>
        </div>
      </section>

      {/* MISI KUIS EDUKASI DESTINASI */}
      <DestinationQuizCard destination={destination} />

      {/* BAGIAN 3: GALERI FOTO CAROUSEL */}
      <DestinationPhotoCarousel
        destination={destination}
        visitorPhotos={destinationUploads}
        onEnlargePhoto={setEnlargedPhoto}
      />

      {/* BAGIAN 3B: UNGGAH FOTO & ANIMASI KUNJUNGAN */}
      <DestinationVisitUploadCard
        destination={destination}
        visitSource={source}
        onEnlargePhoto={setEnlargedPhoto}
      />

      {/* BAGIAN 4: LOKASI GEOGRAFIS & VALIDASI NAVIGASI */}
      <section className="card" aria-labelledby="location-heading">
        <div className="card-body stack-md">
          <div className="row-between" style={{ gap: '0.45rem' }}>
            <h2 id="location-heading" style={{ margin: 0, fontSize: 'clamp(1.08rem, 2.6vw, 1.24rem)' }}>
              Lokasi Geografis &amp; Navigasi
            </h2>
            <span className={`badge ${isValidIndonesiaCoord ? 'badge-success' : 'badge-warning'} badge-singleline`}>
              <ShieldCheck size={13} aria-hidden="true" />
              {isValidIndonesiaCoord ? 'Koordinat Valid • WGS-84' : 'Perlu Verifikasi'}
            </span>
          </div>

          <div className="grid grid-2" style={{ alignItems: 'center' }}>
            <div className="stack-sm">
              <svg
                viewBox={`0 0 ${regionProjection.W} ${regionProjection.H}`}
                role="img"
                aria-label={`Peta titik lokasi ${destination.name} pada koordinat ${destination.latitude}, ${destination.longitude}`}
                className="detail-region-map-svg"
              >
                <defs>
                  <linearGradient id="detailOceanBg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EFF6FF" />
                    <stop offset="100%" stopColor="#DBEAFE" />
                  </linearGradient>
                </defs>
                <rect width={regionProjection.W} height={regionProjection.H} rx="12" fill="url(#detailOceanBg)" />
                <path
                  d="M0 55 H480 M0 110 H480 M0 165 H480 M120 0 V220 M240 0 V220 M360 0 V220"
                  stroke="rgba(32, 32, 32, 0.08)"
                  strokeDasharray="4 4"
                />
                {regionProjection.paths.map((d, idx) => (
                  <path
                    key={`detail-island-${idx}`}
                    d={d}
                    fill="#202020"
                    fillOpacity="0.86"
                    stroke="#FFC928"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                ))}
                <g transform={`translate(${regionProjection.pinX}, ${regionProjection.pinY})`}>
                  <circle r="15" fill="rgba(255, 201, 40, 0.45)" />
                  <circle r="7.5" fill="#FFC928" stroke="#202020" strokeWidth="2.5" />
                  <rect
                    x="-62"
                    y="-31"
                    width="124"
                    height="19"
                    rx="9.5"
                    fill="#202020"
                    stroke="#FFC928"
                    strokeWidth="1"
                  />
                  <text
                    y="-18"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#FFFFFF"
                  >
                    {destination.name.length > 21
                      ? `${destination.name.slice(0, 19)}…`
                      : destination.name}
                  </text>
                </g>
              </svg>

              {showLiveMap && (
                <div className="detail-osm-frame-wrap">
                  <iframe
                    title={`Peta OpenStreetMap ${destination.name}`}
                    src={osmEmbedUrl}
                    className="detail-osm-iframe"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
            </div>

            <div className="stack-sm">
              <div className="detail-coord-card stack-sm">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <MapPin size={18} color="#B45309" aria-hidden="true" />
                  <strong style={{ fontSize: '0.96rem' }}>
                    {destination.province}, {destination.region}
                  </strong>
                </div>

                <div className="detail-coord-grid">
                  <div>
                    <span className="detail-coord-label">Desimal (Lat, Lon)</span>
                    <code className="detail-coord-value">{coordText}</code>
                  </div>
                  <div>
                    <span className="detail-coord-label">Format DMS</span>
                    <span className="detail-coord-dms">
                      {formatDms(destination.latitude, 'LU', 'LS')},{' '}
                      {formatDms(destination.longitude, 'BT', 'BB')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="chip-row hero-compact-actions">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary btn-sm hero-compact-btn"
                >
                  <ExternalLink size={14} aria-hidden="true" />
                  Buka Navigasi
                </a>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-gold btn-sm hero-compact-btn"
                >
                  <Navigation size={14} aria-hidden="true" />
                  Petunjuk Rute
                </a>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm hero-compact-btn"
                  onClick={handleCopyCoord}
                >
                  {copiedCoord ? (
                    <>
                      <Check size={14} aria-hidden="true" />
                      Tersalin!
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden="true" />
                      Salin Koordinat
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className={`filter-chip hero-compact-btn ${showLiveMap ? 'active' : ''}`}
                  aria-expanded={showLiveMap}
                  onClick={() => setShowLiveMap((v) => !v)}
                >
                  <MapIcon size={14} aria-hidden="true" />
                  {showLiveMap ? 'Tutup Peta OSM' : 'Cek Peta OSM'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Events */}
      {relatedEvents.length > 0 && (
        <section className="card" aria-labelledby="dest-events-heading">
          <div className="card-body stack-sm">
            <h2 id="dest-events-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
              Agenda Event Sekitar {destination.name}
            </h2>
            {relatedEvents.map((ev) => (
              <div key={ev.id} className="row-between">
                <div>
                  <strong>{ev.title}</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {ev.event_date} • {ev.location}
                  </div>
                </div>
                <Link to={`/events/${ev.id}`} className="btn btn-secondary btn-sm">
                  Detail Event
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* BAGIAN 5: EKSPLORASI LANJUTAN */}
      <section className="card" aria-labelledby="nearby-heading">
        <div className="card-body stack-md">
          <div className="row-between">
            <h2 id="nearby-heading" style={{ margin: 0, fontSize: '1.2rem' }}>
              Eksplorasi Lanjutan — Destinasi Terdekat
            </h2>
            <div className="chip-row">
              <Link to="/explore" className="btn btn-primary btn-sm">
                <Globe size={15} aria-hidden="true" />
                Peta 3D
              </Link>
              <Link to="/destinasi" className="btn btn-secondary btn-sm">
                <Compass size={15} aria-hidden="true" />
                Semua Destinasi
              </Link>
            </div>
          </div>

          <div className="grid dest-catalog-grid">
            {nearbyDestinations.map((near) => {
              const nearThumb =
                near.thumbnail_url.trim() ||
                near.image_gallery.find((g) => g.url.trim())?.url.trim() ||
                '';
              return (
                <Link
                  key={near.slug}
                  to={`/destinasi/${near.slug}?source=recommendation`}
                  className="card dest-card"
                  style={{ textDecoration: 'none' }}
                >
                  <div className={`dest-card-media ${nearThumb ? 'has-image' : ''}`}>
                    {nearThumb ? (
                      <img
                        src={nearThumb}
                        alt={`Foto destinasi ${near.name}`}
                      />
                    ) : (
                      <div className="media-empty-slot">
                        <ImageIcon size={20} color="var(--brand-primary)" aria-hidden="true" />
                        <span>Slot foto belum diisi</span>
                      </div>
                    )}
                  </div>
                  <div className="card-body stack-sm" style={{ padding: '0.58rem 0.64rem' }}>
                    <span className="badge badge-brand badge-singleline" style={{ alignSelf: 'flex-start' }}>
                      {near.region}
                    </span>
                    <h3 className="dest-card-title">{near.name}</h3>
                    <span className="dest-card-province">
                      {near.province}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {simulatedDelay && <span className="sr-only">Memuat...</span>}
        </div>
      </section>

      {/* Modal: QR Code Destinasi */}
      {qrModalOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQrModalOpen(false);
          }}
        >
          <div
            className="modal-card stack-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dest-qr-modal-title"
          >
            <div className="row-between">
              <h2 id="dest-qr-modal-title" style={{ margin: 0, fontSize: '1.12rem' }}>
                QR Code {destination.name}
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Tutup QR Code destinasi"
                onClick={() => setQrModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <QRCodeGenerator
              destination={destination}
              onScanTrigger={() => setQrModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Photo Lightbox Modal */}
      {enlargedPhoto && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Perbesar foto: ${enlargedPhoto.caption}`}
          onClick={() => setEnlargedPhoto(null)}
        >
          <div className="modal-card stack-md" onClick={(e) => e.stopPropagation()}>
            <div className="row-between">
              <strong>{enlargedPhoto.caption}</strong>
              <button
                type="button"
                className="icon-btn"
                aria-label="Tutup perbesar foto"
                onClick={() => setEnlargedPhoto(null)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <img
              src={enlargedPhoto.url}
              alt={enlargedPhoto.alt}
              style={{ width: '100%', borderRadius: 'var(--radius-sm)' }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
