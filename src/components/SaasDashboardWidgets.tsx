import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Compass,
  Globe,
  QrCode,
  Trophy,
  User,
  X,
  Zap,
} from 'lucide-react';

interface CircularProgressRingProps {
  value: number;
  max: number;
  centerText: string | number;
  label: string;
  accentColor?: string;
}

/**
 * Circular SaaS KPI gauge with thin background track and animated yellow progress stroke.
 */
export const CircularProgressRing: React.FC<CircularProgressRingProps> = ({
  value,
  max,
  centerText,
  label,
  accentColor = '#FFC928',
}) => {
  const safeMax = Math.max(1, max);
  const ratio = Math.min(1, Math.max(0, value / safeMax));
  const r = 27;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - ratio);

  return (
    <div className="saas-gauge-item">
      <div className="circular-ring-wrap">
        <svg viewBox="0 0 68 68" className="circular-ring-svg" aria-hidden="true">
          <circle
            cx="34"
            cy="34"
            r={r}
            fill="none"
            stroke="#EEEEEE"
            strokeWidth="5"
          />
          <circle
            cx="34"
            cy="34"
            r={r}
            fill="none"
            stroke={accentColor}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.25s ease' }}
          />
        </svg>
        <span className="circular-ring-value">{centerText}</span>
      </div>
      <span className="circular-ring-label">{label}</span>
    </div>
  );
};

interface QuickActionSheetProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Center floating button bottom sheet giving one-tap access to existing NUSANIMATOUR features.
 */
export const QuickActionSheet: React.FC<QuickActionSheetProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-card stack-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-action-modal-title"
      >
        <div className="row-between">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <span
              className="quick-action-icon-box"
              style={{ borderRadius: '999px' }}
              aria-hidden="true"
            >
              <Zap size={18} />
            </span>
            <div>
              <h2 id="quick-action-modal-title" style={{ margin: 0, fontSize: '1.12rem' }}>
                Aksi Cepat NUSANIMATOUR
              </h2>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Buka langsung fitur peta 3D, QR wisata, destinasi, dan quest
              </p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Tutup aksi cepat"
            onClick={onClose}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="quick-action-grid">
          <Link to="/qr" className="quick-action-tile is-dark" onClick={onClose}>
            <span className="quick-action-icon-box" aria-hidden="true">
              <QrCode size={18} />
            </span>
            <span>Pindai QR Lokasi</span>
            <span style={{ fontSize: '0.74rem', opacity: 0.78, fontWeight: 500 }}>
              Animasi edukasi &amp; 30 QR
            </span>
          </Link>

          <Link to="/explore" className="quick-action-tile" onClick={onClose}>
            <span className="quick-action-icon-box" aria-hidden="true">
              <Globe size={18} />
            </span>
            <span>Explore Globe 3D</span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Peta interaktif 6 wilayah
            </span>
          </Link>

          <Link to="/destinasi" className="quick-action-tile" onClick={onClose}>
            <span className="quick-action-icon-box" aria-hidden="true">
              <Compass size={18} />
            </span>
            <span>30 Destinasi</span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Katalog lengkap Nusantara
            </span>
          </Link>

          <Link to="/quest" className="quick-action-tile" onClick={onClose}>
            <span className="quick-action-icon-box" aria-hidden="true">
              <Trophy size={18} />
            </span>
            <span>Misi &amp; Medali</span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Kuis XP &amp; papan peringkat
            </span>
          </Link>

          <Link to="/events" className="quick-action-tile" onClick={onClose}>
            <span className="quick-action-icon-box" aria-hidden="true">
              <Calendar size={18} />
            </span>
            <span>Event Budaya</span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Agenda budaya Nusantara
            </span>
          </Link>

          <Link to="/profile" className="quick-action-tile" onClick={onClose}>
            <span className="quick-action-icon-box" aria-hidden="true">
              <User size={18} />
            </span>
            <span>Profile Penjelajah</span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Paspor, badge &amp; karakter
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
};
