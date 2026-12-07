import React, { useId } from 'react';

/**
 * Subtle decorative archipelago contour lines & compass rose behind the Hero banner
 */
export const HeroArchipelagoBackdrop: React.FC = () => (
  <svg
    viewBox="0 0 1200 480"
    className="hero-backdrop-svg"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="hero-sun-glow" cx="76%" cy="22%" r="48%">
        <stop offset="0%" stopColor="#C7A45B" stopOpacity="0.34" />
        <stop offset="60%" stopColor="#26735a" stopOpacity="0.12" />
        <stop offset="100%" stopColor="#0d3628" stopOpacity="0" />
      </radialGradient>
    </defs>

    <rect width="1200" height="480" fill="url(#hero-sun-glow)" />

    {/* Longitude & Latitude Compass Arcs */}
    <g stroke="#F7F3E9" strokeOpacity="0.1" fill="none">
      <circle cx="910" cy="120" r="185" strokeDasharray="6 8" strokeWidth="1.2" />
      <circle cx="910" cy="120" r="275" strokeDasharray="3 10" strokeWidth="1" />
      <path d="M-40 340 Q320 260 680 345 T1260 300" strokeWidth="1.4" />
      <path d="M-40 385 Q360 305 720 390 T1260 345" strokeWidth="1" />
    </g>

    {/* Subtle Distant Archipelago Mountains */}
    <path
      d="M0 430 Q140 355 290 410 T610 385 T940 365 T1200 410 L1200 480 L0 480 Z"
      fill="#08241b"
      opacity="0.45"
    />
    <path
      d="M0 450 Q210 395 450 435 T920 405 T1200 440 L1200 480 L0 480 Z"
      fill="#051a13"
      opacity="0.55"
    />
  </svg>
);

/**
 * Hero Scenic Panorama Artwork Strip showcasing Raja Ampat, Bromo, and Heritage Temples
 */
