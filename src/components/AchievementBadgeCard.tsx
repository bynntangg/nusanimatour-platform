import React, { useId } from 'react';
import { Award, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import type { BadgeEvaluation } from '../services/progressionService';

interface AchievementBadgeCardProps {
  evaluation: BadgeEvaluation;
}

const BADGE_TIER_META: Record<
  string,
  { tierLabel: string; ribbonText: string }
> = {
  'badge-jelajah-nusantara': { tierLabel: 'Perintis Kepulauan', ribbonText: 'JELAJAH' },
  'badge-pesona-sumatera': { tierLabel: 'Penjelajah Wilayah', ribbonText: 'SUMATERA' },
  'badge-penjelajah-budaya': { tierLabel: 'Penjaga Warisan', ribbonText: 'BUDAYA' },
  'badge-pecinta-alam': { tierLabel: 'Sahabat Alam', ribbonText: 'ALAM' },
  'badge-digital-explorer': { tierLabel: 'Pionir Digital', ribbonText: 'DIGITAL' },
  'badge-nusantara-master': { tierLabel: 'Legenda Nusantara', ribbonText: 'MASTER' },
  'badge-juara-kuis': { tierLabel: 'Cendekia Nusantara', ribbonText: 'KUIS' },
};

/**
 * Custom illustrated heraldic collector medal tailored for each NUSANIMATOUR badge
 */
const BadgeCrestEmblem: React.FC<{
  badgeId: string;
  unlocked: boolean;
  accentColor: string;
  ribbonText: string;
}> = ({ badgeId, unlocked, accentColor, ribbonText }) => {
  const uid = useId().replace(/:/g, '');
  const rimGrad = `rim-${uid}`;
  const coreGrad = `core-${uid}`;
  const sheenGrad = `sheen-${uid}`;

  // Build 12-point rosette coin crest points around (60, 56)
  const rosettePoints = Array.from({ length: 24 }, (_, idx) => {
    const angle = (idx * Math.PI) / 12 - Math.PI / 2;
    const r = idx % 2 === 0 ? 45 : 41;
    const x = 60 + Math.cos(angle) * r;
    const y = 56 + Math.sin(angle) * r;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <svg
      viewBox="0 0 120 124"
      className="achievement-crest-svg"
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={rimGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#FFF2B2' : '#E2E8F0'} />
          <stop offset="45%" stopColor={unlocked ? '#C7A45B' : '#94A3B8'} />
          <stop offset="100%" stopColor={unlocked ? '#8A6118' : '#64748B'} />
        </linearGradient>
        <radialGradient id={coreGrad} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={unlocked ? '#256F59' : '#475569'} />
          <stop offset="65%" stopColor={unlocked ? accentColor : '#334155'} />
          <stop offset="100%" stopColor={unlocked ? '#0E2E24' : '#1E293B'} />
        </radialGradient>
        <linearGradient id={sheenGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Halo glow rays when unlocked */}
      {unlocked && (
        <g stroke="#FDE68A" strokeOpacity="0.42" strokeWidth="1.6" strokeLinecap="round">
          <line x1="60" y1="3" x2="60" y2="10" />
          <line x1="20" y1="16" x2="26" y2="22" />
          <line x1="100" y1="16" x2="94" y2="22" />
          <line x1="8" y1="56" x2="14" y2="56" />
          <line x1="106" y1="56" x2="112" y2="56" />
        </g>
      )}

      {/* Ribbon Tails behind Medal */}
      <path
        d="M28 84 L12 104 L28 101 L36 112 L48 92 Z"
        fill={unlocked ? '#123D30' : '#475569'}
        stroke={unlocked ? '#C7A45B' : '#94A3B8'}
        strokeWidth="1.4"
      />
      <path
        d="M92 84 L108 104 L92 101 L84 112 L72 92 Z"
        fill={unlocked ? '#123D30' : '#475569'}
        stroke={unlocked ? '#C7A45B' : '#94A3B8'}
        strokeWidth="1.4"
      />

      {/* Rosette Coin Outer Metal Rim */}
      <polygon
        points={rosettePoints}
        fill={`url(#${rimGrad})`}
        stroke={unlocked ? '#704D10' : '#475569'}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Inner Bevel Ring */}
      <circle
        cx="60"
        cy="56"
        r="34"
        fill={`url(#${coreGrad})`}
        stroke={unlocked ? '#FEF3C7' : '#CBD5E1'}
        strokeWidth="1.8"
      />
      <circle
        cx="60"
        cy="56"
        r="29"
        fill="none"
        stroke={unlocked ? '#C7A45B' : '#94A3B8'}
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeDasharray="3 3"
      />

      {/* Custom Inner Crest Motif per Badge */}
      {badgeId === 'badge-nusantara-master' ? (
        <g transform="translate(60, 55)">
          {/* Sovereign 3-Peak Crown & Emerald Gem */}
          <path
            d="M-19 10 L-22 -9 L-9 0 L0 -16 L9 0 L22 -9 L19 10 Z"
            fill={unlocked ? '#FDE68A' : '#CBD5E1'}
            stroke={unlocked ? '#8A6118' : '#475569'}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <rect x="-19" y="10" width="38" height="6" rx="2" fill={unlocked ? '#C7A45B' : '#94A3B8'} />
          <circle cx="0" cy="-17" r="3" fill="#FFFFFF" />
          <circle cx="-22" cy="-10" r="2.4" fill="#FFFFFF" />
          <circle cx="22" cy="-10" r="2.4" fill="#FFFFFF" />
          <circle cx="0" cy="4" r="3.5" fill={unlocked ? '#174C3C' : '#475569'} />
        </g>
      ) : badgeId === 'badge-pesona-sumatera' ? (
        <g transform="translate(60, 56)">
          {/* Compass Rose & Caldera */}
          <circle r="21" fill="none" stroke={unlocked ? '#FDE68A' : '#CBD5E1'} strokeWidth="1.5" />
          <polygon points="0,-19 4,-4 0,0 -4,-4" fill={unlocked ? '#FDE68A' : '#E2E8F0'} />
          <polygon points="0,19 4,4 0,0 -4,4" fill={unlocked ? '#C7A45B' : '#94A3B8'} />
          <polygon points="-19,0 -4,-4 0,0 -4,4" fill={unlocked ? '#F7F3E9' : '#CBD5E1'} />
          <polygon points="19,0 4,-4 0,0 4,4" fill={unlocked ? '#C7A45B' : '#94A3B8'} />
          <circle r="3.5" fill={unlocked ? '#174C3C' : '#334155'} stroke="#FFFFFF" strokeWidth="1.4" />
        </g>
      ) : badgeId === 'badge-penjelajah-budaya' ? (
        <g transform="translate(60, 56)">
          {/* Tiered Candi Stupa Silhouette */}
          <circle cx="0" cy="-8" r="14" fill={unlocked ? '#FDE68A' : '#CBD5E1'} opacity="0.24" />
          <rect x="-20" y="10" width="40" height="6" rx="2" fill={unlocked ? '#F7F3E9' : '#E2E8F0'} />
          <rect x="-15" y="3" width="30" height="7" rx="2" fill={unlocked ? '#FDE68A' : '#CBD5E1'} />
          <rect x="-9" y="-4" width="18" height="7" rx="1.5" fill={unlocked ? '#C7A45B' : '#94A3B8'} />
          <path d="M-5 -4 L0 -19 L5 -4 Z" fill={unlocked ? '#F7F3E9' : '#E2E8F0'} />
        </g>
      ) : badgeId === 'badge-pecinta-alam' ? (
        <g transform="translate(60, 56)">
          {/* Twin Volcano Peaks & Ocean Wave */}
          <circle cx="11" cy="-12" r="5" fill={unlocked ? '#FDE68A' : '#CBD5E1'} />
          <path
            d="M-21 10 L-7 -12 L3 2 L12 -7 L22 10 Z"
            fill={unlocked ? '#A7F3D0' : '#E2E8F0'}
          />
          <path
            d="M-20 12 Q-10 7 0 12 T20 12"
            fill="none"
            stroke={unlocked ? '#FDE68A' : '#CBD5E1'}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      ) : badgeId === 'badge-digital-explorer' ? (
        <g transform="translate(60, 56)">
          {/* Illuminated QR Matrix Emblem */}
          <rect
            x="-16"
            y="-16"
            width="32"
            height="32"
            rx="6"
            fill="#FFFFFF"
            opacity={unlocked ? '0.96' : '0.85'}
          />
          <rect x="-11" y="-11" width="8" height="8" rx="1.5" fill={unlocked ? '#0369a1' : '#475569'} />
          <rect x="3" y="-11" width="8" height="8" rx="1.5" fill={unlocked ? '#0369a1' : '#475569'} />
          <rect x="-11" y="3" width="8" height="8" rx="1.5" fill={unlocked ? '#0369a1' : '#475569'} />
          <rect x="3" y="3" width="8" height="8" rx="1.5" fill={unlocked ? '#C7A45B' : '#64748B'} />
          <line
            x1="-20"
            y1="0"
            x2="20"
            y2="0"
            stroke={unlocked ? '#C7A45B' : '#94A3B8'}
            strokeWidth="2.2"
          />
        </g>
      ) : (
        <g transform="translate(60, 56)">
          {/* Default / Jelajah Nusantara Archipelago Islands Disc */}
          <path d="M-20 -4 L-9 5 L-13 9 L-22 1 Z" fill={unlocked ? '#FDE68A' : '#E2E8F0'} />
          <path d="M-7 8 L10 11 L8 15 L-8 12 Z" fill={unlocked ? '#F7F3E9' : '#CBD5E1'} />
          <path d="M-4 -10 L10 -12 L11 -1 L-2 0 Z" fill={unlocked ? '#FDE68A' : '#E2E8F0'} />
          <path d="M13 -6 L22 -2 L21 8 L13 4 Z" fill={unlocked ? '#F7F3E9' : '#CBD5E1'} />
          <circle cx="-11" cy="-2" r="2.2" fill="#FFFFFF" />
          <circle cx="5" cy="-7" r="2.2" fill="#FFFFFF" />
          <circle cx="17" cy="2" r="2.2" fill="#FFFFFF" />
        </g>
      )}

      {/* Glass Sheen Overlay */}
      <circle cx="60" cy="56" r="34" fill={`url(#${sheenGrad})`} />

      {/* Bottom Banner Ribbon Plaque */}
      <g transform="translate(24, 90)">
        <rect
          width="72"
          height="20"
          rx="10"
          fill={unlocked ? '#174C3C' : '#475569'}
          stroke={unlocked ? '#FDE68A' : '#CBD5E1'}
          strokeWidth="1.6"
        />
        <text
          x="36"
          y="13.5"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="8.5"
          fontWeight="800"
          letterSpacing="0.08em"
          fill="#FFFFFF"
        >
          {ribbonText}
        </text>
      </g>

      {/* Corner Sparkle Stars when Unlocked */}
      {unlocked && (
        <g fill="#FEF08A">
          <polygon points="22,22 24,26 28,27 24,29 22,33 20,29 16,27 20,26" />
          <polygon points="99,24 100.5,27 104,28 100.5,29.5 99,33 97.5,29.5 94,28 97.5,27" />
        </g>
      )}
    </svg>
  );
};

export const AchievementBadgeCard: React.FC<AchievementBadgeCardProps> = ({
  evaluation,
}) => {
  const { badge, unlocked, unlockedAt, currentValue, targetValue } = evaluation;
  const tier = BADGE_TIER_META[badge.id] ?? {
    tierLabel: 'Penghargaan Nusantara',
    ribbonText: 'BADGE',
  };
  const pct = Math.min(100, Math.round((currentValue / Math.max(1, targetValue)) * 100));

  return (
    <article
      className={`card badge-collectible-card ${unlocked ? 'unlocked' : 'locked'}`}
      style={{ '--badge-accent': badge.accentColor } as React.CSSProperties}
    >
      {/* Top Vault Stage showcasing the sculpted heraldic crest */}
      <div className={`badge-crest-stage ${unlocked ? 'unlocked' : 'locked'}`}>
        <div className="badge-stage-meta-row">
          <span className={`badge-tier-pill ${unlocked ? 'unlocked' : ''}`}>
            <Award size={12} aria-hidden="true" />
            {tier.tierLabel}
          </span>
          {unlocked ? (
            <span className="badge badge-success">
              <Sparkles size={12} aria-hidden="true" />
              Terbuka
            </span>
          ) : (
            <span className="badge badge-neutral">
              <Lock size={12} aria-hidden="true" />
              {currentValue}/{targetValue}
            </span>
          )}
        </div>

        <div className="badge-crest-pedestal">
          <BadgeCrestEmblem
            badgeId={badge.id}
            unlocked={unlocked}
            accentColor={badge.accentColor}
            ribbonText={tier.ribbonText}
          />
        </div>
      </div>

      {/* Card Body & Progress */}
      <div className="card-body stack-sm" style={{ flex: 1 }}>
        <h3 style={{ margin: 0, fontSize: '1.06rem' }}>{badge.name}</h3>
        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          {badge.description}
        </p>

        <div style={{ marginTop: 'auto', paddingTop: '0.35rem' }} className="stack-sm">
          <div className="progress-track" aria-hidden="true" style={{ height: '7px' }}>
            <div
              className="progress-fill"
              style={{
                width: `${unlocked ? 100 : pct}%`,
                background: unlocked
                  ? 'linear-gradient(90deg, var(--brand-primary), #C7A45B)'
                  : '#94a3b8',
              }}
            />
          </div>

          <div className="row-between" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <span>Syarat: {badge.requirementLabel}</span>
            {unlocked && (
              <span
                style={{
                  color: 'var(--status-success)',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                }}
              >
                <CheckCircle2 size={13} aria-hidden="true" />
                {unlockedAt ? new Date(unlockedAt).toLocaleDateString('id-ID') : 'Diraih'}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
