import React from 'react';
import type { RegionId } from '../types/models';

export type FaunaSpecies =
  | 'komodo'
  | 'cenderawasih'
  | 'orangutan'
  | 'harimau'
  | 'penyu'
  | 'jalak';

export const FAUNA_LABELS: Record<FaunaSpecies, string> = {
  komodo: 'Komodo NTT',
  cenderawasih: 'Cenderawasih Papua',
  orangutan: 'Orangutan Kalimantan',
  harimau: 'Harimau Sumatera',
  penyu: 'Penyu Laut Nusantara',
  jalak: 'Jalak Bali',
};

export function getRegionFauna(regionId?: RegionId): FaunaSpecies {
  switch (regionId) {
    case 'sumatera':
      return 'harimau';
    case 'jawa':
      return 'jalak';
    case 'kalimantan':
      return 'orangutan';
    case 'sulawesi':
      return 'penyu';
    case 'bali-nusa-tenggara':
      return 'komodo';
    case 'maluku-papua':
      return 'cenderawasih';
    default:
      return 'cenderawasih';
  }
}

interface PixelFaunaIconProps {
  species: FaunaSpecies;
  size?: number;
  className?: string;
  animate?: boolean;
}

/**
 * Handcrafted 16x16 integer pixel-grid Nusantara fauna sprite icons styled to match DESIGN.md.
 */
