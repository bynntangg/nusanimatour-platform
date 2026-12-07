import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, RotateCcw } from 'lucide-react';
import type { Destination, RegionId, RegionInfo } from '../types/models';
import { REGION_COASTS, REGION_FILL_COLORS } from '../utils/indonesiaGeo';

interface Map2DFallbackProps {
  regions: RegionInfo[];
  destinations: Destination[];
  selectedRegionId: RegionId | 'all';
  webglUnavailableReason?: boolean;
  onSelectDestination: (dest: Destination) => void;
  onResetMap: () => void;
}

const LON_MIN = 93.5;
const LON_MAX = 142.5;
const LAT_MAX = 6.8;
const LAT_MIN = -11.5;

const SVG_W = 1120;
const SVG_H = 560;
const PAD_X = 48;
const ARCH_Y_TOP = 152;
const ARCH_Y_HEIGHT = 248;

function project2D(lat: number, lon: number): { x: number; y: number } {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * (SVG_W - PAD_X * 2) + PAD_X;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * ARCH_Y_HEIGHT + ARCH_Y_TOP;
  return { x, y };
}

interface Box2D {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function overlaps2D(a: Box2D, b: Box2D): boolean {
  return !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);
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

  const islandPaths = useMemo(() => {
    const items: { id: string; fill: string; d: string }[] = [];
    (Object.keys(REGION_COASTS) as RegionId[]).forEach((regionId) => {
      const cfg = REGION_COASTS[regionId];
      const fill = REGION_FILL_COLORS[regionId] ?? '#92c7a4';
      cfg.polys.forEach((poly, idx) => {
        const d =
          poly
            .map(([lat, lon], pIdx) => {
              const pt = project2D(lat, lon);
              return `${pIdx === 0 ? 'M' : 'L'}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
            })
            .join(' ') + ' Z';
        items.push({ id: `${regionId}-${idx}`, fill, d });
      });
    });
    return items;
  }, []);

  // Ocean-rim collision-avoidance label solver so names radiate above/below without covering islands
  const plotted = useMemo(() => {
    const raw = visibleDestinations.map((dest) => {
      const pt = project2D(dest.latitude, dest.longitude);
      return { dest, mx: pt.x, my: pt.y };
    });
    const avgY =
      raw.length > 0
        ? raw.reduce((sum, item) => sum + item.my, 0) / raw.length
        : SVG_H / 2;

    const placedBoxes: Box2D[] = raw.map(({ mx, my }) => ({
      x1: mx - 12,
      y1: my - 10,
      x2: mx + 12,
      y2: my + 10,
    }));

    const northCandidates: [number, number][] = [
      [0, -48],
      [55, -52],
      [-55, -52],
      [0, -78],
      [95, -72],
      [-95, -72],
      [35, -108],
      [-35, -108],
      [0, -134],
      [130, -56],
      [-130, -56],
      [90, -130],
      [-90, -130],
    ];

    const southCandidates: [number, number][] = [
      [0, 50],
      [55, 54],
      [-55, 54],
      [0, 80],
      [95, 74],
      [-95, 74],
      [35, 110],
      [-35, 110],
      [0, 136],
      [130, 58],
      [-130, 58],
      [90, 132],
      [-90, 132],
    ];

    const sorted = [...raw].sort((a, b) => a.mx - b.mx);

    return sorted.map(({ dest, mx, my }) => {
      const pillW = Math.max(76, dest.name.length * 6.1 + 18);
      const pillH = 20;
      const isNorth = my <= avgY;
      const candidates = isNorth ? northCandidates : southCandidates;

      let lx = mx;
      let ly = my + (isNorth ? -50 : 50);
      let placed: Box2D | null = null;

      for (const [dx, dy] of candidates) {
        const cx = Math.max(pillW / 2 + 12, Math.min(SVG_W - pillW / 2 - 12, mx + dx));
        const cy = Math.max(24, Math.min(SVG_H - 22, my + dy));
        const box: Box2D = {
          x1: cx - pillW / 2 - 4,
          y1: cy - pillH / 2 - 4,
          x2: cx + pillW / 2 + 4,
          y2: cy + pillH / 2 + 4,
        };
        if (!placedBoxes.some((b) => overlaps2D(box, b))) {
          lx = cx;
          ly = cy;
          placed = box;
          break;
        }
      }

      if (!placed) {
        const dir = isNorth ? -1 : 1;
        outer: for (let step = 42; step <= 230; step += 22) {
          for (const sx of [0, 72, -72, 144, -144]) {
            const cx = Math.max(pillW / 2 + 12, Math.min(SVG_W - pillW / 2 - 12, mx + sx));
            const cy = Math.max(24, Math.min(SVG_H - 22, my + dir * step));
            const box: Box2D = {
              x1: cx - pillW / 2 - 3,
              y1: cy - pillH / 2 - 3,
              x2: cx + pillW / 2 + 3,
              y2: cy + pillH / 2 + 3,
            };
            if (!placedBoxes.some((b) => overlaps2D(box, b))) {
              lx = cx;
              ly = cy;
              placed = box;
              break outer;
            }
          }
        }
      }

      if (!placed) {
        lx = Math.max(pillW / 2 + 12, Math.min(SVG_W - pillW / 2 - 12, lx));
        ly = Math.max(24, Math.min(SVG_H - 22, ly));
        placed = {
          x1: lx - pillW / 2 - 3,
          y1: ly - pillH / 2 - 3,
          x2: lx + pillW / 2 + 3,
          y2: ly + pillH / 2 + 3,
        };
      }

      placedBoxes.push(placed);
      return { dest, mx, my, lx, ly, pillW, pillH };
    });
  }, [visibleDestinations]);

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
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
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
            d={`M0 140 H${SVG_W} M0 280 H${SVG_W} M0 420 H${SVG_W} M280 0 V${SVG_H} M560 0 V${SVG_H} M840 0 V${SVG_H}`}
            stroke="rgba(23, 76, 60, 0.1)"
            strokeDasharray="6 6"
          />

          {/* Detailed Indonesian Islands */}
          {islandPaths.map((poly) => (
            <path
              key={poly.id}
              d={poly.d}
              fill={poly.fill}
              stroke="#174c3c"
              strokeWidth="1.8"
              strokeLinejoin="round"
              opacity="0.92"
            />
          ))}

          {/* Leader lines connecting ocean-rim labels to island markers */}
          {plotted.map(({ dest, mx, my, lx, ly }) => (
            <line
              key={`line-${dest.slug}`}
              x1={mx}
              y1={my}
              x2={lx}
              y2={ly}
              stroke="#174C3C"
              strokeWidth="1.1"
              strokeDasharray="3 2"
              opacity="0.58"
            />
          ))}

          {/* Island Markers */}
          {plotted.map(({ dest, mx, my }) => (
            <circle
              key={`dot-${dest.slug}`}
              cx={mx}
              cy={my}
              r="5.5"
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
          ))}

          {/* Outward Non-Overlapping Label Pills */}
          {plotted.map(({ dest, lx, ly, pillW, pillH }) => (
            <Link key={`lbl-${dest.slug}`} to={`/destinasi/${dest.slug}?source=map`}>
              <rect
                x={lx - pillW / 2}
                y={ly - pillH / 2}
                width={pillW}
                height={pillH}
                rx="10"
                fill="rgba(255, 255, 255, 0.94)"
                stroke="#174C3C"
                strokeWidth="1.2"
              />
              <text
                x={lx}
                y={ly + 3.5}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#174C3C"
                style={{ cursor: 'pointer' }}
              >
                {dest.name}
              </text>
            </Link>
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
