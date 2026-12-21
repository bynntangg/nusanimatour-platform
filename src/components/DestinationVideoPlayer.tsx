import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Film,
  Maximize2,
  Pause,
  Play,
  RefreshCw,
  RotateCw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Destination } from '../types/models';
import { useApp } from '../context/AppContext';
import { getDestinationEducationBrief } from '../services/quizService';
import { speakNarration, stopNarration } from '../services/narrationService';

interface DestinationVideoPlayerProps {
  destination: Destination;
  autoOpenFullscreen?: boolean;
  customAnimationUrl?: string;
  onFullscreenClose?: () => void;
}

export const DestinationVideoPlayer: React.FC<DestinationVideoPlayerProps> = ({
  destination,
  autoOpenFullscreen = false,
  customAnimationUrl = '',
  onFullscreenClose,
}) => {
  const { state, isIntroReady, scanSequence, updatePreferences } = useApp();
  const { simulateOfflineMedia } = state.user.preferences;

  const effectiveMediaUrl =
    destination.video_url?.trim() || customAnimationUrl.trim() || '';
  const hasAnimationUrl = Boolean(effectiveMediaUrl);
  const hasPosterUrl = Boolean(destination.thumbnail_url?.trim());

  const containerRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fullscreenVideoRef = useRef<HTMLVideoElement>(null);
  const lastAutoOpenedKeyRef = useRef<string>('');
  const suppressNextInlineAutoplayRef = useRef<boolean>(false);

  const [mediaError, setMediaError] = useState<boolean>(() => simulateOfflineMedia);
  const [isPlaying, setIsPlaying] = useState<boolean>(
    () => hasAnimationUrl && !simulateOfflineMedia,
  );
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [fullscreenOpen, setFullscreenOpen] = useState<boolean>(false);
  const [landscapeAuto, setLandscapeAuto] = useState<boolean>(true);
  const [activePillarIdx, setActivePillarIdx] = useState<number>(0);
  const [narratingFullscreen, setNarratingFullscreen] = useState<boolean>(false);

  const eduBrief = useMemo(
    () => getDestinationEducationBrief(destination),
    [destination],
  );

  const pillarSlides = useMemo(
    () => [
      {
        label: '1. Sejarah',
        title: `Jejak Sejarah ${destination.name}`,
        text: eduBrief.historyPoint,
      },
      {
        label: '2. Demografi & Masyarakat',
        title: `Budaya & Masyarakat ${destination.province}`,
        text: eduBrief.demographyPoint,
      },
      {
        label: '3. Informasi Lokasi',
        title: `Panduan Kunjungan ${destination.name}`,
        text: eduBrief.infoPoint,
      },
    ],
    [destination.name, destination.province, eduBrief],
  );

  const tryUnmutedPlay = (vid: HTMLVideoElement | null, desiredMuted: boolean) => {
    if (!vid) return;
    const isJsdom =
      typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
    if (isJsdom) return;

    vid.muted = desiredMuted;
    vid.volume = 1;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err: unknown) => {
        const errName = (err as { name?: string })?.name;
        if (!vid.muted && errName === 'NotAllowedError') {
          vid.muted = true;
          setIsMuted(true);
          vid.play().catch(() => {});
        }
      });
    }
  };

  const scanKey = `${destination.slug}:${scanSequence}`;
  const autoOpenPending =
    autoOpenFullscreen && (!isIntroReady || lastAutoOpenedKeyRef.current !== scanKey);
  const showInlineVideo =
    hasAnimationUrl && !mediaError && isIntroReady && !fullscreenOpen && !autoOpenPending;

  useEffect(() => {
    setMediaError(simulateOfflineMedia);
    setIsMuted(false);
    setIsPlaying(hasAnimationUrl && !simulateOfflineMedia);
    setActivePillarIdx(0);
    suppressNextInlineAutoplayRef.current = false;
  }, [destination.slug, hasAnimationUrl, simulateOfflineMedia]);

  // Open fullscreen automatically once per QR scan + Splash + Onboarding completion
  useEffect(() => {
    if (autoOpenFullscreen && isIntroReady && lastAutoOpenedKeyRef.current !== scanKey) {
      lastAutoOpenedKeyRef.current = scanKey;
      suppressNextInlineAutoplayRef.current = false;
      setLandscapeAuto(true);
      setIsMuted(false);
      setFullscreenOpen(true);
    }
  }, [autoOpenFullscreen, isIntroReady, scanKey]);

  // Attempt landscape orientation lock cleanly when fullscreen is open (independent from audio playback)
  useEffect(() => {
    if (!fullscreenOpen || !hasAnimationUrl || mediaError || !landscapeAuto) return;
    const orientationApi = window.screen?.orientation as
      | (ScreenOrientation & { lock?: (orientation: string) => Promise<void> })
      | undefined;
    if (orientationApi && typeof orientationApi.lock === 'function') {
      orientationApi.lock('landscape').catch(() => {});
    }
  }, [fullscreenOpen, hasAnimationUrl, mediaError, landscapeAuto]);

  // Play fullscreen video with sound ON once when opening (never restarts on rotate toggle)
  useEffect(() => {
    if (!fullscreenOpen || !hasAnimationUrl || mediaError) return;
    const vid = fullscreenVideoRef.current;
    tryUnmutedPlay(vid, isMuted);

    return () => {
      const isJsdom =
        typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
      if (!isJsdom && vid && !vid.paused) {
        vid.pause();
      }
    };
  }, [fullscreenOpen, hasAnimationUrl, mediaError, scanKey]);

  // Play inline video only when entered normally (not behind fullscreen or right after closing fullscreen)
  useEffect(() => {
    if (!showInlineVideo) return;
    if (suppressNextInlineAutoplayRef.current) {
      suppressNextInlineAutoplayRef.current = false;
      setIsPlaying(false);
      return;
    }
    const vid = videoRef.current;
    tryUnmutedPlay(vid, isMuted);

    return () => {
      const isJsdom =
        typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
      if (!isJsdom && vid && !vid.paused) {
        vid.pause();
      }
    };
  }, [showInlineVideo, scanKey]);

  useEffect(() => {
    if (!fullscreenOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreenOpen]);

  useEffect(() => () => stopNarration(), []);

  const handleOpenFullscreen = () => {
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
    suppressNextInlineAutoplayRef.current = false;
    setLandscapeAuto(true);
    setFullscreenOpen(true);
  };

  const handleCloseFullscreen = () => {
    if (fullscreenVideoRef.current && !fullscreenVideoRef.current.paused) {
      fullscreenVideoRef.current.pause();
    }
    const orientationApi = window.screen?.orientation as
      | (ScreenOrientation & { unlock?: () => void })
      | undefined;
    if (orientationApi && typeof orientationApi.unlock === 'function') {
      try {
        orientationApi.unlock();
      } catch {
        // Ignore unsupported unlock
      }
    }
    suppressNextInlineAutoplayRef.current = true;
    setIsPlaying(false);
    setFullscreenOpen(false);
    stopNarration();
    setNarratingFullscreen(false);
    onFullscreenClose?.();
    window.requestAnimationFrame?.(() => {
      containerRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleTogglePlay = () => {
    const vid = fullscreenOpen ? fullscreenVideoRef.current : videoRef.current;
    if (!vid || !hasAnimationUrl || mediaError) return;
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
    if (videoRef.current) videoRef.current.muted = nextMuted;
    if (fullscreenVideoRef.current) fullscreenVideoRef.current.muted = nextMuted;
    updatePreferences({ audioNarration: !nextMuted });
  };

  const handleRetry = () => {
    if (simulateOfflineMedia) {
      updatePreferences({ simulateOfflineMedia: false });
    }
    setMediaError(false);
    if (hasAnimationUrl) {
      [videoRef.current, fullscreenVideoRef.current].forEach((el) => {
        if (el) {
          el.load();
          el.play().catch(() => {});
        }
      });
      setIsPlaying(true);
    }
  };

  const handleToggleNarration = () => {
    if (narratingFullscreen) {
      stopNarration();
      setNarratingFullscreen(false);
      return;
    }
    const slide = pillarSlides[activePillarIdx] ?? pillarSlides[0];
    const spoken = speakNarration(
      `${slide.title}. ${slide.text}`,
      state.user.preferences.language,
      () => setNarratingFullscreen(false),
    );
    setNarratingFullscreen(spoken);
  };

  const activeSlide = pillarSlides[activePillarIdx] ?? pillarSlides[0];

  return (
    <section
      id="animasi-destinasi"
      ref={containerRef}
      className="card video-cinema-card"
      aria-label={`Animasi Pembuka Destinasi ${destination.name}`}
    >
      <div className="video-cinema-header">
        <div className="row-between" style={{ alignItems: 'flex-start', gap: '0.45rem' }}>
          <div style={{ minWidth: 0 }}>
            <span className="badge badge-gold edu-video-pill">
              Animasi Edukasi • Scan QR
            </span>
            <h2
              style={{
                margin: '0.35rem 0 0',
                fontSize: 'clamp(1.04rem, 2.5vw, 1.25rem)',
                color: '#FFFFFF',
              }}
            >
              {destination.storytelling?.title || `Animasi Edukasi ${destination.name}`}
            </h2>
          </div>

          <span
            className="badge badge-singleline"
            style={{
              background: 'rgba(255, 255, 255, 0.14)',
              color: '#FFD95A',
              borderColor: 'rgba(255, 201, 40, 0.35)',
            }}
          >
            {mediaError
              ? 'Poster / Fallback'
              : hasAnimationUrl
                ? 'Animasi Siap'
                : 'Slot Animasi Kosong'}
          </span>
        </div>
      </div>

      <div className="card-body stack-md">
        {/* Main Animation Viewport */}
        <div style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
          {mediaError ? (
            <div>
              {hasPosterUrl ? (
                <img
                  src={destination.thumbnail_url}
                  alt={`Poster alternatif ${destination.name}`}
                  style={{
                    width: '100%',
                    height: 'auto',
                    aspectRatio: '16 / 9',
                    objectFit: 'contain',
                    background: '#141414',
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
                  <strong>Animasi gagal dimuat — Tampilan alternatif ditampilkan</strong>
                  <p style={{ margin: '0.2rem 0 0.65rem' }}>
                    Koneksi lambat atau berkas animasi belum tersedia. Informasi destinasi di
                    bawah tetap dapat dibaca secara penuh.
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleRetry}
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                    Muat Ulang Animasi
                  </button>
                </div>
              </div>
            </div>
          ) : hasAnimationUrl ? (
            showInlineVideo ? (
              <video
                ref={videoRef}
                src={effectiveMediaUrl}
                poster={hasPosterUrl ? destination.thumbnail_url : undefined}
                autoPlay={!suppressNextInlineAutoplayRef.current}
                muted={isMuted}
                playsInline
                preload="metadata"
                controls
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onError={() => setMediaError(true)}
                style={{
                  width: '100%',
                  aspectRatio: '16 / 9',
                  background: '#202020',
                  display: 'block',
                }}
              />
            ) : hasPosterUrl ? (
              <img
                src={destination.thumbnail_url}
                alt={`Pratinjau ${destination.name}`}
                style={{
                  width: '100%',
                  height: 'auto',
                  aspectRatio: '16 / 9',
                  objectFit: 'contain',
                  background: '#141414',
                  display: 'block',
                }}
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  aspectRatio: '16 / 9',
                  background: '#202020',
                }}
              />
            )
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
              <div style={{ textAlign: 'center', maxWidth: '50ch' }}>
                <div style={{ fontWeight: 800, fontSize: '1.02rem', color: 'var(--text-primary)' }}>
                  Slot Animasi Pembuka — {destination.name}
                </div>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Tambahkan URL animasi pada <code>video_url</code> dan{' '}
                  <code>thumbnail_url</code> untuk <code>{destination.slug}</code> di{' '}
                  <code>src/data/destinations.json</code>, atau unggah langsung di bawah.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Animation Controls */}
        <div className="row-between">
          <div className="chip-row">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={!hasAnimationUrl || mediaError}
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
                  Putar Animasi
                </>
              )}
            </button>

            <button
              type="button"
              className="btn btn-gold btn-sm"
              disabled={!hasAnimationUrl || mediaError}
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
              onClick={handleOpenFullscreen}
              aria-label="Tampilan penuh animasi"
            >
              <Maximize2 size={15} aria-hidden="true" />
              Layar Penuh
            </button>
          </div>

          <div className="chip-row">
            {!mediaError && (
              <button
                type="button"
                className="filter-chip"
                onClick={() => {
                  setIsPlaying(false);
                  setMediaError(true);
                }}
              >
                Simulasi Animasi Gagal
              </button>
            )}
          </div>
        </div>

        {/* 3 Pilar Animasi Edukasi */}
        <div
          className="grid grid-3 video-edu-grid"
          aria-label="Poin Edukasi Sejarah, Demografi, dan Informasi"
        >
          <div className="edu-digest-box">
            <span className="badge badge-brand badge-singleline">1. Sejarah</span>
            <p className="edu-digest-text">{eduBrief.historyPoint}</p>
          </div>
          <div className="edu-digest-box">
            <span className="badge badge-gold badge-singleline">2. Demografi &amp; Masyarakat</span>
            <p className="edu-digest-text">{eduBrief.demographyPoint}</p>
          </div>
          <div className="edu-digest-box">
            <span className="badge badge-info badge-singleline">3. Informasi Lokasi</span>
            <p className="edu-digest-text">{eduBrief.infoPoint}</p>
          </div>
        </div>
      </div>

      {/* Interactive Fullscreen Animation Overlay (Opened automatically after QR scan -> Loading -> Onboarding) */}
      {fullscreenOpen &&
        (hasAnimationUrl && !mediaError ? (
          <div
            className={`anim-fullscreen-backdrop is-video-mode ${
              landscapeAuto ? 'is-landscape-auto' : ''
            }`}
            role="dialog"
            aria-modal="true"
            aria-label={`Tampilan Penuh Animasi ${destination.name}`}
          >
            <div className="anim-landscape-frame">
              <div className="anim-fullscreen-hud-top">
                <div className="anim-fullscreen-hud-pill">
                  <Sparkles size={13} color="#FFC928" aria-hidden="true" />
                  <span>
                    {destination.name} • {destination.province}
                  </span>
                </div>

                <div className="anim-fullscreen-hud-actions">
                  <button
                    type="button"
                    className="btn btn-sm anim-hud-btn anim-hud-rotate-btn"
                    aria-pressed={landscapeAuto}
                    onClick={() => setLandscapeAuto((v) => !v)}
                  >
                    <RotateCw size={14} aria-hidden="true" />
                    {landscapeAuto ? 'Mode Tegak' : 'Mode Landscape'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm anim-hud-btn"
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
                    className="btn btn-gold btn-sm anim-hud-close-btn"
                    onClick={handleCloseFullscreen}
                  >
                    <X size={15} aria-hidden="true" />
                    Tutup &amp; Lihat Detail Destinasi
                  </button>
                </div>
              </div>

              <div className="anim-fullscreen-video-stage">
                <video
                  ref={fullscreenVideoRef}
                  src={effectiveMediaUrl}
                  poster={hasPosterUrl ? destination.thumbnail_url : undefined}
                  autoPlay
                  muted={isMuted}
                  playsInline
                  preload="auto"
                  controls
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onError={() => setMediaError(true)}
                  className="anim-fullscreen-video-edge"
                />
              </div>
            </div>
          </div>
        ) : (
          <div
            className="anim-fullscreen-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`Tampilan Penuh Animasi ${destination.name}`}
          >
            <div className="anim-fullscreen-topbar">
              <div style={{ minWidth: 0 }}>
                <span className="badge badge-gold badge-singleline">
                  <Sparkles size={12} aria-hidden="true" />
                  Animasi Edukasi • {destination.region}
                </span>
                <div className="anim-fullscreen-title">
                  {destination.name} — {destination.province}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-hero-glass btn-sm anim-fullscreen-close-btn"
                aria-label="Tutup tampilan penuh animasi"
                onClick={handleCloseFullscreen}
              >
                <X size={16} aria-hidden="true" />
                Tutup
              </button>
            </div>

            <div className="anim-fullscreen-stage">
              <div className="anim-fullscreen-storyboard">
                <div className="anim-storyboard-glow" aria-hidden="true" />
                <div className="anim-storyboard-badges">
                  <span className="badge badge-gold badge-singleline">
                    <Film size={12} aria-hidden="true" />
                    Animasi Edukasi Nusantara
                  </span>
                  <span className="badge badge-neutral badge-singleline">
                    {mediaError ? 'Mode Fallback Luring' : 'Slot Berkas Animasi Siap Diisi'}
                  </span>
                </div>

                <div className="anim-storyboard-card">
                  <span className="badge badge-brand badge-singleline">{activeSlide.label}</span>
                  <h3>{activeSlide.title}</h3>
                  <p>{activeSlide.text}</p>
                </div>

                <div className="anim-storyboard-controls">
                  <div className="chip-row" role="tablist" aria-label="Adegan animasi edukasi">
                    {pillarSlides.map((slide, idx) => (
                      <button
                        key={slide.label}
                        type="button"
                        role="tab"
                        aria-selected={activePillarIdx === idx}
                        className={`splash-chip ${activePillarIdx === idx ? 'active' : ''}`}
                        onClick={() => {
                          setActivePillarIdx(idx);
                          stopNarration();
                          setNarratingFullscreen(false);
                        }}
                      >
                        {slide.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={handleToggleNarration}
                  >
                    {narratingFullscreen ? (
                      <>
                        <VolumeX size={15} aria-hidden="true" />
                        Hentikan Narasi Suara
                      </>
                    ) : (
                      <>
                        <Volume2 size={15} aria-hidden="true" />
                        Putar Narasi Suara
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="anim-fullscreen-footer">
              <span className="anim-fullscreen-hint">
                Menutup layar penuh akan tetap menampilkan bagian Detail Destinasi {destination.name}.
              </span>
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={handleCloseFullscreen}
              >
                Tutup &amp; Lihat Detail Destinasi
              </button>
            </div>
          </div>
        ))}
    </section>
  );
};
