import React, { useEffect, useState } from 'react';
import { PixelFaunaIcon } from './PixelFauna';
import { useOptionalApp } from '../context/AppContext';
import { t } from '../services/i18n';

interface SplashScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onComplete,
  durationMs = 1750,
}) => {
  const app = useOptionalApp();
  const lang = app?.state.user.preferences.language ?? 'id';
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const closeTimer = window.setTimeout(() => {
      setClosing(true);
    }, durationMs);

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, durationMs + 240);

    return () => {
      window.clearTimeout(closeTimer);
      window.clearTimeout(completeTimer);
    };
  }, [durationMs, onComplete]);

  return (
    <div
      className={`splash-loading-overlay ${closing ? 'is-closing' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={t(lang, 'splashAria')}
    >
      <div className="splash-logo-stage">
        <span className="splash-corner splash-corner-tl" aria-hidden="true" />
        <span className="splash-corner splash-corner-tr" aria-hidden="true" />
        <span className="splash-corner splash-corner-bl" aria-hidden="true" />
        <span className="splash-corner splash-corner-br" aria-hidden="true" />

        <div className="splash-crest-wrap" aria-hidden="true">
          <svg
            className="splash-crest-ring"
            viewBox="0 0 180 180"
            width="180"
            height="180"
            fill="none"
          >
            <circle
              cx="90"
              cy="90"
              r="84"
              stroke="#16120F"
              strokeWidth="2.5"
              strokeDasharray="10 6"
            />
            <circle
              cx="90"
              cy="90"
              r="75"
              stroke="#FFC93C"
              strokeWidth="3"
              strokeDasharray="36 12"
            />
            <rect
              x="86"
              y="1"
              width="8"
              height="8"
              rx="1"
              fill="#F6633F"
              stroke="#16120F"
              strokeWidth="1.8"
            />
            <rect
              x="86"
              y="171"
              width="8"
              height="8"
              rx="1"
              fill="#FFC93C"
              stroke="#16120F"
              strokeWidth="1.8"
            />
            <rect
              x="1"
              y="86"
              width="8"
              height="8"
              rx="1"
              fill="#FFC93C"
              stroke="#16120F"
              strokeWidth="1.8"
            />
            <rect
              x="171"
              y="86"
              width="8"
              height="8"
              rx="1"
              fill="#F6633F"
              stroke="#16120F"
              strokeWidth="1.8"
            />
          </svg>

          <div className="splash-crest-medallion">
            <img
              src="/logo.png"
              alt="Logo NUSANIMATOUR"
              width={118}
              height={118}
              className="splash-logo-img"
            />
            <span className="splash-logo-sheen" />
          </div>

          <span className="splash-fauna-badge is-left">
            <PixelFaunaIcon species="cenderawasih" size={24} />
          </span>
          <span className="splash-fauna-badge is-right">
            <PixelFaunaIcon species="komodo" size={24} />
          </span>
        </div>

        <div className="splash-wordmark-block">
          <div className="splash-kicker-row" aria-hidden="true">
            <span className="splash-kicker-line" />
            <span className="splash-kicker-text">ESTD • 2025</span>
            <span className="splash-kicker-line" />
          </div>

          <h1 className="splash-logo-title">NUSANIMATOUR</h1>

          <div className="splash-ribbon-rule" aria-hidden="true">
            <span className="splash-ribbon-gold" />
            <span className="splash-ribbon-coral" />
          </div>

          <p className="splash-logo-tagline">{t(lang, 'splashTagline')}</p>
        </div>
      </div>

      <div className="splash-logo-footer" aria-hidden="true">
        {t(lang, 'splashFooter')}
      </div>
    </div>
  );
};
