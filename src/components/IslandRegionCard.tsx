import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import type { Destination, RegionId, RegionInfo } from '../types/models';

interface IslandRegionCardProps {
  region: RegionInfo;
  destinations: Destination[];
}

interface CoastConfig {
  bounds: { minLat: number; maxLat: number; minLon: number; maxLon: number };
  yBias?: number;
  seaLines?: [[number, number], [number, number]][];
  polys: [number, number][][];
}

const REGION_COASTS: Record<RegionId, CoastConfig> = {
  sumatera: {
    bounds: { minLat: -6.2, maxLat: 6.15, minLon: 94.7, maxLon: 108.5 },
    polys: [
      // Pulau Sumatera utama
      [
        [5.65, 95.3],
        [5.25, 97.25],
        [4.15, 98.35],
        [3.3, 99.55],
        [2.1, 100.75],
        [1.4, 102.25],
        [0.45, 103.45],
        [-0.9, 104.45],
        [-2.1, 105.05],
        [-3.3, 105.9],
        [-4.55, 105.95],
        [-5.82, 105.72],
        [-5.88, 105.12],
        [-5.5, 104.52],
        [-5.1, 103.82],
        [-4.1, 102.32],
        [-3.0, 101.4],
        [-1.55, 100.42],
        [-0.2, 99.8],
        [1.2, 98.8],
        [2.7, 97.6],
        [3.85, 96.4],
        [4.95, 95.4],
        [5.55, 95.2],
      ],
      // Pulau Weh
      [
        [5.96, 95.22],
        [5.96, 95.43],
        [5.78, 95.39],
        [5.81, 95.24],
      ],
      // Pulau Nias
      [
        [1.56, 97.14],
        [1.46, 97.68],
        [0.64, 97.92],
        [0.54, 97.35],
      ],
      // Pulau Siberut
      [
        [-0.9, 98.65],
        [-1.1, 99.18],
        [-1.76, 99.3],
        [-1.56, 98.62],
      ],
      // Pulau Bangka
      [
        [-1.48, 105.3],
        [-1.58, 106.08],
        [-2.48, 106.52],
        [-3.02, 106.32],
        [-2.5, 105.75],
        [-2.0, 105.15],
      ],
      // Pulau Belitung
      [
        [-2.46, 107.45],
        [-2.54, 108.16],
        [-3.22, 108.14],
        [-3.18, 107.48],
      ],
    ],
  },
  jawa: {
    bounds: { minLat: -9.05, maxLat: -5.3, minLon: 105.0, maxLon: 114.8 },
    yBias: 1.32,
    polys: [
      // Pulau Jawa utama
      [
        [-6.05, 105.85],
        [-6.12, 106.8],
        [-6.25, 107.8],
        [-6.74, 108.6],
        [-6.84, 109.6],
        [-6.94, 110.4],
        [-6.44, 110.92],
        [-6.8, 111.72],
        [-6.94, 112.62],
        [-7.24, 112.86],
        [-7.65, 113.2],
        [-7.72, 114.12],
        [-7.88, 114.46],
        [-8.55, 114.36],
        [-8.76, 113.95],
        [-8.38, 113.1],
        [-8.32, 111.9],
        [-8.22, 110.9],
        [-7.95, 109.9],
        [-7.75, 108.8],
        [-7.68, 107.7],
        [-7.35, 106.4],
        [-6.88, 105.25],
        [-6.65, 105.2],
        [-6.35, 105.75],
      ],
      // Pulau Madura
      [
        [-6.88, 112.7],
        [-6.88, 114.1],
        [-7.18, 114.08],
        [-7.16, 112.72],
      ],
      // Kepulauan Seribu
      [
        [-5.52, 106.44],
        [-5.56, 106.66],
        [-5.82, 106.62],
        [-5.78, 106.44],
      ],
    ],
  },
  kalimantan: {
    bounds: { minLat: -4.45, maxLat: 4.75, minLon: 108.6, maxLon: 119.3 },
    polys: [
      // Pulau Kalimantan
      [
        [1.95, 109.1],
        [1.6, 110.6],
        [2.4, 111.8],
        [3.4, 113.6],
        [4.5, 115.2],
        [4.35, 117.7],
        [3.2, 117.85],
        [2.1, 118.1],
        [1.1, 118.95],
        [0.8, 117.9],
        [-0.3, 117.5],
        [-1.35, 116.8],
        [-2.5, 116.5],
        [-3.6, 115.95],
        [-4.15, 114.7],
        [-3.4, 114.2],
        [-3.25, 113.1],
        [-3.55, 111.7],
        [-3.05, 110.1],
        [-1.6, 109.85],
        [-0.4, 109.2],
        [0.95, 108.85],
      ],
      // Pulau Laut
      [
        [-3.25, 116.0],
        [-3.3, 116.32],
        [-4.05, 116.25],
        [-3.98, 115.96],
      ],
      // Gugusan Derawan
      [
        [2.42, 118.2],
        [2.45, 118.62],
        [2.05, 118.65],
        [2.02, 118.2],
      ],
    ],
  },
  sulawesi: {
    bounds: { minLat: -5.9, maxLat: 2.1, minLon: 118.5, maxLon: 125.6 },
    polys: [
      // Empat Semenanjung Sulawesi
      [
        [-1.3, 119.3],
        [-0.1, 119.8],
        [1.1, 120.7],
        [1.3, 122.2],
        [1.65, 124.2],
        [1.82, 125.15],
        [1.15, 125.05],
        [0.6, 124.1],
        [0.4, 122.7],
        [0.35, 121.1],
        [-0.6, 120.1],
        [-1.4, 120.75],
        [-1.1, 121.9],
        [-0.85, 123.3],
        [-1.2, 123.5],
        [-1.75, 122.3],
        [-2.2, 121.6],
        [-2.85, 122.35],
        [-3.85, 122.85],
        [-4.75, 122.75],
        [-4.9, 122.15],
        [-4.3, 121.6],
        [-3.55, 121.35],
        [-2.8, 121.05],
        [-3.1, 120.4],
        [-4.0, 120.38],
        [-5.35, 120.42],
        [-5.65, 119.85],
        [-5.45, 119.3],
        [-4.45, 119.55],
        [-3.55, 119.45],
        [-3.4, 118.85],
        [-2.6, 118.95],
        [-1.8, 119.25],
      ],
      // Kepulauan Togean
      [
        [-0.25, 121.7],
        [-0.25, 122.3],
        [-0.55, 122.25],
        [-0.52, 121.68],
      ],
      // Pulau Buton & Muna
      [
        [-4.65, 122.8],
        [-4.75, 123.25],
        [-5.5, 123.05],
        [-5.45, 122.6],
      ],
      // Kepulauan Wakatobi
      [
        [-5.25, 123.45],
        [-5.35, 123.85],
        [-5.68, 123.72],
        [-5.6, 123.4],
      ],
      // Pulau Peleng / Banggai
      [
        [-1.25, 122.95],
        [-1.35, 123.55],
        [-1.7, 123.4],
        [-1.62, 122.85],
      ],
    ],
  },
  'bali-nusa-tenggara': {
    bounds: { minLat: -10.85, maxLat: -7.9, minLon: 114.25, maxLon: 125.4 },
    yBias: 1.5,
    seaLines: [
      [
        [-8.6, 115.6],
        [-8.55, 116.1],
      ],
      [
        [-8.55, 116.7],
        [-8.55, 119.4],
      ],
      [
        [-8.6, 119.6],
        [-8.55, 121.8],
      ],
      [
        [-8.65, 122.9],
        [-9.7, 123.8],
      ],
    ],
    polys: [
      // Bali
      [
        [-8.1, 114.45],
        [-8.08, 115.35],
        [-8.42, 115.7],
        [-8.84, 115.22],
        [-8.84, 115.05],
        [-8.48, 114.6],
      ],
      // Nusa Penida
      [
        [-8.66, 115.46],
        [-8.72, 115.66],
        [-8.84, 115.58],
        [-8.78, 115.44],
      ],
      // Lombok
      [
        [-8.22, 116.05],
        [-8.25, 116.72],
        [-8.86, 116.65],
        [-8.92, 116.02],
      ],
      // Sumbawa
      [
        [-8.3, 116.8],
        [-8.18, 118.05],
        [-8.22, 119.05],
        [-8.95, 119.05],
        [-9.02, 117.75],
        [-8.95, 116.78],
      ],
      // Komodo
      [
        [-8.42, 119.38],
        [-8.45, 119.62],
        [-8.72, 119.55],
        [-8.68, 119.36],
      ],
      // Flores
      [
        [-8.3, 119.85],
        [-8.42, 121.3],
        [-8.32, 122.4],
        [-8.15, 123.0],
        [-8.6, 123.02],
        [-8.88, 121.7],
        [-8.85, 120.0],
      ],
      // Sumba
      [
        [-9.35, 119.0],
        [-9.65, 120.5],
        [-10.32, 120.75],
        [-10.22, 119.75],
        [-9.75, 118.98],
      ],
      // Timor Barat
      [
        [-9.0, 124.2],
        [-9.15, 125.1],
        [-9.75, 124.9],
        [-10.32, 123.6],
        [-10.12, 123.42],
        [-9.5, 123.8],
      ],
    ],
  },
  'maluku-papua': {
    bounds: { minLat: -9.2, maxLat: 2.35, minLon: 125.75, maxLon: 141.2 },
    seaLines: [
      [
        [-3.2, 129.4],
        [-1.3, 130.6],
      ],
      [
        [-4.5, 129.9],
        [-3.4, 129.1],
      ],
    ],
    polys: [
      // Halmahera
      [
        [2.05, 127.6],
        [1.9, 128.05],
        [1.15, 128.0],
        [1.45, 128.6],
        [0.95, 128.8],
        [0.45, 127.95],
        [0.4, 128.65],
        [0.1, 128.75],
        [-0.45, 128.15],
        [-0.7, 127.95],
        [0.35, 127.4],
      ],
      // Buru
      [
        [-3.1, 126.0],
        [-3.15, 127.15],
        [-3.8, 127.1],
        [-3.75, 126.05],
      ],
      // Seram
      [
        [-2.8, 128.1],
        [-2.75, 129.6],
        [-3.2, 130.8],
        [-3.8, 130.85],
        [-3.4, 129.3],
        [-3.45, 128.05],
      ],
      // Kepulauan Banda
      [
        [-4.4, 129.78],
        [-4.4, 130.08],
        [-4.68, 130.08],
        [-4.68, 129.78],
      ],
      // Raja Ampat (Waigeo & Misool)
      [
        [0.05, 130.35],
        [0.02, 131.3],
        [-0.42, 131.25],
        [-0.38, 130.25],
      ],
      [
        [-1.65, 129.85],
        [-1.72, 130.55],
        [-2.05, 130.45],
        [-1.98, 129.8],
      ],
      // Biak
      [
        [-0.75, 135.75],
        [-0.92, 136.38],
        [-1.25, 136.15],
        [-1.05, 135.6],
      ],
      // Daratan Utama Papua (Kepala Burung -> Cenderawasih -> Papua Timur)
      [
        [-0.35, 132.1],
        [-0.7, 133.9],
        [-1.5, 134.25],
        [-2.45, 134.2],
        [-3.1, 134.85],
        [-2.4, 136.2],
        [-1.7, 137.4],
        [-2.15, 138.9],
        [-2.55, 141.0],
        [-9.1, 141.0],
        [-8.3, 138.0],
        [-7.5, 138.6],
        [-5.9, 137.9],
        [-4.7, 136.5],
        [-4.1, 134.7],
        [-3.4, 133.5],
        [-2.6, 132.7],
        [-2.3, 134.0],
        [-2.15, 132.4],
        [-1.5, 131.1],
        [-0.85, 131.2],
      ],
    ],
  },
};

