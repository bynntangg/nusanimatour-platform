import React from 'react';
import type { RegionInfo } from '../types/models';
import { MiniIslandSilhouette } from './IslandRegionCard';
import { PixelFaunaStrip, type FaunaSpecies } from './PixelFauna';
import { useApp } from '../context/AppContext';
import { localizeRegion } from '../services/contentI18n';
import { t, tr } from '../services/i18n';

export type PageBannerVariant =
  | 'explore'
  | 'destinasi'
  | 'quest'
  | 'events'
  | 'profile'
  | 'qr'
  | 'settings'
  | 'help';

const VARIANT_FAUNA: Record<PageBannerVariant, FaunaSpecies[]> = {
  explore: ['komodo', 'penyu'],
  destinasi: ['orangutan', 'jalak'],
  quest: ['cenderawasih', 'harimau'],
  events: ['jalak', 'cenderawasih'],
  profile: ['harimau', 'orangutan'],
  qr: ['penyu', 'cenderawasih'],
  settings: ['orangutan', 'komodo'],
  help: ['komodo', 'jalak'],
};

/**
 * Illustrated SVG spotlight scene for top hero banners (Retro flat solids)
 */
export const PageSceneArt: React.FC<{ variant: PageBannerVariant }> = ({ variant }) => {
  if (variant === 'explore') {
    return (
      <svg viewBox="0 0 320 150" className="page-hero-art-svg" aria-hidden="true">
        <rect width="320" height="150" fill="transparent" />
        {/* Orbital Rings & Retro Blue Screen Globe */}
        <circle cx="165" cy="76" r="52" fill="#2B45C8" stroke="#16120F" strokeWidth="3" />
        <ellipse
          cx="165"
          cy="76"
          rx="78"
          ry="24"
          transform="rotate(-14 165 76)"
          fill="none"
          stroke="#16120F"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        {/* Indonesia Silhouettes inside globe */}
        <path d="M120 62 L139 76 L133 82 L116 70 Z" fill="#FFC93C" stroke="#16120F" strokeWidth="1.2" />
        <path d="M142 84 L170 88 L168 95 L140 90 Z" fill="#17A67C" stroke="#16120F" strokeWidth="1.2" />
        <path d="M150 56 L174 52 L176 74 L154 74 Z" fill="#FFC93C" stroke="#16120F" strokeWidth="1.2" />
        <path d="M184 62 L198 60 L194 82 L182 78 Z" fill="#17A67C" stroke="#16120F" strokeWidth="1.2" />
        <path d="M201 66 L216 72 L214 90 L199 84 Z" fill="#F6633F" stroke="#16120F" strokeWidth="1.2" />
        {/* Floating Pins & Compass */}
        <g transform="translate(88, 36)">
          <circle r="11" fill="#F6633F" stroke="#16120F" strokeWidth="2.5" />
          <polygon points="0,-6 3,0 0,6 -3,0" fill="#FFFBF2" />
        </g>
        <circle cx="222" cy="40" r="6" fill="#FFC93C" stroke="#16120F" strokeWidth="2" />
        <circle cx="122" cy="96" r="5" fill="#17A67C" stroke="#16120F" strokeWidth="2" />
        <circle cx="204" cy="96" r="5.5" fill="#F6633F" stroke="#16120F" strokeWidth="2" />
      </svg>
    );
  }

  if (variant === 'destinasi') {
    return (
      <svg viewBox="0 0 320 150" className="page-hero-art-svg" aria-hidden="true">
        <circle cx="88" cy="116" r="32" fill="#FFC928" opacity="0.22" />
        <circle cx="248" cy="112" r="36" fill="#FFD95A" opacity="0.18" />
        <g transform="rotate(-9 135 76)">
          <rect
            x="70"
            y="26"
            width="112"
            height="88"
            rx="10"
            fill="#F7F7F5"
            stroke="#FFC928"
            strokeWidth="2"
          />
          <rect x="82" y="38" width="88" height="44" rx="6" fill="#202020" />
          <circle cx="152" cy="52" r="8" fill="#FFC928" />
          <path d="M82 82 Q108 58 136 74 T170 68 L170 82 Z" fill="#3A3A3A" />
        </g>
        <g transform="rotate(7 195 76)">
          <rect
            x="132"
            y="28"
            width="116"
            height="90"
            rx="10"
            fill="#ffffff"
            stroke="#202020"
            strokeWidth="2"
          />
          <rect x="144" y="40" width="92" height="46" rx="6" fill="#2A2A2A" />
          <path d="M144 86 Q166 56 188 78 Q210 52 236 86 Z" fill="#FFC928" opacity="0.88" />
          <circle cx="218" cy="52" r="7" fill="#FFD95A" />
          <rect x="146" y="96" width="54" height="7" rx="3.5" fill="#202020" opacity="0.85" />
        </g>
        <g transform="translate(248, 36)">
          <circle r="18" fill="#FFC928" stroke="#FFFFFF" strokeWidth="2" />
          <polygon points="0,-10 3.5,0 0,10 -3.5,0" fill="#202020" />
          <polygon points="-10,0 0,-3.5 10,0 0,3.5" fill="#FFFFFF" />
        </g>
      </svg>
    );
  }

  if (variant === 'quest') {
    return (
      <svg viewBox="0 0 320 150" className="page-hero-art-svg" aria-hidden="true">
        <path
          d="M38 104 Q102 42 162 84 T284 48"
          fill="none"
          stroke="#FFD95A"
          strokeWidth="3"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        <circle cx="42" cy="102" r="7" fill="#FFC928" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="282" cy="48" r="8" fill="#FFD95A" stroke="#202020" strokeWidth="2" />
        <g transform="translate(120, 18)">
          <path
            d="M44 0 L86 16 V54 C86 80 44 106 44 106 C44 106 2 80 2 54 V16 Z"
            fill="#1D1D1D"
            stroke="#FFC928"
            strokeWidth="4"
          />
          <path
            d="M44 10 L76 23 V52 C76 72 44 94 44 94 C44 94 12 72 12 52 V23 Z"
            fill="#2B2B2B"
          />
          <polygon
            points="44,24 51,41 69,43 56,55 59,73 44,64 29,73 32,55 19,43 37,41"
            fill="#FFC928"
          />
        </g>
        <polygon
          points="72,30 75,38 83,39 77,44 79,52 72,48 65,52 67,44 61,39 69,38"
          fill="#FFD95A"
        />
        <circle cx="250" cy="98" r="5" fill="#FFC928" />
      </svg>
    );
  }

  if (variant === 'events') {
    return (
      <svg viewBox="0 0 320 150" className="page-hero-art-svg" aria-hidden="true">
        <circle cx="160" cy="56" r="40" fill="#FFC928" opacity="0.2" />
        <circle cx="160" cy="56" r="24" fill="#FFD95A" opacity="0.78" />
        <path
          d="M28 18 Q160 44 292 18"
          fill="none"
          stroke="#FFD95A"
          strokeWidth="1.6"
          opacity="0.75"
        />
        {[64, 114, 206, 256].map((lx, i) => (
          <g key={lx}>
            <line
              x1={lx}
              y1={i === 1 || i === 2 ? 28 : 23}
              x2={lx}
              y2={i % 2 === 0 ? 50 : 42}
              stroke="#FFD95A"
              strokeWidth="1.5"
            />
            <circle
              cx={lx}
              cy={i % 2 === 0 ? 56 : 48}
              r={i % 2 === 0 ? 9 : 7}
              fill={i % 2 === 0 ? '#FFC928' : '#FFD95A'}
            />
          </g>
        ))}
        <path
          d="M0 116 Q80 94 160 114 T320 104 L320 150 L0 150 Z"
          fill="#1A1A1A"
        />
        <g fill="#2E2E2E" transform="translate(120, 48)">
          <path d="M0 78 L18 14 L28 14 L28 78 Z" />
          <path d="M52 78 L52 14 L62 14 L80 78 Z" />
          <rect x="-10" y="76" width="100" height="10" rx="3" fill="#FFC928" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 150" className="page-hero-art-svg" aria-hidden="true">
      <circle
        cx="160"
        cy="75"
        r="54"
        fill="none"
        stroke="#FFD95A"
        strokeOpacity="0.35"
        strokeWidth="2"
        strokeDasharray="5 5"
      />
      <rect
        x="104"
        y="22"
        width="112"
        height="106"
        rx="14"
        fill="#1E1E1E"
        stroke="#FFC928"
        strokeWidth="3"
      />
      <circle cx="160" cy="60" r="20" fill="#2A2A2A" stroke="#FFC928" strokeWidth="2.5" />
      <polygon points="160,44 165,57 177,60 165,63 160,76 155,63 143,60 155,57" fill="#FFD95A" />
      <rect x="128" y="92" width="64" height="8" rx="4" fill="#F7F7F5" opacity="0.9" />
      <rect x="138" y="106" width="44" height="6" rx="3" fill="#FFC928" opacity="0.85" />
      <circle cx="64" cy="48" r="14" fill="rgba(255,255,255,0.1)" stroke="#FFD95A" strokeWidth="1.2" />
      <circle cx="256" cy="100" r="16" fill="rgba(255,255,255,0.1)" stroke="#FFC928" strokeWidth="1.2" />
    </svg>
  );
};

/**
 * Reusable Hero Header Banner container matching NUSANIMATOUR's emerald + gold theme
 */
export const PageHeroBanner: React.FC<{
  variant: PageBannerVariant;
  badgeText: string;
  title: string;
  description: string;
  showArt?: boolean;
  children?: React.ReactNode;
}> = ({ variant, badgeText, title, description, showArt = true, children }) => (
  <section className={`page-hero-banner page-hero-${variant}`} aria-label={title}>
    <div className={`page-hero-inner ${showArt ? '' : 'no-art'}`}>
      <div className="page-hero-copy">
        <div className="row-between" style={{ alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className="hero-kicker">
            <span className="retro-eyebrow-dot" aria-hidden="true" />
            {badgeText}
          </span>
          <PixelFaunaStrip species={VARIANT_FAUNA[variant]} />
        </div>
        <h1 className="page-hero-title">{title}</h1>
        <p className="page-hero-desc">{description}</p>
        {children && <div className="page-hero-actions">{children}</div>}
      </div>
      {showArt && (
        <div className="page-hero-art-box">
          <PageSceneArt variant={variant} />
        </div>
      )}
    </div>
  </section>
);

/**
 * Thematic header illustration inside each Quest card (Flat Retro Pixel Style)
 */
export const QuestChallengeArtwork: React.FC<{
  questId: string;
  completed: boolean;
}> = ({ questId, completed }) => {
  const theme = questId.includes('sumatera')
    ? { bg: '#16120F', band: '#17A67C', accent: '#FFC93C', badge: 'SUMATERA' }
    : questId.includes('budaya')
      ? { bg: '#2A2420', band: '#F6633F', accent: '#FFC93C', badge: 'BUDAYA' }
      : questId.includes('alam')
        ? { bg: '#0C5E44', band: '#17A67C', accent: '#FFC93C', badge: 'ALAM' }
        : questId.includes('digital')
          ? { bg: '#2B45C8', band: '#16120F', accent: '#FFC93C', badge: 'DIGITAL QR' }
          : questId.includes('kuis')
            ? { bg: '#16120F', band: '#F6633F', accent: '#FFC93C', badge: 'JUARA KUIS' }
            : { bg: '#16120F', band: '#2B45C8', accent: '#FFC93C', badge: 'NUSANTARA' };

  return (
    <div className={`quest-card-banner ${completed ? 'completed' : ''}`}>
      <svg
        viewBox="0 0 400 96"
        preserveAspectRatio="xMidYMid slice"
        className="landing-art-svg"
        aria-hidden="true"
      >
        <rect width="400" height="96" fill={theme.bg} />
        <rect y="78" width="400" height="18" fill={theme.band} />

        {/* Dotted Expedition Route */}
        <path
          d="M24 66 Q120 26 210 54 T364 36"
          fill="none"
          stroke={theme.accent}
          strokeWidth="2.6"
          strokeDasharray="6 5"
        />
        <circle cx="24" cy="66" r="5" fill="#FFFBF2" stroke="#16120F" strokeWidth="1.5" />
        <circle cx="210" cy="54" r="5" fill={theme.accent} stroke="#16120F" strokeWidth="1.5" />
        <circle cx="364" cy="36" r="6" fill="#F6633F" stroke="#FFFBF2" strokeWidth="2" />

        {/* Scene Silhouette per Quest Theme */}
        {questId.includes('budaya') ? (
          <g transform="translate(274, 20)" opacity="0.9">
            <rect x="6" y="48" width="84" height="14" rx="3" fill="#451A03" />
            <rect x="18" y="34" width="60" height="15" rx="3" fill="#78350F" />
            <rect x="30" y="21" width="36" height="14" rx="2" fill="#92400E" />
            <path d="M38 21 L48 3 L58 21 Z" fill="#FBBF24" />
            <circle cx="48" cy="2" r="3" fill="#FEF08A" />
          </g>
        ) : questId.includes('digital') ? (
          <g transform="translate(292, 18)">
            <rect x="0" y="0" width="54" height="54" rx="11" fill="#FFFFFF" opacity="0.95" />
            <rect x="10" y="10" width="13" height="13" rx="2" fill="#0369A1" />
            <rect x="31" y="10" width="13" height="13" rx="2" fill="#0369A1" />
            <rect x="10" y="31" width="13" height="13" rx="2" fill="#0369A1" />
            <rect x="31" y="31" width="13" height="13" rx="2" fill="#FFC928" />
            <line x1="-6" y1="27" x2="60" y2="27" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ) : questId.includes('kuis') ? (
          <g transform="translate(286, 16)">
            <path d="M18 14 H52 V28 C52 38 44 46 35 46 C26 46 18 38 18 28 Z" fill="#FFC928" />
            <path d="M18 18 H10 C8 18 7 29 14 31" fill="none" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
            <path d="M52 18 H60 C62 18 63 29 56 31" fill="none" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
            <rect x="31" y="45" width="8" height="9" fill="#D97706" />
            <rect x="22" y="54" width="26" height="6" rx="3" fill="#FFFFFF" />
            <polygon points="35,20 37.5,25.5 43.5,26.2 39,30.2 40.2,36 35,33 29.8,36 31,30.2 26.5,26.2 32.5,25.5" fill="#202020" />
          </g>
        ) : questId.includes('sumatera') ? (
          <g transform="translate(268, 22)">
            <path d="M12 46 Q48 16 88 46 Z" fill="#064E3B" opacity="0.8" />
            <path d="M22 30 Q48 44 74 30 L68 18 Q48 34 28 18 Z" fill="#FFC928" />
            <rect x="35" y="34" width="26" height="22" rx="3" fill="#1E293B" />
            <rect x="44" y="41" width="8" height="15" rx="1.5" fill="#FDE68A" />
          </g>
        ) : questId.includes('alam') ? (
          <g transform="translate(258, 18)">
            <circle cx="96" cy="18" r="10" fill="#FDE68A" opacity="0.9" />
            <path d="M0 58 L36 16 L60 40 L84 12 L118 58 Z" fill="#065F46" opacity="0.88" />
            <path d="M0 64 Q30 56 60 64 T124 62" fill="none" stroke="#6EE7B7" strokeWidth="3" strokeLinecap="round" />
          </g>
        ) : (
          <g transform="translate(262, 22)">
            <path d="M10 38 L34 46 L28 54 L6 44 Z" fill="#FFC928" opacity="0.9" />
            <path d="M40 50 L72 54 L70 60 L38 56 Z" fill="#FDE68A" opacity="0.9" />
            <path d="M52 24 L76 20 L78 40 L56 40 Z" fill="#FFC928" opacity="0.85" />
            <path d="M88 26 L104 28 L100 48 L86 44 Z" fill="#FDE68A" opacity="0.9" />
          </g>
        )}

        {/* Twinkling Stars */}
        <circle cx="152" cy="24" r="2.2" fill="#FFFFFF" opacity="0.7" />
        <circle cx="242" cy="20" r="2.6" fill={theme.accent} opacity="0.85" />

        <g transform="translate(16, 14)">
          <rect width="118" height="22" rx="11" fill="rgba(255,255,255,0.12)" stroke={theme.accent} strokeOpacity="0.45" />
          <text
            x="12"
            y="14.5"
            fill="#FEF3C7"
            fontSize="10"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
            letterSpacing="0.06em"
          >
            MISI {theme.badge}
          </text>
        </g>
      </svg>
    </div>
  );
};

/**
 * Illuminated 6-Region Stamp Passport Strip on Profile Page
 */
export const ExplorerPassportStampBar: React.FC<{
  regions: RegionInfo[];
  exploredRegionIds: string[];
}> = ({ regions, exploredRegionIds }) => {
  const { state } = useApp();
  const lang = state.user.preferences.language;

  return (
    <section className="card passport-card" aria-labelledby="passport-stamp-heading">
      <div className="card-body stack-sm">
        <div className="row-between" style={{ alignItems: 'flex-start', gap: '0.5rem' }}>
          <div style={{ minWidth: 0 }}>
            <h2 id="passport-stamp-heading" className="section-title passport-heading">
              {t(lang, 'profilePassportTitle')}
            </h2>
            <p className="passport-subtitle">{t(lang, 'profilePassportSub')}</p>
          </div>
          <span className="retro-mono-kicker" style={{ color: 'var(--ink)' }}>
            {exploredRegionIds.length}/{regions.length}{' '}
            {t(lang, 'homeStatRegions')}
          </span>
        </div>

        <div className="passport-stamps-grid">
          {regions.map((region) => {
            const stamped = exploredRegionIds.includes(region.id);
            const locReg = localizeRegion(region, lang);
            return (
              <div
                key={region.id}
                className={`passport-stamp-tile ${stamped ? 'stamped' : ''}`}
                style={{ '--stamp-accent': region.accentColor } as React.CSSProperties}
              >
                <MiniIslandSilhouette
                  regionId={region.id}
                  active={stamped}
                  accentColor={region.accentColor}
                  size={56}
                />
                <div className="passport-tile-name">{locReg.name}</div>
                <span
                  className="retro-mono-kicker"
                  style={{
                    color: stamped ? 'var(--status-success)' : 'var(--text-muted)',
                    fontSize: '0.62rem',
                  }}
                >
                  {stamped
                    ? `✓ ${t(lang, 'questModalRecorded')}`
                    : tr(lang, {
                        id: 'Terkunci',
                        en: 'Locked',
                        ja: '未解放',
                        zh: '未解锁',
                        ko: '잠김',
                        fr: 'Verrouillé',
                      })}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
