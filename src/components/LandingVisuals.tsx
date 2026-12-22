import React from 'react';

/**
 * Subtle decorative archipelago contour lines behind Hero banner (Flat Retro)
 */
export const HeroArchipelagoBackdrop: React.FC = () => (
  <svg
    viewBox="0 0 1200 480"
    className="hero-backdrop-svg"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <rect width="1200" height="480" fill="#16120F" />

    {/* Longitude & Latitude Compass Arcs */}
    <g stroke="#FFFBF2" strokeOpacity="0.16" fill="none">
      <circle cx="910" cy="120" r="185" strokeDasharray="6 8" strokeWidth="1.2" />
      <circle cx="910" cy="120" r="275" strokeDasharray="3 10" strokeWidth="1" />
      <path d="M-40 340 Q320 260 680 345 T1260 300" strokeWidth="1.4" />
      <path d="M-40 385 Q360 305 720 390 T1260 345" strokeWidth="1" />
    </g>

    <path
      d="M0 430 Q140 355 290 410 T610 385 T940 365 T1200 410 L1200 480 L0 480 Z"
      fill="#17A67C"
      opacity="0.35"
    />
    <path
      d="M0 450 Q210 395 450 435 T920 405 T1200 440 L1200 480 L0 480 Z"
      fill="#2B45C8"
      opacity="0.45"
    />
  </svg>
);

/**
 * Hero Scenic Panorama Artwork Strip showcasing Raja Ampat, Bromo, and Heritage Temples
 */
export const HeroNusantaraShowcase: React.FC = () => (
  <div className="hero-showcase-strip" aria-hidden="true">
    <svg viewBox="0 0 460 155" className="hero-showcase-svg">
      <rect width="460" height="155" rx="12" fill="#2B45C8" />

      {/* Warm Nusantara Retro Sun */}
      <circle cx="348" cy="48" r="24" fill="#FFC93C" stroke="#16120F" strokeWidth="2.5" />

      {/* Distant Volcano Silhouettes (Bromo / Rinjani) */}
      <path
        d="M120 112 L188 48 L224 72 L262 34 L318 112 Z"
        fill="#16120F"
      />
      <ellipse cx="262" cy="36" rx="14" ry="4" fill="#F6633F" />

      {/* Heritage Candi Stupa Silhouette */}
      <g fill="#2A2420" stroke="#16120F" strokeWidth="1.5" transform="translate(345, 58)">
        <rect x="6" y="42" width="76" height="12" rx="2" />
        <rect x="16" y="31" width="56" height="12" rx="2" />
        <rect x="26" y="21" width="36" height="11" rx="2" />
        <path d="M36 21 L44 4 L52 21 Z" />
        <circle cx="28" cy="18" r="4" />
        <circle cx="60" cy="18" r="4" />
      </g>

      {/* Foreground Ocean Lagoon */}
      <rect y="106" width="460" height="49" fill="#17A67C" stroke="#16120F" strokeWidth="2" />

      {/* Raja Ampat Emerald Karst Islets */}
      <path
        d="M12 108 Q26 68 48 92 Q66 56 88 108 Z"
        fill="#0c3a2d"
      />
      <path
        d="M78 112 Q96 78 118 112 Z"
        fill="#124b3b"
      />
      <path
        d="M138 114 Q152 92 168 114 Z"
        fill="#165a47"
      />

      {/* Sunlit Water Ripples & Pinisi Sailboat */}
      <path
        d="M28 124 Q95 117 162 124 M235 128 Q325 121 415 128 M120 139 Q210 134 300 139"
        stroke="#fef3c7"
        strokeOpacity="0.45"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />
      <g transform="translate(205, 84)">
        <path d="M0 24 L28 24 L23 30 L5 30 Z" fill="#fef3c7" />
        <path d="M12 24 L12 4 L25 20 Z" fill="#C7A45B" />
        <path d="M10 24 L10 8 L2 21 Z" fill="#fde68a" opacity="0.85" />
      </g>

      {/* Soaring Cenderawasih Bird Silhouettes */}
      <path
        d="M92 32 Q98 27 104 33 Q110 27 116 32"
        stroke="#fef3c7"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M124 23 Q128 19 133 24 Q138 19 142 23"
        stroke="#fde68a"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  </div>
);

/**
 * Illustrated Top Artwork for the 4 Pillars Cards
 */