const VIEW_W = 340;
const VIEW_H = 210;
const PAD = 18;

/**
 * Smooth closed polygon points into organic curved island coastlines while
 * keeping capes and peninsulas unmistakable.
 */
function buildOrganicIslandPath(pts: [number, number][]): string {
  if (pts.length < 3) return '';
  const n = pts.length;
  const cmds: string[] = [];

  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    // Blend slightly inward near vertices to round sharp corners subtly
    const entryX = curr[0] + (prev[0] - curr[0]) * 0.24;
    const entryY = curr[1] + (prev[1] - curr[1]) * 0.24;
    const exitX = curr[0] + (next[0] - curr[0]) * 0.24;
    const exitY = curr[1] + (next[1] - curr[1]) * 0.24;

    if (i === 0) {
      cmds.push(`M ${entryX.toFixed(1)} ${entryY.toFixed(1)}`);
    } else {
      cmds.push(`L ${entryX.toFixed(1)} ${entryY.toFixed(1)}`);
    }
    cmds.push(`Q ${curr[0].toFixed(1)} ${curr[1].toFixed(1)} ${exitX.toFixed(1)} ${exitY.toFixed(1)}`);
  }

  cmds.push('Z');
  return cmds.join(' ');
}

function buildRegionPaths(regionId: RegionId) {
  const cfg = REGION_COASTS[regionId];
  const { minLat, maxLat, minLon, maxLon } = cfg.bounds;
  const yBias = cfg.yBias ?? 1;

  const dLon = maxLon - minLon;
  const dLat = (maxLat - minLat) * yBias;
  const scale = Math.min((VIEW_W - PAD * 2) / dLon, (VIEW_H - PAD * 2) / dLat);
  const offsetX = (VIEW_W - dLon * scale) / 2;
  const offsetY = (VIEW_H - dLat * scale) / 2;

  const project = (lat: number, lon: number): [number, number] => [
    offsetX + (lon - minLon) * scale,
    offsetY + (maxLat - lat) * yBias * scale,
  ];

  const paths = cfg.polys.map((poly) =>
    buildOrganicIslandPath(poly.map(([lat, lon]) => project(lat, lon))),
  );

  const routes = (cfg.seaLines ?? []).map(([a, b]) => {
    const [x1, y1] = project(a[0], a[1]);
    const [x2, y2] = project(b[0], b[1]);
    return { x1, y1, x2, y2 };
  });

  return { paths, routes, project };
}

