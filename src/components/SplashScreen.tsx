import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

const LOADING_MESSAGES = [
  'Memuat ikon & tema Nusantara...',
  'Menyiapkan 30 destinasi 6 wilayah...',
  'Menghubungkan Peta 3D & Kuis 10 Soal...',
  'Siap menjelajahi pesona Indonesia!',
];

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onComplete,
  durationMs = 1400,
}) => {
  const [progress, setProgress] = useState(12);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const start = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round(12 + (elapsed / durationMs) * 88));
      setProgress(pct);
      if (elapsed >= durationMs) {
        window.clearInterval(interval);
        setClosing(true);
        window.setTimeout(() => {
          onComplete();
        }, 260);
      }
    }, 60);

    return () => window.clearInterval(interval);
  }, [durationMs, onComplete]);

  const msgIdx = Math.min(
    LOADING_MESSAGES.length - 1,
    Math.floor((progress / 100) * (LOADING_MESSAGES.length - 0.01)),
  );

  return (
    <div
      className={`splash-loading-overlay ${closing ? 'is-closing' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Memuat aplikasi NUSANIMATOUR"
    >
      <div className="splash-bg-rings" aria-hidden="true" />

      <div className="splash-loading-center">
        <div className="splash-emblem-wrap" aria-hidden="true">
          <div className="splash-emblem-pulse" />
          <div className="splash-emblem-core">
            <img src="/logo.png" alt="Logo NUSANIMATOUR" width={92} height={92} className="splash-logo-img" />
          </div>
        </div>

        <div className="splash-loading-brand">
          <h1 className="splash-loading-title">NUSANIMATOUR</h1>
          <p className="splash-loading-tagline">Pindai Cerita, Jelajahi Pesona</p>
        </div>

        <div className="splash-loading-meter">
          <div className="splash-loading-track">
            <div
              className="splash-loading-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="splash-loading-meta">
            <span>{LOADING_MESSAGES[msgIdx]}</span>
            <strong>{progress}%</strong>
          </div>
        </div>
      </div>

      <div className="splash-loading-bottom">
        <span>30 Destinasi • 6 Wilayah Kepulauan Indonesia</span>
      </div>
    </div>
  );
};
