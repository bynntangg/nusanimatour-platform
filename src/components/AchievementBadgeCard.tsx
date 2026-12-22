import React from 'react';
import { Award, CheckCircle2, ChevronRight, Lock, Sparkles } from 'lucide-react';
import type { BadgeEvaluation } from '../services/progressionService';
import { useApp } from '../context/AppContext';
import { getBadgeMetaTranslation, localizeBadge } from '../services/contentI18n';
import { getLocaleTag, t, tr } from '../services/i18n';

interface AchievementBadgeCardProps {
  evaluation: BadgeEvaluation;
  onSelect?: (evaluation: BadgeEvaluation) => void;
}

export const BADGE_TIER_META: Record<
  string,
  { tierLabel: string; ribbonText: string; rarityLabel: string }
> = {
  'badge-jelajah-nusantara': { tierLabel: 'Perintis Kepulauan', ribbonText: 'JELAJAH', rarityLabel: 'Umum • Perintis' },
  'badge-pesona-sumatera': { tierLabel: 'Penjelajah Wilayah', ribbonText: 'SUMATERA', rarityLabel: 'Wilayah • Sumatera' },
  'badge-penjelajah-budaya': { tierLabel: 'Penjaga Warisan', ribbonText: 'BUDAYA', rarityLabel: 'Budaya • Langka' },
  'badge-pecinta-alam': { tierLabel: 'Sahabat Alam', ribbonText: 'ALAM', rarityLabel: 'Konservasi • Langka' },
  'badge-digital-explorer': { tierLabel: 'Pionir Digital', ribbonText: 'DIGITAL', rarityLabel: 'QR Explorer • Epik' },
  'badge-nusantara-master': { tierLabel: 'Legenda Nusantara', ribbonText: 'MASTER', rarityLabel: 'Mahkota • Legendaris' },
  'badge-juara-kuis': { tierLabel: 'Cendekia Nusantara', ribbonText: 'KUIS', rarityLabel: 'Edukasi • Epik' },
};

/**
 * Custom illustrated heraldic collector medal tailored for each NUSANIMATOUR badge
 */