/**
 * Compact miniature island silhouette (reusable across Filter chips & Profile stamps)
 */
export const MiniIslandSilhouette: React.FC<{
  regionId: RegionId;
  active?: boolean;
  accentColor?: string;
  size?: number;
}> = ({ regionId, active = true, accentColor = '#174C3C', size = 28 }) => {
  const paths = useMemo(() => buildRegionPaths(regionId).paths, [regionId]);
  const height = Math.round((size * VIEW_H) / VIEW_W);
  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      width={size}
      height={height}
      aria-hidden="true"
      style={{ flexShrink: 0, overflow: 'visible' }}
    >
      {paths.map((d, idx) => (
        <path
          key={`mini-${regionId}-${idx}`}
          d={d}
          fill={active ? accentColor : '#cbd5e1'}
          stroke={active ? '#C7A45B' : '#94a3b8'}
          strokeWidth={active ? '8' : '6'}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
};

export const IslandRegionCard: React.FC<IslandRegionCardProps> = ({
  region,
  destinations,
}) => {
  const { paths, pins, routes } = useMemo(() => {
    const built = buildRegionPaths(region.id);
    const builtPins = destinations.map((dest) => {
      const [x, y] = built.project(dest.latitude, dest.longitude);
      return {
        slug: dest.slug,
        name: dest.name,
        x,
        y,
      };
    });

    return { paths: built.paths, pins: builtPins, routes: built.routes };
  }, [region.id, destinations]);

  return (
    <Link
      to={`/explore?region=${region.id}`}
      className="island-region-card"
      aria-label={`${region.name} — ${destinations.length} destinasi. ${region.tagline}`}
      style={{ '--island-accent': region.accentColor } as React.CSSProperties}
    >
      {/* Pure Geographic Island Cutout Silhouette (no boxy rectangle border!) */}
      <div className="island-silhouette-stage">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="island-shape-svg"
          data-island-shape="true"
          data-region-id={region.id}
          role="img"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`sea-halo-${region.id}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={region.accentColor} stopOpacity="0.22" />
              <stop offset="68%" stopColor="#174C3C" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#F7F3E9" stopOpacity="0" />
            </radialGradient>
            <linearGradient
              id={`island-terrain-${region.id}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#26735a" />
              <stop offset="55%" stopColor="#174C3C" />
              <stop offset="100%" stopColor={region.accentColor} />
            </linearGradient>
          </defs>

          {/* Soft ocean shimmer halo — circular organic fade so edges are never boxy */}
          <ellipse
            cx={VIEW_W / 2}
            cy={VIEW_H / 2 + 4}
            rx={VIEW_W * 0.44}
            ry={VIEW_H * 0.41}
            fill={`url(#sea-halo-${region.id})`}
          />

          {/* Subtle nautical ring accent */}
          <ellipse
            cx={VIEW_W / 2}
            cy={VIEW_H / 2 + 4}
            rx={VIEW_W * 0.39}
            ry={VIEW_H * 0.35}
            fill="none"
            stroke={region.accentColor}
            strokeOpacity="0.16"
            strokeWidth="1"
            strokeDasharray="4 6"
          />

          {/* Maritime inter-island connectors for archipelago clusters */}
          {routes.map((rt, idx) => (
            <line
              key={`route-${idx}`}
              x1={rt.x1}
              y1={rt.y1}
              x2={rt.x2}
              y2={rt.y2}
              stroke="#C7A45B"
              strokeWidth="1.6"
              strokeDasharray="4 4"
              opacity="0.7"
            />
          ))}

          {/* 3D Relief Base Shadow Extrusion following real island silhouette */}
          <g transform="translate(3, 7)" opacity="0.28">
            {paths.map((d, idx) => (
              <path key={`extrude-${idx}`} d={d} fill="#0e2c23" />
            ))}
          </g>

          {/* Sculpted Real Island Landmass Silhouette */}
          <g className="island-landmass-group">
            {paths.map((d, idx) => (
              <path
                key={`land-${idx}`}
                d={d}
                fill={`url(#island-terrain-${region.id})`}
                stroke="#f7f3e9"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            ))}
            {/* Inner Gold Shoreline Rim */}
            {paths.map((d, idx) => (
              <path
                key={`rim-${idx}`}
                d={d}
                fill="none"
                stroke="#C7A45B"
                strokeOpacity="0.45"
                strokeWidth="1"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* 5 Real Geographic Destination Pins plotted onto the island */}
          {pins.map((pin) => (
            <g key={pin.slug} transform={`translate(${pin.x}, ${pin.y})`}>
              <circle r="7.5" fill="#C7A45B" opacity="0.28" />
              <circle
                r="4"
                fill="#C7A45B"
                stroke="#FFFFFF"
                strokeWidth="1.6"
              />
            </g>
          ))}
        </svg>

        {/* Compact floating region code pill anchored gently onto edge */}
        <span className="island-code-pill">
          <MapPin size={12} aria-hidden="true" />
          {region.badgeCode} • {destinations.length} destinasi
        </span>
      </div>

      {/* Organic non-boxed Island Info Typography */}
      <div className="island-card-caption">
        <h3 className="island-card-title">{region.name}</h3>
        <p className="island-card-tagline">{region.tagline}</p>
        <span className="island-card-cta">
          Jelajahi Pulau
          <ArrowRight size={14} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
};
