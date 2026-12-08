import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Captions,
  FileText,
  Film,
  Maximize2,
  Pause,
  Play,
  RefreshCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Destination } from '../types/models';
import { useApp } from '../context/AppContext';
import { getDestinationEducationBrief } from '../services/quizService';

interface DestinationVideoPlayerProps {
  destination: Destination;
}

export const DestinationVideoPlayer: React.FC<DestinationVideoPlayerProps> = ({
  destination,
}) => {
  const { state, updatePreferences } = useApp();
  const { captionsEnabled, transcriptExpanded, simulateOfflineMedia } =
    state.user.preferences;

  const hasVideoUrl = Boolean(destination.video_url?.trim());
  const hasPosterUrl = Boolean(destination.thumbnail_url?.trim());

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [videoError, setVideoError] = useState<boolean>(() => simulateOfflineMedia);
  const [isPlaying, setIsPlaying] = useState<boolean>(
    () => hasVideoUrl && !simulateOfflineMedia,
  );
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [showTranscript, setShowTranscript] = useState<boolean>(transcriptExpanded);

  useEffect(() => {
    setVideoError(simulateOfflineMedia);
    setIsMuted(true);
    setIsPlaying(hasVideoUrl && !simulateOfflineMedia);
  }, [destination.slug, hasVideoUrl, simulateOfflineMedia]);

  const handleTogglePlay = () => {
    const vid = videoRef.current;
    if (!vid || !hasVideoUrl || videoError) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
    updatePreferences({ audioNarration: !nextMuted });
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };

  const handleRetry = () => {
    if (simulateOfflineMedia) {
      updatePreferences({ simulateOfflineMedia: false });
    }
    setVideoError(false);
    if (hasVideoUrl && videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const chapters = destination.storytelling?.chapters ?? [];
  const eduBrief = useMemo(
    () => getDestinationEducationBrief(destination),
    [destination],
  );

  return (
    <section
      ref={containerRef}
      className="card"
      aria-label={`Video Pembuka Destinasi ${destination.name}`}
    >
      <div className="card-body stack-md">
        <div className="row-between">
          <div>
            <span className="badge badge-brand">
              Video Edukasi Animasi (Gaya Kok Bisa?) • Scan QR
            </span>
            <h2 style={{ margin: '0.35rem 0 0', fontSize: '1.25rem' }}>
              {destination.storytelling?.title || `Video Edukasi ${destination.name}`}
            </h2>
          </div>

          <span className="badge badge-neutral">
            {videoError
              ? 'Poster / Fallback'
              : hasVideoUrl
                ? 'Video Siap Diputar'
                : 'Slot Video Kosong'}
          </span>
        </div>

        {/* Video Container: Fallback Error OR Real Video OR Empty Placeholder Format */}
        <div style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
          {videoError ? (
            <div>
              {hasPosterUrl ? (
                <img
                  src={destination.thumbnail_url}
                  alt={`Poster alternatif ${destination.name}`}
                  style={{
                    width: '100%',
                    aspectRatio: '16 / 9',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              ) : (
                <div className="media-empty-slot media-empty-slot-lg">
                  <Film size={36} color="var(--brand-primary)" aria-hidden="true" />
                  <strong>Poster Alternatif {destination.name}</strong>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    (Belum ada poster — isi <code>thumbnail_url</code> di{' '}
                    <code>src/data/destinations.json</code>)
                  </span>
                </div>
              )}

              <div
                className="notice-banner notice-error"
                style={{ marginTop: '0.75rem', marginBottom: 0 }}
                role="alert"
              >
                <AlertTriangle size={19} style={{ flexShrink: 0 }} aria-hidden="true" />
                <div style={{ flex: 1 }}>
                  <strong>Video gagal dimuat — Tampilan alternatif ditampilkan</strong>
                  <p style={{ margin: '0.2rem 0 0.65rem' }}>
                    Koneksi lambat atau berkas video belum tersedia. Informasi
                    destinasi di bawah tetap dapat dibaca secara penuh.
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleRetry}
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                    Muat Ulang Video
                  </button>
                </div>
              </div>
            </div>
          ) : hasVideoUrl ? (
            <div style={{ position: 'relative' }}>
              <video
                ref={videoRef}
                src={destination.video_url}
                poster={hasPosterUrl ? destination.thumbnail_url : undefined}
                autoPlay
                muted={isMuted}
                playsInline
                controls
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onError={() => setVideoError(true)}
                style={{
                  width: '100%',
                  aspectRatio: '16 / 9',
                  background: '#0f251e',
                  display: 'block',
                }}
              />

              <div
                style={{
                  position: 'absolute',
                  top: '0.75rem',
                  left: '0.75rem',
                  right: '0.75rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '0.5rem',
                  pointerEvents: 'none',
                }}
              >
                <div
                  style={{
                    background: 'rgba(12, 24, 19, 0.82)',
                    color: '#ffffff',
                    padding: '0.45rem 0.75rem',
                    borderRadius: '10px',
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>
                    {destination.name.toUpperCase()}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#f7f3e9' }}>
                    {destination.province}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  style={{ pointerEvents: 'auto' }}
                  aria-pressed={!isMuted}
                  onClick={handleToggleSound}
                >
                  {isMuted ? (
                    <>
                      <VolumeX size={15} aria-hidden="true" />
                      Ketuk: Aktifkan Suara
                    </>
                  ) : (
                    <>
                      <Volume2 size={15} aria-hidden="true" />
                      Suara Aktif
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="media-empty-slot media-empty-slot-lg">
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '999px',
                  background: 'var(--brand-soft)',
                  color: 'var(--brand-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Film size={28} aria-hidden="true" />
              </div>
              <div style={{ textAlign: 'center', maxWidth: '52ch' }}>
                <div style={{ fontWeight: 800, fontSize: '1.08rem', color: 'var(--text-primary)' }}>
                  Slot Video Pembuka — {destination.name}
                </div>
                <p style={{ margin: '0.3rem 0 0.55rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Video dan thumbnail masih dikosongkan. Tambahkan URL video Anda
                  pada <code>video_url</code> dan poster pada{' '}
                  <code>thumbnail_url</code> untuk entri{' '}
                  <code>{destination.slug}</code> di{' '}
                  <code>src/data/destinations.json</code>.
                </p>
                <code
                  style={{
                    display: 'inline-block',
                    fontSize: '0.78rem',
                    background: 'var(--bg-surface)',
                    padding: '0.35rem 0.6rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  {`"video_url": "/videos/${destination.slug}.mp4", "thumbnail_url": "/images/${destination.slug}.jpg"`}
                </code>
              </div>
            </div>
          )}
        </div>

        {/* Video Controls */}
        <div className="row-between">
          <div className="chip-row">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={!hasVideoUrl || videoError}
              onClick={handleTogglePlay}
            >
              {isPlaying ? (
                <>
                  <Pause size={15} aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play size={15} aria-hidden="true" />
                  Putar Video
                </>
              )}
            </button>

            <button
              type="button"
              className="btn btn-gold btn-sm"
              disabled={!hasVideoUrl || videoError}
              aria-pressed={!isMuted}
              onClick={handleToggleSound}
            >
              {isMuted ? (
                <>
                  <VolumeX size={15} aria-hidden="true" />
                  Aktifkan Suara
                </>
              ) : (
                <>
                  <Volume2 size={15} aria-hidden="true" />
                  Matikan Suara
                </>
              )}
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={!hasVideoUrl || videoError}
              onClick={handleFullscreen}
              aria-label="Layar penuh video"
            >
              <Maximize2 size={15} aria-hidden="true" />
              Layar Penuh
            </button>
          </div>

          <div className="chip-row">
            <button
              type="button"
              className={`filter-chip ${captionsEnabled ? 'active' : ''}`}
              aria-pressed={captionsEnabled}
              onClick={() => updatePreferences({ captionsEnabled: !captionsEnabled })}
            >
              <Captions size={15} aria-hidden="true" />
              Subtitle
            </button>
            <button
              type="button"
              className={`filter-chip ${showTranscript ? 'active' : ''}`}
              aria-expanded={showTranscript}
              onClick={() => setShowTranscript((v) => !v)}
            >
              <FileText size={15} aria-hidden="true" />
              Transkrip
            </button>
            {!videoError && (
              <button
                type="button"
                className="filter-chip"
                onClick={() => {
                  setIsPlaying(false);
                  setVideoError(true);
                }}
              >
                Simulasi Video Gagal
              </button>
            )}
          </div>
        </div>

        {captionsEnabled && chapters[0] && (
          <div className="caption-box" role="region" aria-live="polite" aria-label="Subtitle Video">
            <span style={{ color: '#c7a45b', marginRight: '0.45rem' }}>
              [Ringkasan Naskah]
            </span>
            {chapters[0].caption}
          </div>
        )}

        {showTranscript && chapters.length > 0 && (
          <div
            style={{
              background: 'var(--bg-subtle)',
              padding: '0.9rem 1rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
            }}
          >
            <h3 style={{ margin: '0 0 0.6rem', fontSize: '0.95rem' }}>
              Naskah / Transkrip Video Edukasi Animasi (Sejarah, Demografi & Info)
            </h3>
            <div className="stack-sm">
              {chapters.map((ch) => (
                <div key={ch.id} style={{ fontSize: '0.9rem' }}>
                  <strong>{ch.title}:</strong> {ch.narration}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Ringkasan Edukasi 3 Pilar Gaya Kok Bisa? (Tetap Terbaca Saat Sinyal Lemah) */}
        <div className="grid grid-3" aria-label="Poin Edukasi Sejarah, Demografi, dan Informasi">
          <div className="edu-digest-box">
            <span className="badge badge-brand">1. Sejarah</span>
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {eduBrief.historyPoint}
            </p>
          </div>
          <div className="edu-digest-box">
            <span className="badge badge-gold">2. Demografi & Masyarakat</span>
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {eduBrief.demographyPoint}
            </p>
          </div>
          <div className="edu-digest-box">
            <span className="badge badge-info">3. Informasi Lokasi</span>
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {eduBrief.infoPoint}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
