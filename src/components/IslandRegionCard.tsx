import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import type { Destination, RegionId, RegionInfo } from '../types/models';
import { REGION_COASTS, buildOrganicIslandPath } from '../utils/indonesiaGeo';

interface IslandRegionCardProps {
  region: RegionInfo;
  destinations: Destination[];
}

const VIEW_W = 340;
const VIEW_H = 210;
const PAD = 18;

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
