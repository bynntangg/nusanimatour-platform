import React, { useId } from 'react';

export type ExplorerCharacterId =
  | 'nakhoda-samudra'
  | 'raka-pusaka'
  | 'kirana-rimba'
  | 'bima-garuda'
  | 'sari-pesona';

export interface ExplorerCharacterMeta {
  id: ExplorerCharacterId;
  name: string;
  role: string;
  specialty: string;
  accent: string;
  bgStart: string;
  bgEnd: string;
  hairColor: string;
  skinTone: string;
  outfitPrimary: string;
  outfitSecondary: string;
}

export const EXPLORER_CHARACTERS: ExplorerCharacterMeta[] = [
  {
    id: 'nakhoda-samudra',
    name: 'Nakhoda Samudra',
    role: 'Penjelajah Bahari',
    specialty: 'Pelaut ulung gugusan pulau & terumbu Nusantara timur.',
    accent: '#22d3ee',
    bgStart: '#083344',
    bgEnd: '#0e7490',
    hairColor: '#1e293b',
    skinTone: '#e8b48a',
    outfitPrimary: '#0f4c5c',
    outfitSecondary: '#fbbf24',
  },
  {
    id: 'raka-pusaka',
    name: 'Raka Budayawan',
    role: 'Penjaga Warisan',
    specialty: 'Kurator sejarah candi, tradisi adat, & seni nusantara.',
    accent: '#c7a45b',
    bgStart: '#0d3628',
    bgEnd: '#174c3c',
    hairColor: '#1f2937',
    skinTone: '#d99e73',
    outfitPrimary: '#134e3a',
    outfitSecondary: '#d4af37',
  },
  {
    id: 'kirana-rimba',
    name: 'Kirana Rimba',
    role: 'Pemandu Ekspedisi',
    specialty: 'Penjejak kaldera vulkanik, danau tektonik, & rimba tropis.',
    accent: '#4ade80',
    bgStart: '#14532d',
    bgEnd: '#15803d',
    hairColor: '#3b2416',
    skinTone: '#eebc92',
    outfitPrimary: '#166534',
    outfitSecondary: '#fde047',
  },
  {
    id: 'bima-garuda',
    name: 'Bima Garuda',
    role: 'Aviator Nusantara',
    specialty: 'Petualang sigap lintas 6 wilayah dari Sabang hingga Merauke.',
    accent: '#60a5fa',
    bgStart: '#172554',
    bgEnd: '#1d4ed8',
    hairColor: '#0f172a',
    skinTone: '#d79b6f',
    outfitPrimary: '#1e3a8a',
    outfitSecondary: '#f59e0b',
  },
  {
    id: 'sari-pesona',
    name: 'Sari Pesona',
    role: 'Pemburu QR & Lensa',
    specialty: 'Perekam panorama budaya & kolektor lencana digital QR.',
    accent: '#fb7185',
    bgStart: '#4c0519',
    bgEnd: '#9f1239',
    hairColor: '#1e1b2e',
    skinTone: '#f1c29b',
    outfitPrimary: '#881337',
    outfitSecondary: '#fbbf24',
  },
];

const LEGACY_AVATAR_MAP: Record<string, ExplorerCharacterId> = {
  compass: 'nakhoda-samudra',
  heritage: 'raka-pusaka',
  nature: 'kirana-rimba',
  crown: 'bima-garuda',
};

export function resolveExplorerCharacter(avatarId?: string): ExplorerCharacterMeta {
  const mappedId = avatarId ? LEGACY_AVATAR_MAP[avatarId] ?? avatarId : 'nakhoda-samudra';
  return (
    EXPLORER_CHARACTERS.find((c) => c.id === mappedId) ?? EXPLORER_CHARACTERS[0]
  );
}

/**
 * Stylized layered SVG character portrait tailored to each NUSANIMATOUR explorer archetype
 */