export const PillarIllustration: React.FC<{
  variant: 'globe' | 'qr' | 'video' | 'quest';
}> = ({ variant }) => {
  if (variant === 'globe') {
    return (
      <svg viewBox="0 0 360 130" className="pillar-art-svg" aria-hidden="true">
        <rect width="360" height="130" fill="#FDF6E7" />
        <circle cx="180" cy="76" r="56" fill="#2B45C8" stroke="#16120F" strokeWidth="3" />
        <circle cx="180" cy="76" r="56" fill="none" stroke="#FFC93C" strokeWidth="2.5" strokeDasharray="6 5" />
        <path d="M138 64 L158 78 L153 84 L134 72 Z" fill="#FFC93C" />
        <path d="M162 84 L190 88 L188 94 L160 90 Z" fill="#17A67C" />
        <path d="M168 58 L192 54 L194 74 L172 74 Z" fill="#FFC93C" />
        <path d="M202 64 L216 62 L212 82 L200 78 Z" fill="#17A67C" />
        <path d="M218 68 L234 74 L232 90 L216 84 Z" fill="#F6633F" />
        <g transform="translate(95, 34)">
          <rect width="74" height="22" rx="11" fill="#16120F" />
          <circle cx="12" cy="11" r="4" fill="#FFC93C" />
          <rect x="22" y="8" width="40" height="6" rx="3" fill="#FFFBF2" />
        </g>
        <g transform="translate(215, 22)">
          <rect width="78" height="22" rx="11" fill="#FFFBF2" stroke="#16120F" strokeWidth="2" />
          <circle cx="12" cy="11" r="4" fill="#F6633F" />
          <rect x="22" y="8" width="44" height="6" rx="3" fill="#16120F" />
        </g>
      </svg>
    );
  }

  if (variant === 'qr') {
    return (
      <svg viewBox="0 0 360 130" className="pillar-art-svg" aria-hidden="true">
        <rect width="360" height="130" fill="#FFC93C" />
        <rect x="136" y="18" width="88" height="94" rx="12" fill="#FFFBF2" stroke="#16120F" strokeWidth="3" />
        <g fill="#16120F" transform="translate(151, 31)">
          <rect x="0" y="0" width="20" height="20" rx="3" fill="none" stroke="#16120F" strokeWidth="4" />
          <rect x="6" y="6" width="8" height="8" />
          <rect x="38" y="0" width="20" height="20" rx="3" fill="none" stroke="#16120F" strokeWidth="4" />
          <rect x="44" y="6" width="8" height="8" />
          <rect x="0" y="38" width="20" height="20" rx="3" fill="none" stroke="#16120F" strokeWidth="4" />
          <rect x="6" y="44" width="8" height="8" />
          <rect x="27" y="14" width="6" height="6" />
          <rect x="26" y="28" width="10" height="10" fill="#F6633F" />
          <rect x="42" y="32" width="12" height="6" />
          <rect x="28" y="46" width="14" height="10" />
          <rect x="48" y="44" width="10" height="14" />
        </g>
        <line x1="126" y1="65" x2="234" y2="65" stroke="#F6633F" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === 'video') {
    return (
      <svg viewBox="0 0 360 130" className="pillar-art-svg" aria-hidden="true">
        <rect width="360" height="130" fill="#16120F" />
        <rect x="70" y="14" width="220" height="102" rx="14" fill="#2B45C8" stroke="#FFC93C" strokeWidth="2.5" />
        <path d="M70 84 Q120 56 175 78 T290 72 L290 116 L70 116 Z" fill="#17A67C" />
        <circle cx="242" cy="40" r="14" fill="#FFC93C" stroke="#16120F" strokeWidth="2" />
        <circle cx="180" cy="65" r="22" fill="#F6633F" stroke="#16120F" strokeWidth="2.5" />
        <polygon points="174,54 193,65 174,76" fill="#16120F" />
        <path d="M36 52 Q48 65 36 78 M324 52 Q312 65 324 78" stroke="#FFC93C" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 130" className="pillar-art-svg" aria-hidden="true">
      <rect width="360" height="130" fill="#FFFBF2" />
      <path
        d="M52 88 Q125 32 180 68 T310 46"
        fill="none"
        stroke="#16120F"
        strokeWidth="2.8"
        strokeDasharray="6 6"
      />
      <circle cx="52" cy="88" r="8" fill="#17A67C" stroke="#16120F" strokeWidth="2.2" />
      <circle cx="310" cy="46" r="8" fill="#F6633F" stroke="#16120F" strokeWidth="2.2" />
      <g transform="translate(148, 28)">
        <path
          d="M32 0 L62 12 V38 C62 56 32 72 32 72 C32 72 2 56 2 38 V12 Z"
          fill="#16120F"
          stroke="#FFC93C"
          strokeWidth="3"
        />
        <polygon
          points="32,16 37,27 49,28 40,36 42,48 32,42 22,48 24,36 15,28 27,27"
          fill="#FFC93C"
        />
      </g>
    </svg>
  );
};

/**
 * Illustrated Cultural Header Art for Event Cards (Flat Retro)
 */
export const EventVisualBanner: React.FC<{
  category: string;
  index: number;
  regionLabel?: string;
}> = ({ category, index, regionLabel }) => {
  const lower = category.toLowerCase();
  const isNatureOrSport =
    lower.includes('alam') || lower.includes('olahraga') || lower.includes('bahari');
  const isMarketOrFood = lower.includes('kuliner') || lower.includes('pameran');

  const palettes = ['#16120F', '#2B45C8', '#0C5E44', '#2A2420'];
  const bg = palettes[index % palettes.length];

  return (
    <svg viewBox="0 0 360 110" className="event-art-svg" aria-hidden="true">
      <rect width="360" height="110" fill={bg} />

      {/* Warm Moon / Sun Backdrop */}
      <circle cx="292" cy="40" r="16" fill="#FFC93C" stroke="#16120F" strokeWidth="2" />

      {isNatureOrSport ? (
        <>
          {/* Mountain & Coastal Sea Scene */}
          <path
            d="M0 80 L76 34 L136 66 L206 28 L272 72 L360 52 L360 110 L0 110 Z"
            fill="#0b2e25"
            opacity="0.65"
          />
          <path
            d="M0 88 Q90 74 180 88 T360 84 L360 110 L0 110 Z"
            fill="#073940"
            opacity="0.88"
          />
          <path
            d="M42 96 Q120 90 200 96 M235 100 Q290 95 340 100"
            stroke="#a5f3fc"
            strokeOpacity="0.45"
            strokeWidth="2"
            fill="none"
          />
        </>
      ) : isMarketOrFood ? (
        <>
          {/* River Jukung & Culinary Stall Lanterns */}
          <g stroke="#fde68a" strokeWidth="1.2" opacity="0.88">
            <line x1="72" y1="0" x2="72" y2="24" />
            <line x1="128" y1="0" x2="128" y2="18" />
            <line x1="215" y1="0" x2="215" y2="22" />
          </g>
          <circle cx="72" cy="28" r="7" fill="#C7A45B" />
          <circle cx="128" cy="21" r="5.5" fill="#fde68a" />
          <circle cx="215" cy="26" r="7" fill="#C7A45B" />
          <path
            d="M0 82 Q120 68 240 82 T360 76 L360 110 L0 110 Z"
            fill="#0b241c"
            opacity="0.72"
          />
          {/* Floating Jukung Boats */}
          <path d="M148 76 L202 76 L190 88 L160 88 Z" fill="#fef3c7" />
          <path d="M170 76 L170 50 L194 70 Z" fill="#C7A45B" />
          <path d="M225 80 L264 80 L256 89 L232 89 Z" fill="#fde68a" opacity="0.85" />
        </>
      ) : (
        <>
          {/* Festival Lanterns & Candi Bentar Gate */}
          <g stroke="#fde68a" strokeWidth="1.2" opacity="0.85">
            <line x1="65" y1="0" x2="65" y2="26" />
            <line x1="115" y1="0" x2="115" y2="18" />
            <line x1="238" y1="0" x2="238" y2="20" />
          </g>
          <circle cx="65" cy="30" r="8" fill="#C7A45B" />
          <circle cx="115" cy="22" r="6.5" fill="#fde68a" />
          <circle cx="238" cy="24" r="6.5" fill="#fde68a" />
          <path
            d="M0 86 Q90 64 180 84 T360 76 L360 110 L0 110 Z"
            fill="#0b241c"
            opacity="0.45"
          />
          <g fill="#0e2a21" transform="translate(152, 42)">
            <path d="M0 68 L14 14 L22 14 L22 68 Z" />
            <path d="M34 68 L34 14 L42 14 L56 68 Z" />
          </g>
        </>
      )}

      <text
        x="18"
        y="95"
        fill="#F7F3E9"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
        opacity="0.94"
      >
        {regionLabel ? `${category.toUpperCase()} • ${regionLabel.toUpperCase()}` : category.toUpperCase()}
      </text>
    </svg>
  );
};

/**
 * Illustrated Travel Postcard Stack for Bottom Catalog Shortcut Section
 */
export const CatalogPreviewIllustration: React.FC = () => (
  <svg
    viewBox="0 0 220 120"
    style={{ width: '190px', height: 'auto', flexShrink: 0 }}
    aria-hidden="true"
  >
    {/* Back Postcards */}
    <g transform="rotate(-8 110 60)">
      <rect x="28" y="18" width="126" height="80" rx="10" fill="#e6f2ed" stroke="#174C3C" strokeWidth="1.5" />
    </g>
    <g transform="rotate(6 110 60)">
      <rect x="64" y="16" width="126" height="80" rx="10" fill="#fef3c7" stroke="#C7A45B" strokeWidth="1.5" />
    </g>
    {/* Front Nusantara Scenic Card */}
    <g transform="translate(46, 20)">
      <rect width="128" height="82" rx="10" fill="#174C3C" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="96" cy="26" r="11" fill="#fde68a" />
      <path d="M0 62 Q35 38 72 56 T128 50 L128 82 L0 82 Z" fill="#0d3628" />
      <rect x="12" y="12" width="46" height="14" rx="7" fill="#C7A45B" />
      <rect x="12" y="64" width="66" height="6" rx="3" fill="#F7F3E9" opacity="0.88" />
    </g>
  </svg>
);
