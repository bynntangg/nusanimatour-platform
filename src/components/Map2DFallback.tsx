import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, RotateCcw } from 'lucide-react';
import type { Destination, RegionId, RegionInfo } from '../types/models';

interface Map2DFallbackProps {
  regions: RegionInfo[];
  destinations: Destination[];
  selectedRegionId: RegionId | 'all';
  webglUnavailableReason?: boolean;
  onSelectDestination: (dest: Destination) => void;
  onResetMap: () => void;
}

const LON_MIN = 94;
const LON_MAX = 142;
const LAT_MAX = 6.8;
const LAT_MIN = -11.5;

function project2D(lat: number, lon: number): { x: number; y: number } {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * 940 + 30;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * 380 + 30;
  return { x, y };
}

export const Map2DFallback: React.FC<Map2DFallbackProps> = ({
  destinations,
  selectedRegionId,
  webglUnavailableReason,
  onSelectDestination,
  onResetMap,
}) => {
  const visibleDestinations = useMemo(
    () =>
      selectedRegionId === 'all'
        ? destinations
        : destinations.filter((d) => d.regionId === selectedRegionId),
    [destinations, selectedRegionId],
  );

  // Staggered label offsets in 2D SVG coordinates so all 30 destination names are directly visible
  const plotted = useMemo(
    () =>
      visibleDestinations.map((dest, idx) => {
        const { x, y } = project2D(dest.latitude, dest.longitude);
        const dy = idx % 2 === 0 ? -16 : 18;
        const dx = (idx % 3) * 6 - 6;
        return {
          dest,
          mx: x,
          my: y,
          lx: Math.max(55, Math.min(945, x + dx)),
          ly: Math.max(22, Math.min(418, y + dy)),
        };
      }),
    [visibleDestinations],
  );

  return (
    <div className="map-2d-shell" role="region" aria-label="Peta Kepulauan Indonesia 2D">
      {webglUnavailableReason && (
        <div className="notice-banner notice-info" style={{ marginBottom: '0.75rem' }}>
          <span>
            Perangkat atau browser menjalankan mode <strong>Alternatif Peta 2D</strong>{' '}
            untuk menjaga performa dan aksesibilitas setara tanpa WebGL.
          </span>
        </div>
      )}

      <div className="row-between" style={{ marginBottom: '0.65rem' }}>
        <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#174C3C' }}>
          Menampilkan {visibleDestinations.length} marker & nama destinasi langsung
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onResetMap}
        >
          <RotateCcw size={15} aria-hidden="true" />
          Kembali ke Peta Indonesia
        </button>
      </div>

      <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
        <svg
          viewBox="0 0 1000 440"
          role="img"
          aria-label="Peta interaktif 30 destinasi Indonesia"
          style={{
            width: '100%',
            height: 'auto',
            borderRadius: '14px',
            background: 'linear-gradient(180deg, #dff1f6 0%, #c6e5ee 100%)',
            border: '1px solid var(--border-color)',
          }}
        >
          <path
            d="M0 165 H1000 M0 285 H1000 M250 0 V440 M520 0 V440 M790 0 V440"
            stroke="rgba(23, 76, 60, 0.1)"
            strokeDasharray="6 6"
          />

          {/* Landmasses */}
          <path d="M35 65 L95 95 L165 170 L245 245 L220 260 L130 185 L52 105 Z" fill="#9bcbb0" stroke="#174c3c" strokeWidth="1.8" />
          <path d="M245 272 L320 282 L400 298 L442 306 L435 324 L340 314 L252 292 Z" fill="#b6d7a8" stroke="#174c3c" strokeWidth="1.8" />
          <path d="M325 120 L425 88 L505 94 L518 155 L475 225 L368 215 L335 165 Z" fill="#92c7a4" stroke="#174c3c" strokeWidth="1.8" />
          <path d="M542 155 L580 130 L655 125 L635 152 L585 170 L615 215 L635 255 L590 255 L560 222 L542 262 L532 210 Z" fill="#a8d5e2" stroke="#174c3c" strokeWidth="1.8" />
          <path d="M452 318 L515 322 L575 325 L645 322 L645 340 L560 348 L452 332 Z" fill="#d9c6e8" stroke="#174c3c" strokeWidth="1.8" />
          <path d="M690 145 L735 150 L732 225 L688 222 Z M758 168 L835 192 L945 208 L952 335 L885 322 L820 272 L772 232 Z" fill="#f2b8c0" stroke="#174c3c" strokeWidth="1.8" />

          {/* Leader lines + clickable markers & direct destination labels */}
          {plotted.map(({ dest, mx, my, lx, ly }) => (
            <g key={dest.slug}>
              <line
                x1={mx}
                y1={my}
                x2={lx}
                y2={ly}
                stroke="#174C3C"
                strokeWidth="1"
                opacity="0.5"
              />
              <circle
                cx={mx}
                cy={my}
                r="6"
                fill="#C7A45B"
                stroke="#174C3C"
                strokeWidth="2"
                role="button"
                tabIndex={0}
                aria-label={`Marker ${dest.name}`}
                onClick={() => onSelectDestination(dest)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectDestination(dest);
                  }
                }}
                style={{ cursor: 'pointer' }}
              />
              <Link to={`/destinasi/${dest.slug}?source=map`}>
                <text
                  x={lx}
                  y={ly}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill="#174C3C"
                  style={{ cursor: 'pointer' }}
                >
                  {dest.name}
                </text>
              </Link>
            </g>
          ))}
        </svg>
      </div>

      <p
        style={{
          margin: '0.65rem 0 0',
          fontSize: '0.84rem',
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
        }}
      >
        <MapPin size={15} aria-hidden="true" />
        Klik marker atau nama destinasi langsung pada peta (atau daftar di samping/bawah)
        untuk membuka detail destinasi dan video pembuka.
      </p>
    </div>
  );
};
