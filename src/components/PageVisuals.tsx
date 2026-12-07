import React, { useId } from 'react';
import type { RegionInfo } from '../types/models';
import { MiniIslandSilhouette } from './IslandRegionCard';

export type PageBannerVariant =
  | 'explore'
  | 'destinasi'
  | 'quest'
  | 'events'
  | 'profile';

/**
 * Illustrated SVG spotlight scene for top hero banners across Explore, Destinasi, Quest, Events, and Profile.
 */
export const PageSceneArt: React.FC<{ variant: PageBannerVariant }> = ({ variant }) => {
  const uid = useId().replace(/:/g, '');

  if (variant === 'explore') {
    return (
      <svg viewBox="0 0 320 150" className="page-hero-art-svg" aria-hidden="true">
        <defs>
          <radialGradient id={`exp-g-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0f3d30" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="150" fill="transparent" />
        <circle cx="165" cy="76" r="68" fill={`url(#exp-g-${uid})`} />
        {/* Orbital Rings & Globe */}
        <circle cx="165" cy="76" r="52" fill="#0d4b54" stroke="#C7A45B" strokeWidth="2.5" />
        <ellipse
          cx="165"
          cy="76"
          rx="78"
          ry="24"
          transform="rotate(-14 165 76)"
          fill="none"
          stroke="#fde68a"
          strokeOpacity="0.42"
          strokeWidth="1.4"
          strokeDasharray="5 5"
        />
        {/* Indonesia Silhouettes inside globe */}
        <path d="M120 62 L139 76 L133 82 L116 70 Z" fill="#3b8c66" />
        <path d="M142 84 L170 88 L168 95 L140 90 Z" fill="#46a377" />
        <path d="M150 56 L174 52 L176 74 L154 74 Z" fill="#3b8c66" />
        <path d="M184 62 L198 60 L194 82 L182 78 Z" fill="#46a377" />
        <path d="M201 66 L216 72 L214 90 L199 84 Z" fill="#3b8c66" />
        {/* Floating Pins & Compass */}
        <g transform="translate(88, 36)">
          <circle r="11" fill="#174C3C" stroke="#C7A45B" strokeWidth="2" />
          <polygon points="0,-6 3,0 0,6 -3,0" fill="#fde68a" />
        </g>
        <circle cx="222" cy="40" r="6" fill="#C7A45B" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="122" cy="96" r="5" fill="#fde68a" stroke="#174C3C" strokeWidth="1.5" />
        <circle cx="204" cy="96" r="5.5" fill="#C7A45B" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    );
  }

  if (variant === 'destinasi') {
    return (
      <svg viewBox="0 0 320 150" className="page-hero-art-svg" aria-hidden="true">
        {/* Tropical botanical accents */}
        <circle cx="88" cy="116" r="32" fill="#26735a" opacity="0.35" />
        <circle cx="248" cy="112" r="36" fill="#26735a" opacity="0.3" />
        {/* Travel Cards Fan representing 30 destinations */}
        <g transform="rotate(-9 135 76)">
          <rect
            x="70"
            y="26"
            width="112"
            height="88"
            rx="10"
            fill="#f7f3e9"
            stroke="#C7A45B"
            strokeWidth="2"
          />
          <rect x="82" y="38" width="88" height="44" rx="6" fill="#174C3C" />
          <circle cx="152" cy="52" r="8" fill="#fde68a" />
          <path d="M82 82 Q108 58 136 74 T170 68 L170 82 Z" fill="#0d3628" />
        </g>
        <g transform="rotate(7 195 76)">
          <rect
            x="132"
            y="28"
            width="116"
            height="90"
            rx="10"
            fill="#ffffff"
            stroke="#174C3C"
            strokeWidth="2"
          />
          <rect x="144" y="40" width="92" height="46" rx="6" fill="#0f5c63" />
          <path d="M144 86 Q166 56 188 78 Q210 52 236 86 Z" fill="#174C3C" />
          <circle cx="218" cy="52" r="7" fill="#fde68a" />
          <rect x="146" y="96" width="54" height="7" rx="3.5" fill="#174C3C" opacity="0.8" />
        </g>
        {/* Gold Explorer Compass Stamp */}
        <g transform="translate(248, 36)">
          <circle r="18" fill="#C7A45B" stroke="#FFFFFF" strokeWidth="2" />
          <polygon points="0,-10 3.5,0 0,10 -3.5,0" fill="#174C3C" />
          <polygon points="-10,0 0,-3.5 10,0 0,3.5" fill="#f7f3e9" />
        </g>
      </svg>
    );
  }

  if (variant === 'quest') {
    return (
      <svg viewBox="0 0 320 150" className="page-hero-art-svg" aria-hidden="true">
        {/* Treasure Route Scroll */}
        <path
          d="M38 104 Q102 42 162 84 T284 48"
          fill="none"
          stroke="#fde68a"
          strokeWidth="3"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        <circle cx="42" cy="102" r="7" fill="#C7A45B" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="282" cy="48" r="8" fill="#fde68a" stroke="#174C3C" strokeWidth="2" />
        {/* Large Golden Quest Shield */}
        <g transform="translate(120, 18)">
          <path
            d="M44 0 L86 16 V54 C86 80 44 106 44 106 C44 106 2 80 2 54 V16 Z"
            fill="#0e382b"
            stroke="#C7A45B"
            strokeWidth="4"
          />
          <path
            d="M44 10 L76 23 V52 C76 72 44 94 44 94 C44 94 12 72 12 52 V23 Z"
            fill="#174C3C"
          />
          <polygon
            points="44,24 51,41 69,43 56,55 59,73 44,64 29,73 32,55 19,43 37,41"
            fill="#C7A45B"
          />
        </g>
        {/* Sparkles */}
        <polygon
          points="72,30 75,38 83,39 77,44 79,52 72,48 65,52 67,44 61,39 69,38"
          fill="#fde68a"
        />
        <circle cx="250" cy="98" r="5" fill="#C7A45B" />
      </svg>
    );
  }

  if (variant === 'events') {
    return (
      <svg viewBox="0 0 320 150" className="page-hero-art-svg" aria-hidden="true">
        {/* Glow & Moon */}
        <circle cx="160" cy="56" r="40" fill="#fde68a" opacity="0.2" />
        <circle cx="160" cy="56" r="24" fill="#fde68a" opacity="0.72" />
        {/* Hanging Lantern String */}
        <path
          d="M28 18 Q160 44 292 18"
          fill="none"
          stroke="#fde68a"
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
              stroke="#fde68a"
              strokeWidth="1.5"
            />
            <circle
              cx={lx}
              cy={i % 2 === 0 ? 56 : 48}
              r={i % 2 === 0 ? 9 : 7}
              fill={i % 2 === 0 ? '#C7A45B' : '#fde68a'}
            />
          </g>
        ))}
        {/* Candi Bentar Gate & Festival Stage Horizon */}
        <path
          d="M0 116 Q80 94 160 114 T320 104 L320 150 L0 150 Z"
          fill="#0a2920"
        />
        <g fill="#0e382b" transform="translate(120, 48)">
          <path d="M0 78 L18 14 L28 14 L28 78 Z" />
          <path d="M52 78 L52 14 L62 14 L80 78 Z" />
          <rect x="-10" y="76" width="100" height="10" rx="3" fill="#C7A45B" />
        </g>
      </svg>
    );
  }

  // Profile Passport Artwork
  return (
    <svg viewBox="0 0 320 150" className="page-hero-art-svg" aria-hidden="true">
      {/* Laurel & Passport Crest */}
      <circle
        cx="160"
        cy="75"
        r="54"
        fill="none"
        stroke="#fde68a"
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
        fill="#0d3628"
        stroke="#C7A45B"
        strokeWidth="3"
      />
      <circle cx="160" cy="60" r="20" fill="#174C3C" stroke="#C7A45B" strokeWidth="2.5" />
      <polygon points="160,44 165,57 177,60 165,63 160,76 155,63 143,60 155,57" fill="#fde68a" />
      <rect x="128" y="92" width="64" height="8" rx="4" fill="#F7F3E9" opacity="0.9" />
      <rect x="138" y="106" width="44" height="6" rx="3" fill="#C7A45B" opacity="0.85" />
      {/* Mini Stamped Islands Corners */}
      <circle cx="64" cy="48" r="14" fill="rgba(255,255,255,0.12)" stroke="#fde68a" strokeWidth="1.2" />
      <circle cx="256" cy="100" r="16" fill="rgba(255,255,255,0.12)" stroke="#C7A45B" strokeWidth="1.2" />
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
        <span className="hero-kicker">{badgeText}</span>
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
 * Thematic header illustration inside each Quest card
 */
export const QuestChallengeArtwork: React.FC<{
  questId: string;
  completed: boolean;
}> = ({ questId, completed }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `q-art-${uid}`;

  const theme = questId.includes('sumatera')
    ? { top: '#0f5c57', bot: '#1b7a72', badge: 'SUMATERA' }
    : questId.includes('budaya')
      ? { top: '#6d3b14', bot: '#b45309', badge: 'BUDAYA' }
      : questId.includes('alam')
        ? { top: '#14532d', bot: '#15803d', badge: 'ALAM' }
        : questId.includes('digital')
          ? { top: '#0c4a6e', bot: '#0369a1', badge: 'DIGITAL QR' }
          : { top: '#134e3a', bot: '#1e6e53', badge: 'NUSANTARA' };

  return (
    <div className={`quest-card-banner ${completed ? 'completed' : ''}`}>
      <svg viewBox="0 0 400 88" className="landing-art-svg" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={theme.top} />
            <stop offset="100%" stopColor={theme.bot} />
          </linearGradient>
        </defs>
        <rect width="400" height="88" fill={`url(#${gradId})`} />

        {/* Dotted Journey Path */}
        <path
          d="M28 62 Q125 22 215 52 T372 34"
          fill="none"
          stroke="#fde68a"
          strokeOpacity="0.6"
          strokeWidth="2.2"
          strokeDasharray="5 5"
        />
        <circle cx="28" cy="62" r="5" fill="#fde68a" />
        <circle cx="215" cy="52" r="5" fill="#ffffff" />
        <circle cx="372" cy="34" r="6" fill="#C7A45B" stroke="#ffffff" strokeWidth="1.5" />

        {/* Scene Silhouette */}
        {questId.includes('budaya') ? (
          <g fill="#2e1607" opacity="0.6" transform="translate(278, 22)">
            <rect x="6" y="42" width="74" height="14" rx="2" />
            <rect x="18" y="28" width="50" height="15" rx="2" />
            <path d="M32 28 L43 6 L54 28 Z" />
          </g>
        ) : questId.includes('digital') ? (
          <g transform="translate(294, 20)" opacity="0.9">
            <rect x="0" y="0" width="46" height="46" rx="8" fill="#ffffff" />
            <rect x="9" y="9" width="11" height="11" fill="#0369a1" />
            <rect x="26" y="9" width="11" height="11" fill="#0369a1" />
            <rect x="9" y="26" width="11" height="11" fill="#0369a1" />
            <rect x="26" y="26" width="11" height="11" fill="#C7A45B" />
          </g>
        ) : (
          <path
            d="M0 72 L85 38 L145 58 L235 28 L315 54 L400 32 L400 88 L0 88 Z"
            fill="#0a241b"
            opacity="0.38"
          />
        )}

        <text
          x="18"
          y="26"
          fill="#fde68a"
          fontSize="11"
          fontWeight="800"
          fontFamily="system-ui, sans-serif"
          letterSpacing="0.06em"
        >
          MISI {theme.badge}
        </text>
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
}> = ({ regions, exploredRegionIds }) => (
  <section className="card" aria-labelledby="passport-stamp-heading">
    <div className="card-body stack-md">
      <div className="row-between">
        <div>
          <h2 id="passport-stamp-heading" className="section-title" style={{ fontSize: '1.18rem' }}>
            Paspor Jelajah 6 Wilayah Nusantara
          </h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Setiap pulau akan menyala keemasan setelah minimal satu destinasinya Anda buka.
          </p>
        </div>
        <span className="badge badge-brand">
          {exploredRegionIds.length}/{regions.length} Wilayah Terbuka
        </span>
      </div>

      <div className="passport-stamps-grid">
        {regions.map((region) => {
          const stamped = exploredRegionIds.includes(region.id);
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
                size={68}
              />
              <div style={{ fontWeight: 800, fontSize: '0.84rem', marginTop: '0.25rem' }}>
                {region.name}
              </div>
              <span className={`badge ${stamped ? 'badge-gold' : 'badge-neutral'}`} style={{ fontSize: '0.7rem' }}>
                {stamped ? 'Tercatat' : 'Belum Dijelajahi'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);
