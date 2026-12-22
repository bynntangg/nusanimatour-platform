import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import type { Destination, RegionId, RegionInfo } from '../types/models';
import { REGION_COASTS, buildOrganicIslandPath } from '../utils/indonesiaGeo';
import { useApp } from '../context/AppContext';
import { localizeRegion } from '../services/contentI18n';
import { t, tr } from '../services/i18n';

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
}> = ({ regionId, active = true, accentColor = '#202020', size = 28 }) => {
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
          fill={active ? accentColor : '#D4D4D0'}
          stroke={active ? '#FFC928' : '#A3A3A0'}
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
  const { state } = useApp();
  const lang = state.user.preferences.language;
  const locRegion = useMemo(() => localizeRegion(region, lang), [region, lang]);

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
      aria-label={`${locRegion.name} — ${destinations.length} ${tr(lang, {
        id: 'destinasi',
        en: 'destinations',
        ja: 'か所',
        zh: '个景点',
        ko: '개 명소',
        fr: 'destinations',
      })}. ${locRegion.tagline}`}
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
          {/* Soft Cream Halo Disc (Flat Solid Retro) */}
          <ellipse
            cx={VIEW_W / 2}
            cy={VIEW_H / 2 + 4}
            rx={VIEW_W * 0.44}
            ry={VIEW_H * 0.41}
            fill="#FFF1C2"
            stroke="#16120F"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />

          {/* Subtle nautical ring accent */}
          <ellipse
            cx={VIEW_W / 2}
            cy={VIEW_H / 2 + 4}
            rx={VIEW_W * 0.39}
            ry={VIEW_H * 0.35}
            fill="none"
            stroke={region.accentColor}
            strokeOpacity="0.22"
            strokeWidth="1.2"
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
              stroke="#16120F"
              strokeWidth="1.8"
              strokeDasharray="4 4"
              opacity="0.7"
            />
          ))}

          {/* 3D Relief Base Hard Shadow Extrusion */}
          <g transform="translate(5, 6)">
            {paths.map((d, idx) => (
              <path key={`extrude-${idx}`} d={d} fill="#16120F" />
            ))}
          </g>

          {/* Sculpted Real Island Landmass Silhouette */}
          <g className="island-landmass-group">
            {paths.map((d, idx) => (
              <path
                key={`land-${idx}`}
                d={d}
                fill={region.accentColor}
                stroke="#16120F"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
            ))}
            {/* Inner Gold Shoreline Accent */}
            {paths.map((d, idx) => (
              <path
                key={`rim-${idx}`}
                d={d}
                fill="none"
                stroke="#FFC93C"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* 5 Real Geographic Destination Pins plotted onto the island */}
          {pins.map((pin) => (
            <g key={pin.slug} transform={`translate(${pin.x}, ${pin.y})`}>
              <circle r="6" fill="#FFC93C" stroke="#16120F" strokeWidth="1.8" />
              <circle r="2" fill="#16120F" />
            </g>
          ))}
        </svg>

        {/* Compact region label */}
        <span className="island-code-pill">
          <MapPin size={12} aria-hidden="true" />
          {region.badgeCode} • {destinations.length}
        </span>
      </div>

      {/* Organic non-boxed Island Info Typography */}
      <div className="island-card-caption">
        <h3 className="island-card-title">{locRegion.name}</h3>
        <p className="island-card-tagline">{locRegion.tagline}</p>
        <span className="island-card-cta">
          {t(lang, 'islandExploreBtn')}
          <ArrowRight size={14} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
};