export const ExplorerCharacterArtwork: React.FC<{
  characterId?: string;
  className?: string;
}> = ({ characterId, className = 'explorer-char-svg' }) => {
  const char = resolveExplorerCharacter(characterId);
  const uid = useId().replace(/:/g, '');
  const bgId = `char-bg-${uid}`;
  const rimId = `char-rim-${uid}`;

  return (
    <svg
      viewBox="0 0 128 136"
      className={className}
      role="img"
      aria-label={`Ilustrasi karakter ${char.name}`}
    >
      <defs>
        <linearGradient id={bgId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={char.bgStart} />
          <stop offset="100%" stopColor={char.bgEnd} />
        </linearGradient>
        <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor={char.accent} />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
      </defs>

      {/* Radiant Backdrop Medallion */}
      <circle
        cx="64"
        cy="68"
        r="58"
        fill={`url(#${bgId})`}
        stroke={`url(#${rimId})`}
        strokeWidth="3.2"
      />
      <circle
        cx="64"
        cy="68"
        r="51"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.22"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />

      {/* Character-Specific Scenic Aura Backdrop */}
      {char.id === 'nakhoda-samudra' && (
        <g opacity="0.55">
          <path d="M16 94 Q40 82 64 94 T112 94" fill="none" stroke="#67e8f9" strokeWidth="2.5" />
          <path d="M22 103 Q44 93 64 103 T106 103" fill="none" stroke="#a5f3fc" strokeWidth="1.8" />
        </g>
      )}
      {char.id === 'raka-pusaka' && (
        <g fill="#fef3c7" opacity="0.22">
          <path d="M40 32 L64 14 L88 32 Z" />
          <rect x="46" y="32" width="36" height="6" rx="2" />
        </g>
      )}
      {char.id === 'kirana-rimba' && (
        <g fill="#bbf7d0" opacity="0.22">
          <path d="M14 96 L42 54 L68 88 L90 50 L114 96 Z" />
        </g>
      )}
      {char.id === 'bima-garuda' && (
        <g stroke="#93c5fd" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round">
          <path d="M20 42 L44 36" />
          <path d="M84 36 L108 42" />
          <path d="M16 58 L38 56" />
          <path d="M90 56 L112 58" />
        </g>
      )}
      {char.id === 'sari-pesona' && (
        <g fill="#fde68a" opacity="0.78">
          <polygon points="24,36 26,41 31,42 26,43 24,48 22,43 17,42 22,41" />
          <polygon points="103,40 105,44 109,45 105,46 103,50 101,46 97,45 101,44" />
        </g>
      )}

      {/* Torso / Explorer Jacket / Traditional Collar */}
      <g clipPath="none">
        <path
          d="M27 116 C31 93, 45 86, 64 86 C83 86, 97 93, 101 116 C90 123, 77 126, 64 126 C51 126, 38 123, 27 116 Z"
          fill={char.outfitPrimary}
          stroke="#ffffff"
          strokeOpacity="0.45"
          strokeWidth="1.4"
        />
        {/* Crisp Lapel / Vest Stripes */}
        <path
          d="M47 88 L64 111 L81 88 L74 86 L64 100 L54 86 Z"
          fill={char.outfitSecondary}
        />
        <rect x="61" y="102" width="6" height="22" rx="2" fill="#f8fafc" opacity="0.92" />

        {/* Scarf / Collar Accent */}
        {char.id === 'nakhoda-samudra' && (
          <path d="M48 87 Q64 98 80 87 L76 96 Q64 103 52 96 Z" fill="#0891b2" />
        )}
        {char.id === 'kirana-rimba' && (
          <path d="M48 86 L64 104 L80 86 L64 95 Z" fill="#f97316" />
        )}
        {char.id === 'sari-pesona' && (
          <g transform="translate(64, 111)">
            <rect x="-11" y="-7" width="22" height="15" rx="4" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="4.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.2" />
          </g>
        )}
        {char.id === 'bima-garuda' && (
          <path d="M36 96 L50 96 M78 96 L92 96" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
        )}
        {char.id === 'raka-pusaka' && (
          <circle cx="64" cy="111" r="5" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.2" />
        )}

        {/* Neck */}
        <rect x="57" y="75" width="14" height="15" rx="6" fill={char.skinTone} />

        {/* Back Hair for Long Hair Archetypes */}
        {(char.id === 'kirana-rimba' || char.id === 'sari-pesona') && (
          <path
            d="M36 52 C33 74, 38 92, 47 93 L81 93 C90 92, 95 74, 92 52 Z"
            fill={char.hairColor}
          />
        )}

        {/* Ears */}
        <circle cx="40" cy="60" r="5.5" fill={char.skinTone} />
        <circle cx="88" cy="60" r="5.5" fill={char.skinTone} />

        {/* Head */}
        <rect x="41" y="34" width="46" height="48" rx="22" fill={char.skinTone} />

        {/* Rosy Cheeks */}
        <ellipse cx="49" cy="66" rx="4.2" ry="2.2" fill="#f43f5e" opacity="0.28" />
        <ellipse cx="79" cy="66" rx="4.2" ry="2.2" fill="#f43f5e" opacity="0.28" />

        {/* Expressive Eyes */}
        <circle cx="54" cy="59" r="3.4" fill="#1e293b" />
        <circle cx="74" cy="59" r="3.4" fill="#1e293b" />
        <circle cx="55.2" cy="57.7" r="1.2" fill="#ffffff" />
        <circle cx="75.2" cy="57.7" r="1.2" fill="#ffffff" />

        {/* Confident Eyebrows */}
        <path
          d="M49 52 Q54 49 59 52"
          fill="none"
          stroke={char.hairColor}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M69 52 Q74 49 79 52"
          fill="none"
          stroke={char.hairColor}
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Warm Explorer Smile */}
        <path
          d="M57 69 Q64 75 71 69"
          fill="none"
          stroke="#7c2d12"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Hair Front Fringe */}
        <path
          d="M40 52 C40 31, 88 31, 88 52 C82 40, 72 39, 64 43 C56 39, 46 41, 40 52 Z"
          fill={char.hairColor}
        />

        {/* Distinct Headgear / Signatures per Character */}
        {char.id === 'nakhoda-samudra' && (
          <g>
            {/* Sailor Ikat Bandana + Gold Anchor Pin */}
            <path d="M40 42 Q64 33 88 42 L86 49 Q64 41 42 49 Z" fill="#06b6d4" stroke="#fef08a" strokeWidth="1.2" />
            <circle cx="64" cy="40" r="4.5" fill="#fbbf24" stroke="#083344" strokeWidth="1.2" />
          </g>
        )}

        {char.id === 'raka-pusaka' && (
          <g>
            {/* Traditional Javanese Blangkon / Heritage Cap */}
            <path d="M39 45 C39 24, 89 24, 89 45 Q64 39 39 45 Z" fill="#0f3d30" stroke="#c7a45b" strokeWidth="1.8" />
            <path d="M42 41 Q64 34 86 41" fill="none" stroke="#fde68a" strokeWidth="1.6" strokeDasharray="3 2" />
            <polygon points="64,28 67,34 73,35 68,39 69,44 64,41 59,44 60,39 55,35 61,34" fill="#fbbf24" />
          </g>
        )}

        {char.id === 'kirana-rimba' && (
          <g>
            {/* Wide Expedition Hat + Golden Leaf Emblem */}
            <ellipse cx="64" cy="40" rx="34" ry="7.5" fill="#a16207" stroke="#fde047" strokeWidth="1.4" />
            <path d="M45 38 C46 21, 82 21, 83 38 Z" fill="#ca8a04" stroke="#fef08a" strokeWidth="1.2" />
            <path d="M46 35 H82" stroke="#15803d" strokeWidth="3.2" />
            <path d="M74 28 Q83 22 86 30 Q79 34 74 28 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1" />
          </g>
        )}

        {char.id === 'bima-garuda' && (
          <g>
            {/* Dynamic Hair + Pushed-up Aviator Goggles */}
            <path d="M48 34 L56 24 L62 32 L71 22 L78 34" fill={char.hairColor} />
            <rect x="40" y="36" width="48" height="7" rx="3" fill="#451a03" />
            <rect x="44" y="33" width="16" height="12" rx="5" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.8" />
            <rect x="68" y="33" width="16" height="12" rx="5" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.8" />
            <line x1="60" y1="39" x2="68" y2="39" stroke="#fef3c7" strokeWidth="2" />
          </g>
        )}

        {char.id === 'sari-pesona' && (
          <g>
            {/* Golden Floral Ornament on Hair */}
            <circle cx="85" cy="41" r="7" fill="#fbbf24" stroke="#fff1f2" strokeWidth="1.3" />
            <circle cx="85" cy="41" r="2.8" fill="#be123c" />
            <circle cx="77" cy="36" r="3.5" fill="#fda4af" />
          </g>
        )}
      </g>

      {/* Bottom Accent Sparkle Star */}
      <polygon
        points="64,12 66.2,17.2 71.5,18 66.2,18.8 64,24 61.8,18.8 56.5,18 61.8,17.2"
        fill="#fef08a"
      />
    </svg>
  );
};
