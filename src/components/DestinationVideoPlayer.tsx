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
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Destination, LanguageCode } from '../types/models';
import { useApp } from '../context/AppContext';
import { getDestinationEducationBrief } from '../services/quizService';
import { speakNarration, stopNarration } from '../services/narrationService';
import { localizeDestination } from '../services/contentI18n';
import {
  formatWebVtt,
  getActiveSubtitleCue,
  getSubtitleCues,
} from '../services/subtitleService';
import { getLanguageOption, LANGUAGE_OPTIONS, t, tr } from '../services/i18n';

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
  const { simulateOfflineMedia, language, captionsEnabled, subtitleLanguage } =
    state.user.preferences;
  const activeSubLang: LanguageCode = subtitleLanguage ?? language;

  const localizedDest = useMemo(
    () => localizeDestination(destination, language),
    [destination, language],
  );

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
  const [videoTimeSec, setVideoTimeSec] = useState<number>(0);
  const [videoDurationSec, setVideoDurationSec] = useState<number>(
    destination.slug === 'danau-toba' ? 237.9 : 60,
  );

  const eduBrief = useMemo(
    () => getDestinationEducationBrief(destination, language),
    [destination, language],
  );

  const subtitleCues = useMemo(
    () => getSubtitleCues(destination, activeSubLang, videoDurationSec),
    [destination, activeSubLang, videoDurationSec],
  );

  const activeSubtitleCue = useMemo(
    () => (captionsEnabled ? getActiveSubtitleCue(subtitleCues, videoTimeSec) : null),
    [captionsEnabled, subtitleCues, videoTimeSec],
  );

  const vttBlobUrl = useMemo(() => {
    if (
      typeof Blob === 'undefined' ||
      typeof URL === 'undefined' ||
      typeof URL.createObjectURL !== 'function'
    ) {
      return undefined;
    }
    try {
      const vttContent = formatWebVtt(subtitleCues);
      return URL.createObjectURL(new Blob([vttContent], { type: 'text/vtt' }));
    } catch {
      return undefined;
    }
  }, [subtitleCues]);

  useEffect(() => {
    return () => {
      if (vttBlobUrl && typeof URL.revokeObjectURL === 'function') {
        try {
          URL.revokeObjectURL(vttBlobUrl);
        } catch {
          // Ignore revoke failure
        }
      }
    };
  }, [vttBlobUrl]);

  const activeSubOption = useMemo(
    () => getLanguageOption(activeSubLang),
    [activeSubLang],
  );

  const pillarSlides = useMemo(
    () => [
      {
        label: t(language, 'vidPillar1'),
        title: t(language, 'vidHistoryTitle', { name: localizedDest.name }),
        text: eduBrief.historyPoint,
      },
      {
        label: t(language, 'vidPillar2'),
        title: t(language, 'vidDemoTitle', { province: localizedDest.province }),
        text: eduBrief.demographyPoint,
      },
      {
        label: t(language, 'vidPillar3'),
        title: t(language, 'vidInfoTitle', { name: localizedDest.name }),
        text: eduBrief.infoPoint,
      },
    ],
    [language, localizedDest.name, localizedDest.province, eduBrief],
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
    setVideoTimeSec(0);
    setVideoDurationSec(destination.slug === 'danau-toba' ? 237.9 : 60);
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
    if (vid && videoTimeSec > 0.2 && Math.abs(vid.currentTime - videoTimeSec) > 0.8) {
      try {
        vid.currentTime = videoTimeSec;
      } catch {
        // Ignore seek failure before metadata
      }
    }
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
    const vid = videoRef.current;
    if (vid && videoTimeSec > 0.2 && Math.abs(vid.currentTime - videoTimeSec) > 0.8) {
      try {
        vid.currentTime = videoTimeSec;
      } catch {
        // Ignore seek failure
      }
    }
    if (suppressNextInlineAutoplayRef.current) {
      suppressNextInlineAutoplayRef.current = false;
      setIsPlaying(false);
      return;
    }
    tryUnmutedPlay(vid, isMuted);

    return () => {
      const isJsdom =
        typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
      if (!isJsdom && vid && !vid.paused) {
        vid.pause();
      }
    };
  }, [showInlineVideo, scanKey]);

  // Fallback timer to advance storyboard subtitles if video isn't playing a file
  useEffect(() => {
    if (!hasAnimationUrl && captionsEnabled && isPlaying) {
      const timer = window.setInterval(() => {
        setVideoTimeSec((prev) => (prev + 1 >= videoDurationSec ? 0 : prev + 1));
      }, 1000);
      return () => window.clearInterval(timer);
    }
    return undefined;
  }, [hasAnimationUrl, captionsEnabled, isPlaying, videoDurationSec]);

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

  const syncVideoProgress = (el: HTMLVideoElement) => {
    setVideoTimeSec(el.currentTime || 0);
    if (Number.isFinite(el.duration) && el.duration > 4) {
      setVideoDurationSec(el.duration);
    }
    try {
      const tracks = el.textTracks;
      for (let i = 0; i < tracks.length; i += 1) {
        if (tracks[i].mode === 'showing') {
          tracks[i].mode = 'hidden';
        }
      }
    } catch {
      // Ignore read-only textTracks errors in simulated browsers
    }
  };

  useEffect(() => {
    [videoRef.current, fullscreenVideoRef.current].forEach((el) => {
      if (!el) return;
      try {
        const tracks = el.textTracks;
        for (let i = 0; i < tracks.length; i += 1) {
          if (tracks[i].mode === 'showing') {
            tracks[i].mode = 'hidden';
          }
        }
      } catch {
        // Ignore read-only textTracks errors in simulated browsers
      }
    });
  }, [activeSubLang, captionsEnabled, showInlineVideo, fullscreenOpen]);

  const handleOpenFullscreen = () => {
    if (videoRef.current) {
      setVideoTimeSec(videoRef.current.currentTime || 0);
      if (!videoRef.current.paused) {
        videoRef.current.pause();
      }
    }
    suppressNextInlineAutoplayRef.current = false;
    setLandscapeAuto(true);
    setFullscreenOpen(true);
  };

  const handleCloseFullscreen = () => {
    if (fullscreenVideoRef.current) {
      setVideoTimeSec(fullscreenVideoRef.current.currentTime || 0);
      if (!fullscreenVideoRef.current.paused) {
        fullscreenVideoRef.current.pause();
      }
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

  const handleToggleCaptions = () => {
    updatePreferences({ captionsEnabled: !captionsEnabled });
  };

  const handleChangeSubtitleLanguage = (nextSubLang: LanguageCode) => {
    updatePreferences({
      subtitleLanguage: nextSubLang,
      captionsEnabled: true,
    });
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
      language,
      () => setNarratingFullscreen(false),
    );
    setNarratingFullscreen(spoken);
  };

  const activeSlide = pillarSlides[activePillarIdx] ?? pillarSlides[0];

  const renderSubtitleOverlay = () => {
    if (!captionsEnabled || !activeSubtitleCue || mediaError) return null;
    return (
      <div
        className="video-subtitle-overlay"
        role="region"
        aria-live="polite"
        aria-label={t(language, 'vidSubtitleLangLabel')}
      >
        <div className="video-subtitle-box">
          <span className="video-subtitle-lang-tag">{activeSubOption.shortCode}</span>
          <span className="video-subtitle-text">{activeSubtitleCue.text}</span>
        </div>
      </div>
    );
  };

  return (
    <section
      id="animasi-destinasi"
      ref={containerRef}
      className="card video-cinema-card"
      aria-label={tr(language, {
        id: `Animasi Pembuka Destinasi ${localizedDest.name}`,
        en: `Destination Intro Animation ${localizedDest.name}`,
        ja: `${localizedDest.name} 解説アニメーション`,
        zh: `${localizedDest.name} 介绍动画`,
        ko: `${localizedDest.name} 안내 애니메이션`,
        fr: `Animation d’Introduction ${localizedDest.name}`,
      })}
    >
      <div className="video-cinema-header">
        <div className="row-between" style={{ alignItems: 'flex-start', gap: '0.45rem' }}>
          <div style={{ minWidth: 0 }}>
            <span className="badge badge-gold edu-video-pill">{t(language, 'vidPill')}</span>
            <h2
              style={{
                margin: '0.35rem 0 0',
                fontSize: 'clamp(1.04rem, 2.5vw, 1.25rem)',
                color: '#FFFFFF',
              }}
            >
              {localizedDest.storytelling?.title ||
                t(language, 'vidDefaultTitle', { name: localizedDest.name })}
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
              ? t(language, 'vidStatusFallback')
              : hasAnimationUrl
                ? t(language, 'vidStatusReady')
                : t(language, 'vidStatusEmpty')}
          </span>
        </div>
      </div>

      <div className="card-body stack-md">
        {/* Main Animation Viewport */}
        <div
          className="video-stage-wrap"
          style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}
        >
          {mediaError ? (
            <div>
              {hasPosterUrl ? (
                <img
                  src={destination.thumbnail_url}
                  alt={localizedDest.name}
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
                  <strong>{localizedDest.name}</strong>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {t(language, 'vidFallbackTitle')}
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
                  <strong>{t(language, 'vidFallbackTitle')}</strong>
                  <p style={{ margin: '0.2rem 0 0.65rem' }}>{t(language, 'vidFallbackDesc')}</p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleRetry}
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                    {t(language, 'vidRetryBtn')}
                  </button>
                </div>
              </div>
            </div>
          ) : hasAnimationUrl ? (
            showInlineVideo ? (
              <div style={{ position: 'relative' }}>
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
                  onTimeUpdate={(e) => syncVideoProgress(e.currentTarget)}
                  onLoadedMetadata={(e) => syncVideoProgress(e.currentTarget)}
                  onDurationChange={(e) => syncVideoProgress(e.currentTarget)}
                  onSeeked={(e) => syncVideoProgress(e.currentTarget)}
                  onError={() => setMediaError(true)}
                  style={{
                    width: '100%',
                    aspectRatio: '16 / 9',
                    background: '#202020',
                    display: 'block',
                  }}
                >
                  {vttBlobUrl && (
                    <track
                      kind="subtitles"
                      src={vttBlobUrl}
                      srcLang={activeSubLang}
                      label={activeSubOption.nativeName}
                    />
                  )}
                </video>
                {renderSubtitleOverlay()}
              </div>
            ) : hasPosterUrl ? (
              <img
                src={destination.thumbnail_url}
                alt={localizedDest.name}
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
            <div className="media-empty-slot media-empty-slot-lg" style={{ position: 'relative' }}>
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
                  {t(language, 'vidEmptySlotTitle', { name: localizedDest.name })}
                </div>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {t(language, 'vidEmptySlotHint')}
                </p>
              </div>
              {renderSubtitleOverlay()}
            </div>
          )}
        </div>

        {/* Animation Controls + CC Subtitle Bar */}
        <div className="video-controls-bar">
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
                  {t(language, 'vidPauseBtn')}
                </>
              ) : (
                <>
                  <Play size={15} aria-hidden="true" />
                  {t(language, 'vidPlayBtn')}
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
                  {t(language, 'vidSoundOnBtn')}
                </>
              ) : (
                <>
                  <Volume2 size={15} aria-hidden="true" />
                  {t(language, 'vidSoundOffBtn')}
                </>
              )}
            </button>

            <button
              type="button"
              className={`btn btn-sm ${captionsEnabled ? 'btn-primary' : 'btn-secondary'}`}
              aria-pressed={captionsEnabled}
              onClick={handleToggleCaptions}
            >
              <Subtitles size={15} aria-hidden="true" />
              {captionsEnabled ? t(language, 'vidSubtitleOn') : t(language, 'vidSubtitleOff')}
            </button>

            <label className="video-sub-select-wrap" aria-label={t(language, 'vidSubtitleLangLabel')}>
              <select
                className="video-sub-select"
                aria-label={t(language, 'vidSubtitleLangLabel')}
                value={activeSubLang}
                onChange={(e) => handleChangeSubtitleLanguage(e.target.value as LanguageCode)}
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    CC: {opt.shortCode} — {opt.nativeName}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleOpenFullscreen}
              aria-label={t(language, 'vidFullscreenBtn')}
            >
              <Maximize2 size={15} aria-hidden="true" />
              {t(language, 'vidFullscreenBtn')}
            </button>
          </div>

          <div className="chip-row" style={{ alignItems: 'center' }}>
            {hasAnimationUrl && !mediaError && (
              <span className="video-audio-sub-note">
                {t(language, 'vidOriginalAudioNote')}{' '}
                <strong>{captionsEnabled ? activeSubOption.nativeName : t(language, 'vidSubtitleOff')}</strong>
              </span>
            )}
            {!mediaError && (
              <button
                type="button"
                className="filter-chip"
                onClick={() => {
                  setIsPlaying(false);
                  setMediaError(true);
                }}
              >
                {t(language, 'vidSimFailBtn')}
              </button>
            )}
          </div>
        </div>

        {/* 3 Pilar Animasi Edukasi */}
        <div
          className="grid grid-3 video-edu-grid"
          aria-label={t(language, 'vidPill')}
        >
          <div className="edu-digest-box">
            <span className="badge badge-brand badge-singleline">{t(language, 'vidPillar1')}</span>
            <p className="edu-digest-text">{eduBrief.historyPoint}</p>
          </div>
          <div className="edu-digest-box">
            <span className="badge badge-gold badge-singleline">{t(language, 'vidPillar2')}</span>
            <p className="edu-digest-text">{eduBrief.demographyPoint}</p>
          </div>
          <div className="edu-digest-box">
            <span className="badge badge-info badge-singleline">{t(language, 'vidPillar3')}</span>
            <p className="edu-digest-text">{eduBrief.infoPoint}</p>
          </div>
        </div>
      </div>

      {/* Interactive Fullscreen Animation Overlay */}
      {fullscreenOpen &&
        (hasAnimationUrl && !mediaError ? (
          <div
            className={`anim-fullscreen-backdrop is-video-mode ${
              landscapeAuto ? 'is-landscape-auto' : ''
            }`}
            role="dialog"
            aria-modal="true"
            aria-label={tr(language, {
              id: `Tampilan Penuh Animasi ${localizedDest.name}`,
              en: `Fullscreen Animation ${localizedDest.name}`,
              ja: `${localizedDest.name} 全画面アニメーション`,
              zh: `${localizedDest.name} 全屏动画`,
              ko: `${localizedDest.name} 전체 화면 애니메이션`,
              fr: `Animation Plein Écran ${localizedDest.name}`,
            })}
          >
            <div className="anim-landscape-frame">
              <div className="anim-fullscreen-hud-top">
                <div className="anim-fullscreen-hud-pill">
                  <Sparkles size={13} color="#FFC928" aria-hidden="true" />
                  <span>
                    {localizedDest.name} • {localizedDest.province}
                  </span>
                </div>

                <div className="anim-fullscreen-hud-actions">
                  <button
                    type="button"
                    className={`btn btn-sm anim-hud-btn ${captionsEnabled ? 'is-cc-active' : ''}`}
                    aria-pressed={captionsEnabled}
                    onClick={handleToggleCaptions}
                  >
                    <Subtitles size={14} aria-hidden="true" />
                    CC {captionsEnabled ? activeSubOption.shortCode : 'OFF'}
                  </button>

                  <select
                    className="anim-hud-sub-select"
                    aria-label={t(language, 'vidSubtitleLangLabel')}
                    value={activeSubLang}
                    onChange={(e) => handleChangeSubtitleLanguage(e.target.value as LanguageCode)}
                  >
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.shortCode} • {opt.nativeName}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="btn btn-sm anim-hud-btn anim-hud-rotate-btn"
                    aria-pressed={landscapeAuto}
                    onClick={() => setLandscapeAuto((v) => !v)}
                  >
                    <RotateCw size={14} aria-hidden="true" />
                    {landscapeAuto ? t(language, 'vidFsRotateVertical') : t(language, 'vidFsRotateLandscape')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm anim-hud-btn"
                    onClick={handleToggleSound}
                  >
                    {isMuted ? (
                      <>
                        <VolumeX size={15} aria-hidden="true" />
                        {t(language, 'vidSoundOnBtn')}
                      </>
                    ) : (
                      <>
                        <Volume2 size={15} aria-hidden="true" />
                        {t(language, 'vidSoundOffBtn')}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-gold btn-sm anim-hud-close-btn"
                    onClick={handleCloseFullscreen}
                  >
                    <X size={15} aria-hidden="true" />
                    {t(language, 'vidFsCloseDetail')}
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
                  onTimeUpdate={(e) => syncVideoProgress(e.currentTarget)}
                  onLoadedMetadata={(e) => syncVideoProgress(e.currentTarget)}
                  onDurationChange={(e) => syncVideoProgress(e.currentTarget)}
                  onSeeked={(e) => syncVideoProgress(e.currentTarget)}
                  onError={() => setMediaError(true)}
                  className="anim-fullscreen-video-edge"
                >
                  {vttBlobUrl && (
                    <track
                      kind="subtitles"
                      src={vttBlobUrl}
                      srcLang={activeSubLang}
                      label={activeSubOption.nativeName}
                    />
                  )}
                </video>
                {renderSubtitleOverlay()}
              </div>
            </div>
          </div>
        ) : (
          <div
            className="anim-fullscreen-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={tr(language, {
              id: `Tampilan Penuh Animasi ${localizedDest.name}`,
              en: `Fullscreen Animation ${localizedDest.name}`,
              ja: `${localizedDest.name} 全画面アニメーション`,
              zh: `${localizedDest.name} 全屏动画`,
              ko: `${localizedDest.name} 전체 화면 애니메이션`,
              fr: `Animation Plein Écran ${localizedDest.name}`,
            })}
          >
            <div className="anim-fullscreen-topbar">
              <div style={{ minWidth: 0 }}>
                <span className="badge badge-gold badge-singleline">
                  <Sparkles size={12} aria-hidden="true" />
                  {t(language, 'vidFsStoryboardBadge')} • {localizedDest.region}
                </span>
                <div className="anim-fullscreen-title">
                  {localizedDest.name} — {localizedDest.province}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-hero-glass btn-sm anim-fullscreen-close-btn"
                aria-label={t(language, 'vidFsClose')}
                onClick={handleCloseFullscreen}
              >
                <X size={16} aria-hidden="true" />
                {t(language, 'vidFsClose')}
              </button>
            </div>

            <div className="anim-fullscreen-stage">
              <div className="anim-fullscreen-storyboard">
                <div className="anim-storyboard-glow" aria-hidden="true" />
                <div className="anim-storyboard-badges">
                  <span className="badge badge-gold badge-singleline">
                    <Film size={12} aria-hidden="true" />
                    {t(language, 'vidPill')}
                  </span>
                  <span className="badge badge-neutral badge-singleline">
                    {mediaError ? t(language, 'vidFsOfflineMode') : t(language, 'vidFsEmptyMode')}
                  </span>
                </div>

                <div className="anim-storyboard-card">
                  <span className="badge badge-brand badge-singleline">{activeSlide.label}</span>
                  <h3>{activeSlide.title}</h3>
                  <p>{activeSlide.text}</p>
                </div>

                <div className="anim-storyboard-controls">
                  <div className="chip-row" role="tablist" aria-label={t(language, 'vidFsStoryboardBadge')}>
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
                        {t(language, 'vidFsAudioStop')}
                      </>
                    ) : (
                      <>
                        <Volume2 size={15} aria-hidden="true" />
                        {t(language, 'vidFsAudioSpeak')}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="anim-fullscreen-footer">
              <span className="anim-fullscreen-hint">
                {t(language, 'vidFsFooterHint', { name: localizedDest.name })}
              </span>
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={handleCloseFullscreen}
              >
                {t(language, 'vidFsCloseDetail')}
              </button>
            </div>
          </div>
        ))}
    </section>
  );
};