export const BadgeCrestEmblem: React.FC<{
  badgeId: string;
  unlocked: boolean;
  accentColor: string;
  ribbonText: string;
  className?: string;
}> = ({ badgeId, unlocked, ribbonText, className = 'achievement-crest-svg' }) => {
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
      className={className}
      role="img"
      aria-hidden="true"
    >
      {/* Halo pixel rays when unlocked */}
      {unlocked && (
        <g stroke="#FFC93C" strokeWidth="2" strokeLinecap="square">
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
        fill={unlocked ? '#F6633F' : '#6E665E'}
        stroke="#16120F"
        strokeWidth="2.4"
      />
      <path
        d="M92 84 L108 104 L92 101 L84 112 L72 92 Z"
        fill={unlocked ? '#F6633F' : '#6E665E'}
        stroke="#16120F"
        strokeWidth="2.4"
      />

      {/* Rosette Coin Outer Flat Retro Rim */}
      <polygon
        points={rosettePoints}
        fill={unlocked ? '#FFC93C' : '#E9DFCB'}
        stroke="#16120F"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Inner Bevel Ring */}
      <circle
        cx="60"
        cy="56"
        r="34"
        fill={unlocked ? '#17A67C' : '#2B45C8'}
        stroke="#16120F"
        strokeWidth="2.4"
      />
      <circle
        cx="60"
        cy="56"
        r="28"
        fill="none"
        stroke={unlocked ? '#FFFBF2' : '#FDF6E7'}
        strokeOpacity="0.65"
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
      ) : badgeId === 'badge-juara-kuis' ? (
        <g transform="translate(60, 56)">
          {/* Winged Quiz Trophy & Scholar Star */}
          <path
            d="M-12 -11 H12 V-1 C12 6 7 11 0 11 C-7 11 -12 6 -12 -1 Z"
            fill={unlocked ? '#FDE68A' : '#E2E8F0'}
            stroke={unlocked ? '#8A6118' : '#475569'}
            strokeWidth="1.4"
          />
          <path
            d="M-12 -7 H-18 C-20 -7 -20 2 -14 3 M12 -7 H18 C20 -7 20 2 14 3"
            fill="none"
            stroke={unlocked ? '#F7F3E9' : '#CBD5E1'}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect x="-3" y="10" width="6" height="5" fill={unlocked ? '#C7A45B' : '#94A3B8'} />
          <rect x="-9" y="15" width="18" height="4" rx="2" fill={unlocked ? '#FDE68A' : '#CBD5E1'} />
          <polygon
            points="0,-19 2.2,-14.5 7,-13.8 3.5,-10.5 4.3,-6 0,-8.2 -4.3,-6 -3.5,-10.5 -7,-13.8 -2.2,-14.5"
            fill={unlocked ? '#FFC928' : '#CBD5E1'}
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

      {/* Flat Retro Plaque */}
      <g transform="translate(24, 90)">
        <rect
          width="72"
          height="20"
          rx="8"
          fill={unlocked ? '#16120F' : '#2A2420'}
          stroke="#FFC93C"
          strokeWidth="2"
        />
        <text
          x="36"
          y="13.5"
          textAnchor="middle"
          fontFamily="monospace"
          fontSize="8.5"
          fontWeight="800"
          letterSpacing="0.08em"
          fill="#FFF8EC"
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
  onSelect,
}) => {
  const { state } = useApp();
  const lang = state.user.preferences.language;
  const { unlocked, unlockedAt, currentValue, targetValue } = evaluation;
  const badge = localizeBadge(evaluation.badge, lang);
  const trTier = getBadgeMetaTranslation(badge.id, lang);
  const tier = trTier ??
    BADGE_TIER_META[badge.id] ?? {
      tierLabel: 'Penghargaan Nusantara',
      ribbonText: 'BADGE',
      rarityLabel: 'Koleksi Nusantara',
    };
  const pct = Math.min(100, Math.round((currentValue / Math.max(1, targetValue)) * 100));

  return (
    <article
      className={`card badge-collectible-card ${unlocked ? 'unlocked' : 'locked'} ${onSelect ? 'is-clickable' : ''}`}
      style={{ '--badge-accent': badge.accentColor } as React.CSSProperties}
    >
      {/* Top Vault Stage showcasing the retro pixel crest */}
      <div className={`badge-crest-stage ${unlocked ? 'unlocked' : 'locked'}`}>
        <div className="badge-stage-meta-row">
          <span className="badge-tier-kicker">
            <Award size={12} aria-hidden="true" />
            {tier.tierLabel}
          </span>
          {unlocked ? (
            <span className="badge badge-success">
              <Sparkles size={12} aria-hidden="true" />
              {t(lang, 'badgeEarnedTag')}
            </span>
          ) : (
            <span className="badge badge-neutral">
              <Lock size={12} aria-hidden="true" />
              {currentValue}/{targetValue}
            </span>
          )}
        </div>

        <div className="badge-crest-pedestal">
          <div className={`badge-crest-aura ${unlocked ? 'unlocked' : ''}`} aria-hidden="true" />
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
        <div className="row-between" style={{ gap: '0.35rem', flexWrap: 'nowrap' }}>
          <h3 style={{ margin: 0, fontSize: '1.06rem' }}>{badge.name}</h3>
          <span className={`badge-pct-tag ${unlocked ? 'is-ok' : ''}`}>
            {unlocked ? '100%' : `${pct}%`}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          {badge.description}
        </p>

        <div style={{ marginTop: 'auto', paddingTop: '0.35rem' }} className="stack-sm">
          <div className="progress-track" aria-hidden="true" style={{ height: '7px' }}>
            <div
              className="progress-fill"
              style={{
                width: `${unlocked ? 100 : pct}%`,
                background: unlocked ? 'var(--green)' : 'var(--yellow)',
              }}
            />
          </div>

          {unlocked && (
            <div className="row-between badge-req-row">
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
                {unlockedAt
                  ? new Date(unlockedAt).toLocaleDateString(getLocaleTag(lang))
                  : t(lang, 'badgeUnlockedMsg')}
              </span>
            </div>
          )}

          {onSelect && (
            <button
              type="button"
              className={`badge-inspect-btn ${unlocked ? 'unlocked' : ''}`}
              onClick={() => onSelect(evaluation)}
              aria-label={tr(lang, { id: `Lihat detail ${badge.name}`, en: `View badge ${badge.name}`, ja: `${badge.name}の詳細を見る`, zh: `查看徽章详情 ${badge.name}`, ko: `${badge.name} 배지 상세`, fr: `Voir médaille ${badge.name}` })}
            >
              <span>{unlocked ? t(lang, 'badgeSeeMedal') : t(lang, 'badgeSeeReq')}</span>
              <ChevronRight size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
