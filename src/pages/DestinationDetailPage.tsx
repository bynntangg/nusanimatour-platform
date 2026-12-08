import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Accessibility,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Clock,
  Compass,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  MapPin,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import type { ExplorationSource, GalleryImage } from '../types/models';
import { useApp } from '../context/AppContext';
import {
  getDestinationBySlug,
  getEventsForDestination,
  getNearbyDestinations,
} from '../services/dataService';
import { DestinationVideoPlayer } from '../components/DestinationVideoPlayer';
import { DestinationPhotoCarousel } from '../components/DestinationPhotoCarousel';
import { DestinationQuizCard } from '../components/DestinationQuizCard';
import { QRCodeGenerator } from '../components/QRCodeGenerator';
import { ErrorState } from '../components/StateFeedback';
import { getDestinationEducationBrief } from '../services/quizService';

export const DestinationDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const sourceParam = searchParams.get('source') as ExplorationSource | null;
  const source: ExplorationSource =
    sourceParam && ['map', 'qr', 'search', 'recommendation'].includes(sourceParam)
      ? sourceParam
      : 'map';

  const destination = getDestinationBySlug(slug);
  const {
    state,
    exploredSlugs,
    recordExploration,
    isItemSaved,
    toggleSavedItem,
    updatePreferences,
  } = useApp();

  const [enlargedPhoto, setEnlargedPhoto] = useState<GalleryImage | null>(null);
  const [simulatedDelay, setSimulatedDelay] = useState(false);

  useEffect(() => {
    if (destination) {
      recordExploration(destination, source);
    }
  }, [destination, source, recordExploration]);

  const nearbyDestinations = useMemo(
    () => (destination ? getNearbyDestinations(destination, 3) : []),
    [destination],
  );
  const relatedEvents = useMemo(
    () => (destination ? getEventsForDestination(destination.slug) : []),
    [destination],
  );

  // Unknown slug handling (PRD v2.0 Gambar 7 & AT-30)
  if (!destination) {
    return (
      <div className="stack-md" style={{ maxWidth: '640px', margin: '1rem auto' }}>
        <ErrorState
          title="Destinasi tidak ditemukan"
          description={`Slug destinasi "${slug ?? ''}" tidak dikenal atau belum tersedia pada data destinasi. Pastikan URL atau QR Code merujuk destinasi yang valid.`}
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
  const offlineActive =
    state.user.preferences.simulateOfflineMedia ||
    (typeof navigator !== 'undefined' && navigator.onLine === false);

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${destination.latitude},${destination.longitude}`;

  return (
    <div className="stack-lg">
      {/* Top Bar */}
      <div className="row-between">
        <div className="chip-row">
          <Link to="/explore" className="btn btn-secondary btn-sm">
            <ArrowLeft size={16} aria-hidden="true" />
            Kembali ke Peta
          </Link>
          {source === 'qr' && (
            <span className="badge badge-gold">
              <Sparkles size={13} aria-hidden="true" />
              Akses via QR Code
            </span>
          )}
        </div>

        <button
          type="button"
          className={`btn btn-sm ${saved ? 'btn-primary' : 'btn-secondary'}`}
          aria-pressed={saved}
          onClick={() => toggleSavedItem('destination', destination.slug)}
        >
          {saved ? (
            <>
              <BookmarkCheck size={16} aria-hidden="true" />
              Tersimpan
            </>
          ) : (
            <>
              <Bookmark size={16} aria-hidden="true" />
              Simpan Destinasi
            </>
          )}
        </button>
      </div>

      {/* Offline / Connection warning per PRD v2.0 10.3 #6 & AT-29 */}
      {offlineActive && (
        <div className="notice-banner notice-error" role="alert">
          <WifiOff size={20} style={{ flexShrink: 0 }} aria-hidden="true" />
          <div style={{ flex: 1 }}>
            <strong>Koneksi internet diperlukan untuk pemuatan media penuh</strong>
            <p style={{ margin: '0.2rem 0 0.6rem' }}>
              Halaman ini sedang menampilkan mode poster fallback dan informasi teks
              destinasi secara luring.
            </p>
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
        </div>
      )}

      {/* BAGIAN 1: VIDEO PEMBUKA (VIDEO-FIRST EXPERIENCE — PRD v2.0 Section 9, AT-11) */}
      <DestinationVideoPlayer destination={destination} />

      {/* BAGIAN 2: INFORMASI DESTINASI (PRD v2.0 Gambar 5 & AT-16) */}
      <section className="card" aria-labelledby="info-dest-heading">
        <div className="card-body stack-md">
          <div className="row-between">
            <div className="chip-row">
              <span className="badge badge-brand">{destination.region}</span>
              <span className="badge badge-neutral">{destination.province}</span>
              {destination.category.map((c) => (
                <span key={c} className="badge badge-neutral">
                  {c}
                </span>
              ))}
              {exploredSlugs.includes(destination.slug) && (
                <span className="badge badge-success">Tercatat pada Eksplorasi</span>
              )}
            </div>
          </div>

          <div>
            <h1 id="info-dest-heading" style={{ margin: 0, fontSize: '1.9rem' }}>
              {destination.name}
            </h1>
            <p style={{ margin: '0.45rem 0 0', fontSize: '1.02rem', color: 'var(--text-primary)' }}>
              {destination.description}
            </p>
          </div>

          {/* Daya Tarik Utama */}
          <div>
            <h2 style={{ margin: '0 0 0.45rem', fontSize: '1.05rem' }}>
              Daya Tarik Utama
            </h2>
            <div className="chip-row">
              {destination.highlights.map((hl) => (
                <span key={hl} className="badge badge-gold">
                  {hl}
                </span>
              ))}
            </div>
          </div>

          {/* Sejarah, Budaya, Aktivitas, Waktu Terbaik, Akses & Tips */}
          <div className="grid grid-2">
            <div className="stack-sm">
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Sejarah & Cerita</h2>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                {destination.history}
              </p>
              <h3 style={{ margin: '0.4rem 0 0', fontSize: '1.02rem' }}>
                Budaya & Tradisi
              </h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                {destination.culture}
              </p>
              <h3 style={{ margin: '0.4rem 0 0', fontSize: '1.02rem' }}>
                Demografi & Masyarakat Lokal
              </h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                {getDestinationEducationBrief(destination).demographyPoint}
              </p>
            </div>

            <div className="stack-sm">
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Aktivitas Wisata</h2>
              <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                {destination.activities.map((act) => (
                  <li key={act} style={{ marginBottom: '0.25rem' }}>
                    {act}
                  </li>
                ))}
              </ul>

              <div
                style={{
                  background: 'var(--bg-subtle)',
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                }}
                className="stack-sm"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Clock size={16} aria-hidden="true" />
                  <strong>Waktu Terbaik:</strong>
                </div>
                <span style={{ fontSize: '0.92rem' }}>{destination.bestTime}</span>
                <div style={{ marginTop: '0.25rem' }}>
                  <strong>Akses & Tips Wisata:</strong>
                </div>
                <span style={{ fontSize: '0.92rem' }}>{destination.accessTips}</span>
              </div>
            </div>
          </div>

          {/* Fasilitas, Aksesibilitas & Referensi */}
          <div className="grid grid-2">
            <div
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.9rem',
              }}
              className="stack-sm"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Accessibility size={17} aria-hidden="true" />
                <strong>Fasilitas & Aksesibilitas Lokasi</strong>
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.9rem' }}>
                {destination.facilities.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {destination.accessibility.wheelchairInfo}{' '}
                {destination.accessibility.notes}
              </p>
            </div>

            <QRCodeGenerator destination={destination} />
          </div>

          {/* Sumber Referensi */}
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <BookOpen size={15} aria-hidden="true" />
              Referensi Data Awal:
            </strong>{' '}
            {destination.sources.map((s) => `${s.label} (${s.year})`).join('; ')}.
            Koordinat, wilayah administratif, dan media bersifat kurasi digital dan
            wajib diverifikasi sebelum peluncuran publik.
          </div>
        </div>
      </section>

      {/* MISI KUIS EDUKASI DESTINASI (Duolingo & Ke Gunung Style) */}
      <DestinationQuizCard destination={destination} />

      {/* BAGIAN 3: GALERI FOTO CAROUSEL (PRD v2.0 Gambar 5, FR-13, AT-17) */}
      <DestinationPhotoCarousel
        destination={destination}
        onEnlargePhoto={setEnlargedPhoto}
      />

      {/* BAGIAN 4: LOKASI GEOGRAFIS (PRD v2.0 Gambar 5, FR-14, AT-18) */}
      <section className="card" aria-labelledby="location-heading">
        <div className="card-body stack-md">
          <h2 id="location-heading" style={{ margin: 0, fontSize: '1.25rem' }}>
            Lokasi Geografis & Navigasi
          </h2>

          <div className="grid grid-2" style={{ alignItems: 'center' }}>
            <svg
              viewBox="0 0 480 200"
              role="img"
              aria-label={`Peta titik lokasi ${destination.name} pada koordinat ${destination.latitude}, ${destination.longitude}`}
              style={{
                width: '100%',
                borderRadius: 'var(--radius-sm)',
                background: 'linear-gradient(180deg, #dff1f6 0%, #c6e5ee 100%)',
                border: '1px solid var(--border-color)',
              }}
            >
              <path
                d="M0 100 H480 M240 0 V200"
                stroke="rgba(23,76,60,0.16)"
                strokeDasharray="4 4"
              />
              {(() => {
                const px = Math.max(
                  20,
                  Math.min(460, ((destination.longitude - 94) / 48) * 440 + 20),
                );
                const py = Math.max(
                  20,
                  Math.min(180, ((6.8 - destination.latitude) / 18.3) * 160 + 20),
                );
                return (
                  <g transform={`translate(${px}, ${py})`}>
                    <circle r="14" fill="rgba(199, 164, 91, 0.35)" />
                    <circle r="7" fill="#174C3C" stroke="#FFFFFF" strokeWidth="2.5" />
                    <text
                      y="-14"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#174C3C"
                    >
                      {destination.name}
                    </text>
                  </g>
                );
              })()}
            </svg>

            <div className="stack-sm">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <MapPin size={18} color="var(--brand-primary)" aria-hidden="true" />
                <strong>
                  {destination.province}, {destination.region}
                </strong>
              </div>
              <div>
                Koordinat geografis:{' '}
                <code>
                  {destination.latitude.toFixed(4)}, {destination.longitude.toFixed(4)}
                </code>
              </div>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Gunakan tautan navigasi eksternal untuk melihat rute perjalanan dari
                lokasi Anda saat ini.
              </p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary btn-sm"
                style={{ alignSelf: 'flex-start' }}
              >
                <ExternalLink size={15} aria-hidden="true" />
                Buka Navigasi
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Related Events if available */}
      {relatedEvents.length > 0 && (
        <section className="card" aria-labelledby="dest-events-heading">
          <div className="card-body stack-sm">
            <h2 id="dest-events-heading" style={{ margin: 0, fontSize: '1.15rem' }}>
              Agenda Event di Sekitar {destination.name} (Data Demo)
            </h2>
            {relatedEvents.map((ev) => (
              <div key={ev.id} className="row-between">
                <div>
                  <strong>{ev.title}</strong>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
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

      {/* BAGIAN 5: EKSPLORASI LANJUTAN (PRD v2.0 Gambar 5) */}
      <section className="card" aria-labelledby="nearby-heading">
        <div className="card-body stack-md">
          <div className="row-between">
            <div>
              <h2 id="nearby-heading" style={{ margin: 0, fontSize: '1.25rem' }}>
                Eksplorasi Lanjutan — Destinasi Terdekat
              </h2>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Rekomendasi destinasi terdekat untuk melanjutkan perjalanan digital Anda.
              </p>
            </div>
            <div className="chip-row">
              <Link to="/explore" className="btn btn-primary btn-sm">
                <Globe size={15} aria-hidden="true" />
                Kembali ke Peta
              </Link>
              <Link to="/destinasi" className="btn btn-secondary btn-sm">
                <Compass size={15} aria-hidden="true" />
                Jelajah Destinasi Lain
              </Link>
            </div>
          </div>

          <div className="grid grid-3">
            {nearbyDestinations.map((near) => {
              const nearThumb =
                near.thumbnail_url.trim() ||
                near.image_gallery.find((g) => g.url.trim())?.url.trim() ||
                '';
              return (
                <Link
                  key={near.slug}
                  to={`/destinasi/${near.slug}?source=recommendation`}
                  className="card"
                  style={{ textDecoration: 'none' }}
                >
                  {nearThumb ? (
                    <img
                      src={nearThumb}
                      alt={`Foto destinasi ${near.name}`}
                      style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      className="media-empty-slot"
                      style={{ aspectRatio: '16 / 9', minHeight: '140px' }}
                    >
                      <ImageIcon size={22} color="var(--brand-primary)" aria-hidden="true" />
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Slot foto belum diisi
                      </span>
                    </div>
                  )}
                  <div className="card-body stack-sm">
                    <span className="badge badge-brand" style={{ alignSelf: 'flex-start' }}>
                      Terdekat • {near.region}
                    </span>
                    <h3 style={{ margin: 0, fontSize: '1.02rem' }}>{near.name}</h3>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {near.province}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {simulatedDelay && (
            <span className="sr-only">Memuat...</span>
          )}
        </div>
      </section>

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