export const PixelFaunaIcon: React.FC<PixelFaunaIconProps> = ({
  species,
  size = 36,
  className = '',
  animate = true,
}) => {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={`pixel-fauna-svg ${animate ? 'is-bobbing' : ''} ${className}`.trim()}
      aria-hidden="true"
    >
      {species === 'komodo' && (
        <g>
          {/* Tail & Back */}
          <rect x="1" y="9" width="2" height="2" fill="#16120F" />
          <rect x="2" y="8" width="2" height="2" fill="#17A67C" />
          <rect x="3" y="6" width="7" height="5" fill="#16120F" />
          <rect x="4" y="7" width="6" height="3" fill="#17A67C" />
          {/* Yellow Dorsal Spots */}
          <rect x="5" y="7" width="1" height="1" fill="#FFC93C" />
          <rect x="7" y="7" width="1" height="1" fill="#FFC93C" />
          {/* Head & Snout */}
          <rect x="9" y="5" width="5" height="4" fill="#16120F" />
          <rect x="10" y="6" width="3" height="2" fill="#17A67C" />
          <rect x="11" y="6" width="1" height="1" fill="#16120F" />
          {/* Coral Forked Tongue */}
          <rect x="14" y="7" width="1" height="1" fill="#F6633F" />
          <rect x="15" y="6" width="1" height="1" fill="#F6633F" />
          <rect x="15" y="8" width="1" height="1" fill="#F6633F" />
          {/* Legs */}
          <rect x="4" y="11" width="2" height="2" fill="#16120F" />
          <rect x="8" y="11" width="2" height="2" fill="#16120F" />
        </g>
      )}

      {species === 'cenderawasih' && (
        <g>
          {/* Flowing Golden Plumes */}
          <rect x="1" y="10" width="3" height="1" fill="#FFC93C" />
          <rect x="2" y="9" width="3" height="1" fill="#F28B3A" />
          <rect x="2" y="11" width="2" height="1" fill="#FFC93C" />
          {/* Body & Wing */}
          <rect x="4" y="6" width="6" height="5" fill="#16120F" />
          <rect x="5" y="7" width="4" height="3" fill="#F6633F" />
          <rect x="6" y="8" width="2" height="2" fill="#17A67C" />
          {/* Yellow Crown & Head */}
          <rect x="8" y="3" width="5" height="5" fill="#16120F" />
          <rect x="9" y="4" width="3" height="3" fill="#FFC93C" />
          <rect x="11" y="5" width="1" height="1" fill="#16120F" />
          {/* Coral Beak & Feet */}
          <rect x="13" y="5" width="2" height="2" fill="#F6633F" />
          <rect x="6" y="11" width="1" height="2" fill="#16120F" />
          <rect x="8" y="11" width="1" height="2" fill="#16120F" />
        </g>
      )}

      {species === 'orangutan' && (
        <g>
          {/* Fluffy Tangerine Fur Outline */}
          <rect x="4" y="2" width="8" height="2" fill="#16120F" />
          <rect x="3" y="4" width="10" height="8" fill="#16120F" />
          <rect x="5" y="3" width="6" height="2" fill="#F28B3A" />
          <rect x="4" y="4" width="8" height="7" fill="#F6633F" />
          {/* Cheek Pads */}
          <rect x="4" y="6" width="1" height="3" fill="#F28B3A" />
          <rect x="11" y="6" width="1" height="3" fill="#F28B3A" />
          {/* Cream Face */}
          <rect x="5" y="5" width="6" height="5" fill="#FDF6E7" />
          <rect x="6" y="6" width="1" height="1" fill="#16120F" />
          <rect x="9" y="6" width="1" height="1" fill="#16120F" />
          <rect x="7" y="8" width="2" height="1" fill="#16120F" />
          {/* Ears & Arms */}
          <rect x="2" y="5" width="1" height="2" fill="#16120F" />
          <rect x="13" y="5" width="1" height="2" fill="#16120F" />
          <rect x="4" y="12" width="3" height="2" fill="#16120F" />
          <rect x="9" y="12" width="3" height="2" fill="#16120F" />
        </g>
      )}

      {species === 'harimau' && (
        <g>
          {/* Ears */}
          <rect x="3" y="2" width="3" height="3" fill="#16120F" />
          <rect x="10" y="2" width="3" height="3" fill="#16120F" />
          <rect x="4" y="3" width="1" height="1" fill="#FFC93C" />
          <rect x="11" y="3" width="1" height="1" fill="#FFC93C" />
          {/* Head */}
          <rect x="3" y="4" width="10" height="8" fill="#16120F" />
          <rect x="4" y="5" width="8" height="6" fill="#F28B3A" />
          {/* Stripes */}
          <rect x="7" y="5" width="2" height="1" fill="#16120F" />
          <rect x="4" y="7" width="1" height="1" fill="#16120F" />
          <rect x="11" y="7" width="1" height="1" fill="#16120F" />
          {/* Cream Muzzle, Eyes & Coral Nose */}
          <rect x="6" y="6" width="1" height="1" fill="#16120F" />
          <rect x="9" y="6" width="1" height="1" fill="#16120F" />
          <rect x="5" y="8" width="6" height="3" fill="#FFFBF2" />
          <rect x="7" y="8" width="2" height="1" fill="#F6633F" />
          <rect x="7" y="10" width="2" height="1" fill="#16120F" />
        </g>
      )}

      {species === 'penyu' && (
        <g>
          {/* Flippers */}
          <rect x="4" y="3" width="2" height="2" fill="#17A67C" stroke="#16120F" strokeWidth="0.4" />
          <rect x="10" y="3" width="2" height="2" fill="#17A67C" />
          <rect x="4" y="11" width="2" height="2" fill="#17A67C" />
          <rect x="10" y="11" width="2" height="2" fill="#17A67C" />
          {/* Head */}
          <rect x="12" y="6" width="3" height="4" fill="#16120F" />
          <rect x="12" y="7" width="2" height="2" fill="#17A67C" />
          <rect x="13" y="7" width="1" height="1" fill="#16120F" />
          {/* Patterned Shell */}
          <rect x="3" y="5" width="9" height="6" fill="#16120F" />
          <rect x="4" y="6" width="7" height="4" fill="#FFC93C" />
          <rect x="6" y="7" width="3" height="2" fill="#F6633F" />
          <rect x="5" y="6" width="1" height="1" fill="#17A67C" />
          <rect x="9" y="6" width="1" height="1" fill="#17A67C" />
          {/* Tail */}
          <rect x="1" y="7" width="2" height="2" fill="#16120F" />
        </g>
      )}

      {species === 'jalak' && (
        <g>
          {/* Golden Crest */}
          <rect x="4" y="2" width="4" height="2" fill="#FFC93C" />
          <rect x="5" y="3" width="3" height="1" fill="#16120F" />
          {/* Cream Body */}
          <rect x="3" y="4" width="8" height="7" fill="#16120F" />
          <rect x="4" y="5" width="6" height="5" fill="#FFFBF2" />
          {/* Signature Blue Eye Mask */}
          <rect x="8" y="5" width="3" height="2" fill="#2B45C8" />
          <rect x="9" y="5" width="1" height="1" fill="#16120F" />
          {/* Tail & Wing */}
          <rect x="1" y="8" width="2" height="2" fill="#16120F" />
          <rect x="5" y="7" width="3" height="2" fill="#FFC93C" />
          {/* Coral Beak & Feet */}
          <rect x="11" y="6" width="3" height="2" fill="#F6633F" />
          <rect x="6" y="11" width="1" height="2" fill="#FFC93C" />
          <rect x="8" y="11" width="1" height="2" fill="#FFC93C" />
        </g>
      )}
    </svg>
  );
};

interface PixelFaunaDecorProps {
  species: FaunaSpecies[];
  label?: string;
}

/**
 * Playful retro sticker cluster of Indonesian pixel fauna + seasonal leaves/stars
 */
export const PixelFaunaStrip: React.FC<PixelFaunaDecorProps> = ({
  species,
  label,
}) => (
  <div className="pixel-fauna-decor" aria-hidden="true">
    <div className="pixel-fauna-cluster">
      {species.map((sp) => (
        <span key={sp} className="pixel-fauna-chip" title={FAUNA_LABELS[sp]}>
          <PixelFaunaIcon species={sp} size={28} />
        </span>
      ))}
    </div>
    {label && <span className="pixel-fauna-caption">{label}</span>}
  </div>
);