export const HeroNusantaraShowcase: React.FC = () => (
  <div className="hero-showcase-strip" aria-hidden="true">
    <svg viewBox="0 0 460 155" className="hero-showcase-svg">
      <defs>
        <linearGradient id="hs-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1b5e4a" />
          <stop offset="55%" stopColor="#2a7b60" />
          <stop offset="100%" stopColor="#c7a45b" stopOpacity="0.88" />
        </linearGradient>
        <linearGradient id="hs-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f5c63" />
          <stop offset="100%" stopColor="#082f35" />
        </linearGradient>
      </defs>

      <rect width="460" height="155" rx="12" fill="url(#hs-sky)" />

      {/* Warm Nusantara Golden Sun */}
      <circle cx="348" cy="48" r="32" fill="#fde68a" opacity="0.28" />
      <circle cx="348" cy="48" r="20" fill="#fde68a" opacity="0.82" />

      {/* Distant Volcano Silhouettes (Bromo / Rinjani) */}
      <path
        d="M120 112 L188 48 L224 72 L262 34 L318 112 Z"
        fill="#133d31"
        opacity="0.88"
      />
      <ellipse cx="262" cy="36" rx="14" ry="4" fill="#fbbf24" opacity="0.7" />

      {/* Heritage Candi Stupa Silhouette */}
      <g fill="#0e2c23" transform="translate(345, 58)">
        <rect x="6" y="42" width="76" height="12" rx="2" />
        <rect x="16" y="31" width="56" height="12" rx="2" />
        <rect x="26" y="21" width="36" height="11" rx="2" />
        <path d="M36 21 L44 4 L52 21 Z" />
        <circle cx="28" cy="18" r="4" />
        <circle cx="60" cy="18" r="4" />
      </g>

      {/* Foreground Ocean Lagoon */}
      <rect y="106" width="460" height="49" fill="url(#hs-sea)" />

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
 * Editorial Visual Gallery Strip: Pesona Alam & Budaya Nusantara
 */
export const PesonaSceneArt: React.FC<{
  scene: 'bahari' | 'warisan' | 'adat';
}> = ({ scene }) => {
  if (scene === 'bahari') {
    return (
      <svg viewBox="0 0 400 200" className="landing-art-svg" aria-hidden="true">
        <defs>
          <linearGradient id="bahari-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cffafe" />
            <stop offset="55%" stopColor="#99f6e4" />
            <stop offset="100%" stopColor="#0f766e" />
          </linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#bahari-sky)" />
        <circle cx="315" cy="52" r="28" fill="#fde68a" />
        <circle cx="315" cy="52" r="42" fill="#fde68a" opacity="0.28" />
        {/* Clouds */}
        <path
          d="M52 54 Q66 40 84 48 Q102 36 118 52 Q130 52 130 60 L50 60 Z"
          fill="#ffffff"
          opacity="0.7"
        />
        {/* Karst Islands */}
        <path
          d="M16 130 Q44 58 84 96 Q116 42 152 130 Z"
          fill="#134e3a"
        />
        <path
          d="M132 132 Q158 76 196 132 Z"
          fill="#176149"
        />
        <path
          d="M242 132 Q272 72 308 104 Q336 68 372 132 Z"
          fill="#0f4736"
        />
        {/* Turquoise Sea & Coral Accents */}
        <rect y="128" width="400" height="72" fill="#0d6e6e" />
        <path
          d="M0 146 Q100 135 200 146 T400 146 L400 200 L0 200 Z"
          fill="#0a4f52"
        />
        <path
          d="M46 156 Q120 149 195 156 M245 168 Q315 161 382 168"
          stroke="#a5f3fc"
          strokeOpacity="0.6"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        {/* Sailing Phinisi */}
        <g transform="translate(185, 92)">
          <path d="M0 32 L54 32 L44 41 L10 41 Z" fill="#fef3c7" />
          <path d="M24 32 L24 4 L48 27 Z" fill="#C7A45B" />
          <path d="M20 32 L20 10 L5 28 Z" fill="#f7f3e9" />
        </g>
      </svg>
    );
  }

  if (scene === 'warisan') {
    return (
      <svg viewBox="0 0 400 200" className="landing-art-svg" aria-hidden="true">
        <defs>
          <linearGradient id="warisan-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="60%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#warisan-sky)" />
        <circle cx="200" cy="76" r="46" fill="#ffffff" opacity="0.55" />
        <circle cx="200" cy="76" r="30" fill="#f59e0b" opacity="0.6" />
        {/* Misty Mountains */}
        <path
          d="M0 148 L88 76 L152 118 L244 64 L322 114 L400 72 L400 200 L0 200 Z"
          fill="#1b4d3e"
          opacity="0.82"
        />
        <path
          d="M0 164 Q120 138 240 158 T400 148 L400 200 L0 200 Z"
          fill="#11362b"
        />
        {/* Stepped Temple / Candi Silhouette */}
        <g fill="#26332d" transform="translate(116, 86)">
          <rect x="0" y="68" width="168" height="18" rx="4" />
          <rect x="20" y="50" width="128" height="20" rx="4" />
          <rect x="42" y="34" width="84" height="18" rx="4" />
          <path d="M68 34 L84 4 L100 34 Z" fill="#174C3C" />
          <circle cx="52" cy="28" r="8" fill="#174C3C" />
          <circle cx="116" cy="28" r="8" fill="#174C3C" />
          <circle cx="84" cy="2" r="5" fill="#C7A45B" />
        </g>
        {/* Golden Mist Band */}
        <ellipse cx="200" cy="176" rx="190" ry="14" fill="#fde68a" opacity="0.22" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 200" className="landing-art-svg" aria-hidden="true">
      <defs>
        <linearGradient id="adat-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ecfdf5" />
          <stop offset="65%" stopColor="#d1fae5" />
          <stop offset="100%" stopColor="#a7f3d0" />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill="url(#adat-sky)" />
      <circle cx="92" cy="54" r="28" fill="#C7A45B" opacity="0.8" />
      {/* Tropical Highlands */}
      <path
        d="M0 142 Q90 88 185 130 T400 112 L400 200 L0 200 Z"
        fill="#1e604c"
      />
      <path
        d="M0 165 Q140 135 280 165 T400 150 L400 200 L0 200 Z"
        fill="#123c2f"
      />
      {/* Traditional Tongkonan / Rumah Gadang Horn Roof */}
      <g transform="translate(155, 76)">
        <path
          d="M8 38 Q48 64 88 38 L78 16 Q48 44 18 16 Z"
          fill="#854d0e"
        />
        <path
          d="M2 30 Q48 56 94 30 L88 14 Q48 42 8 14 Z"
          fill="#C7A45B"
        />
        <rect x="26" y="46" width="44" height="34" rx="3" fill="#451a03" />
        <rect x="41" y="54" width="14" height="20" rx="2" fill="#fef3c7" />
        <rect x="20" y="78" width="56" height="8" rx="2" fill="#26332d" />
      </g>
      {/* Tropical Tree Canopies */}
      <circle cx="72" cy="144" r="34" fill="#15803d" opacity="0.92" />
      <circle cx="105" cy="156" r="26" fill="#166534" />
      <circle cx="322" cy="138" r="38" fill="#15803d" opacity="0.92" />
      <circle cx="290" cy="154" r="26" fill="#166534" />
    </svg>
  );
};

/**
 * Illustrated Top Artwork for the 4 Pillars Cards
 */
export const PillarIllustration: React.FC<{
  variant: 'globe' | 'qr' | 'video' | 'quest';
}> = ({ variant }) => {
  if (variant === 'globe') {
    return (
      <svg viewBox="0 0 360 130" className="pillar-art-svg" aria-hidden="true">
        <defs>
          <linearGradient id="p-globe-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e6f4ef" />
            <stop offset="100%" stopColor="#cfeae0" />
          </linearGradient>
        </defs>
        <rect width="360" height="130" fill="url(#p-globe-bg)" />
        {/* Stylized Globe Circle */}
        <circle cx="180" cy="76" r="56" fill="#0f4d57" />
        <circle cx="180" cy="76" r="56" fill="none" stroke="#C7A45B" strokeWidth="2.5" strokeDasharray="6 5" />
        {/* Archipelago silhouettes inside globe */}
        <path d="M138 64 L158 78 L153 84 L134 72 Z" fill="#3b8c66" />
        <path d="M162 84 L190 88 L188 94 L160 90 Z" fill="#46a377" />
        <path d="M168 58 L192 54 L194 74 L172 74 Z" fill="#3b8c66" />
        <path d="M202 64 L216 62 L212 82 L200 78 Z" fill="#46a377" />
        <path d="M218 68 L234 74 L232 90 L216 84 Z" fill="#3b8c66" />
        {/* Floating Pin Callouts */}
        <g transform="translate(95, 34)">
          <rect width="74" height="22" rx="11" fill="#174C3C" />
          <circle cx="12" cy="11" r="4" fill="#C7A45B" />
          <rect x="22" y="8" width="40" height="6" rx="3" fill="#F7F3E9" />
        </g>
        <g transform="translate(215, 22)">
          <rect width="78" height="22" rx="11" fill="#FFFFFF" stroke="#174C3C" strokeWidth="1.5" />
          <circle cx="12" cy="11" r="4" fill="#C7A45B" />
          <rect x="22" y="8" width="44" height="6" rx="3" fill="#174C3C" />
        </g>
      </svg>
    );
  }

  if (variant === 'qr') {
    return (
      <svg viewBox="0 0 360 130" className="pillar-art-svg" aria-hidden="true">
        <defs>
          <linearGradient id="p-qr-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fcf7eb" />
            <stop offset="100%" stopColor="#f3e5c3" />
          </linearGradient>
        </defs>
        <rect width="360" height="130" fill="url(#p-qr-bg)" />
        {/* Botanical Palms */}
        <circle cx="75" cy="115" r="36" fill="#174C3C" opacity="0.18" />
        <circle cx="288" cy="115" r="40" fill="#174C3C" opacity="0.15" />
        {/* QR Plinth Card */}
        <rect x="136" y="18" width="88" height="94" rx="10" fill="#FFFFFF" stroke="#174C3C" strokeWidth="2.5" />
        <g fill="#174C3C" transform="translate(151, 31)">
          <rect x="0" y="0" width="20" height="20" rx="3" fill="none" stroke="#174C3C" strokeWidth="4" />
          <rect x="6" y="6" width="8" height="8" />
          <rect x="38" y="0" width="20" height="20" rx="3" fill="none" stroke="#174C3C" strokeWidth="4" />
          <rect x="44" y="6" width="8" height="8" />
          <rect x="0" y="38" width="20" height="20" rx="3" fill="none" stroke="#174C3C" strokeWidth="4" />
          <rect x="6" y="44" width="8" height="8" />
          <rect x="27" y="14" width="6" height="6" />
          <rect x="26" y="28" width="10" height="10" fill="#C7A45B" />
          <rect x="42" y="32" width="12" height="6" />
          <rect x="28" y="46" width="14" height="10" />
          <rect x="48" y="44" width="10" height="14" />
        </g>
        {/* Gold Scan Line */}
        <line x1="126" y1="65" x2="234" y2="65" stroke="#C7A45B" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === 'video') {
    return (
      <svg viewBox="0 0 360 130" className="pillar-art-svg" aria-hidden="true">
        <defs>
          <linearGradient id="p-vid-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#134e3a" />
            <stop offset="100%" stopColor="#0b2f24" />
          </linearGradient>
        </defs>
        <rect width="360" height="130" fill="url(#p-vid-bg)" />
        {/* Stylized Coastal Frame */}
        <rect x="70" y="14" width="220" height="102" rx="12" fill="#0f5c63" stroke="#C7A45B" strokeWidth="2" />
        <path d="M70 84 Q120 56 175 78 T290 72 L290 116 L70 116 Z" fill="#174C3C" />
        <circle cx="242" cy="40" r="14" fill="#fde68a" opacity="0.85" />
        {/* Glowing Play Button */}
        <circle cx="180" cy="65" r="22" fill="#C7A45B" />
        <polygon points="174,54 193,65 174,76" fill="#174C3C" />
        {/* Acoustic Wave Badges */}
        <path d="M36 52 Q48 65 36 78 M324 52 Q312 65 324 78" stroke="#fde68a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 130" className="pillar-art-svg" aria-hidden="true">
      <defs>
        <linearGradient id="p-quest-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef9ec" />
          <stop offset="100%" stopColor="#e8f3ee" />
        </linearGradient>
      </defs>
      <rect width="360" height="130" fill="url(#p-quest-bg)" />
      {/* Dotted Treasure Quest Route */}
      <path
        d="M52 88 Q125 32 180 68 T310 46"
        fill="none"
        stroke="#174C3C"
        strokeWidth="2.8"
        strokeDasharray="6 6"
      />
      <circle cx="52" cy="88" r="8" fill="#174C3C" />
      <circle cx="310" cy="46" r="8" fill="#C7A45B" stroke="#174C3C" strokeWidth="2" />
      {/* Central Trophy Shield Medallion */}
      <g transform="translate(148, 28)">
        <path
          d="M32 0 L62 12 V38 C62 56 32 72 32 72 C32 72 2 56 2 38 V12 Z"
          fill="#174C3C"
          stroke="#C7A45B"
          strokeWidth="3"
        />
        <polygon
          points="32,16 37,27 49,28 40,36 42,48 32,42 22,48 24,36 15,28 27,27"
          fill="#C7A45B"
        />
      </g>
    </svg>
  );
};

/**
 * Illustrated Cultural Header Art for Event Cards (Landing, Events & Event Detail)
 */
export const EventVisualBanner: React.FC<{
  category: string;
  index: number;
  regionLabel?: string;
}> = ({ category, index, regionLabel }) => {
  const uid = useId();
  const gradId = `ev-grad-${uid.replace(/:/g, '')}`;
  const lower = category.toLowerCase();
  const isNatureOrSport =
    lower.includes('alam') || lower.includes('olahraga') || lower.includes('bahari');
  const isMarketOrFood = lower.includes('kuliner') || lower.includes('pameran');

  const palettes = [
    ['#174C3C', '#2b7a62'],
    ['#0f4f5c', '#1e6e7d'],
    ['#583112', '#b45309'],
    ['#1d4f49', '#0d9488'],
  ];
  const [skyStart, skyEnd] = palettes[index % palettes.length];

  return (
    <svg viewBox="0 0 360 110" className="event-art-svg" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={skyStart} />
          <stop offset="100%" stopColor={skyEnd} />
        </linearGradient>
      </defs>
      <rect width="360" height="110" fill={`url(#${gradId})`} />

      {/* Warm Moon / Sun Backdrop */}
      <circle cx="292" cy="40" r="24" fill="#fde68a" opacity="0.22" />
      <circle cx="292" cy="40" r="14" fill="#fde68a" opacity="0.72" />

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
