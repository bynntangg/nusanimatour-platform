import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Compass, Globe, Map as MapIcon, MapPin, Search, Sparkles } from 'lucide-react';
import type { Destination, RegionId } from '../types/models';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  REGIONS,
  getRegionById,
} from '../services/dataService';
import { localizeDestination, localizeRegion } from '../services/contentI18n';
import { t, tr } from '../services/i18n';
import { detectWebGLSupport } from '../utils/webgl';
import { Map2DFallback } from '../components/Map2DFallback';
import { EmptyState, LoadingState } from '../components/StateFeedback';
import { MiniIslandSilhouette } from '../components/IslandRegionCard';
import { PageHeroBanner } from '../components/PageVisuals';

const Globe3DView = lazy(() =>
  import('../components/Globe3DView').then((m) => ({ default: m.Globe3DView })),
);

export const ExplorePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state, exploredSlugs } = useApp();
  const lang = state.user.preferences.language;

  const initialRegion = (searchParams.get('region') as RegionId | null) ?? 'all';
  const initialQuery = searchParams.get('q') ?? '';
  const forced2D = searchParams.get('mode') === '2d';

  const [selectedRegionId, setSelectedRegionId] = useState<RegionId | 'all'>(
    REGIONS.some((r) => r.id === initialRegion) ? initialRegion : 'all',
  );
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>(() =>
    forced2D || !detectWebGLSupport() ? '2d' : '3d',
  );
  const [webglUnavailable, setWebglUnavailable] = useState(
    () => forced2D || !detectWebGLSupport(),
  );

  useEffect(() => {
    const paramRegion = searchParams.get('region') as RegionId | null;
    if (paramRegion && REGIONS.some((r) => r.id === paramRegion)) {
      setSelectedRegionId(paramRegion);
    }
    const paramQ = searchParams.get('q');
    if (paramQ !== null) {
      setSearchQuery(paramQ);
    }
  }, [searchParams]);

  const localizedRegions = useMemo(
    () => REGIONS.map((r) => localizeRegion(r, lang)),
    [lang],
  );

  const localizedDestinations = useMemo(
    () => DESTINATIONS.map((d) => localizeDestination(d, lang)),
    [lang],
  );

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return localizedDestinations.filter((locDest, idx) => {
      if (selectedRegionId !== 'all' && locDest.regionId !== selectedRegionId) {
        return false;
      }
      if (!q) return true;
      const raw = DESTINATIONS[idx];
      const hay = [
        locDest.name,
        locDest.province,
        locDest.region,
        locDest.summary,
        ...locDest.highlights,
        raw.name,
        raw.province,
        raw.region,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [localizedDestinations, searchQuery, selectedRegionId]);

  const [selectedListSlug, setSelectedListSlug] = useState(
    () => filteredDestinations[0]?.slug ?? DESTINATIONS[0]?.slug ?? 'danau-toba',
  );

  useEffect(() => {
    if (
      filteredDestinations.length > 0 &&
      !filteredDestinations.some((d) => d.slug === selectedListSlug)
    ) {
      setSelectedListSlug(filteredDestinations[0].slug);
    }
  }, [filteredDestinations, selectedListSlug]);

  const selectedListDest = useMemo(
    () =>
      filteredDestinations.find((d) => d.slug === selectedListSlug) ??
      filteredDestinations[0] ??
      null,
    [filteredDestinations, selectedListSlug],
  );

  const reducedMotion =
    state.user.preferences.reducedMotion === 'reduce' ||
    (state.user.preferences.reducedMotion === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const handleOpenDestination = (dest: Destination) => {
    const source = searchQuery.trim() ? 'search' : 'map';
    navigate(`/destinasi/${dest.slug}?source=${source}`);
  };

  const handleReset = () => {
    setSearchQuery('');
    setSelectedRegionId('all');
    setSearchParams({});
  };

  return (
    <div className="stack-lg">
      <PageHeroBanner
        variant="explore"
        showArt={false}
        badgeText={t(lang, 'exploreHeroBadge')}
        title={t(lang, 'exploreHeroTitle')}
        description={t(lang, 'exploreHeroDesc')}
      >
        <div
          className="chip-row hero-compact-actions"
          role="group"
          aria-label={t(lang, 'exploreHeroTitle')}
        >
          <button
            type="button"
            className={`btn btn-sm hero-compact-btn ${viewMode === '3d' ? 'btn-gold' : 'btn-hero-glass'}`}
            disabled={webglUnavailable}
            onClick={() => setViewMode('3d')}
          >
            <Globe size={14} aria-hidden="true" />
            {t(lang, 'exploreMode3D')}
          </button>
          <button
            type="button"
            className={`btn btn-sm hero-compact-btn ${viewMode === '2d' ? 'btn-gold' : 'btn-hero-glass'}`}
            onClick={() => setViewMode('2d')}
          >
            <MapIcon size={14} aria-hidden="true" />
            {t(lang, 'exploreMode2D')}
          </button>
          <Link
            to="/quest"
            className="btn btn-sm btn-hero-glass hero-compact-btn"
            aria-label={t(lang, 'exploreOpenedChip', {
              n: exploredSlugs.length,
              total: DESTINATIONS.length,
            })}
          >
            <Sparkles size={13} aria-hidden="true" />
            {t(lang, 'exploreOpenedChip', {
              n: exploredSlugs.length,
              total: DESTINATIONS.length,
            })}
          </Link>
        </div>
      </PageHeroBanner>

      {/* Main Layout: Globe 3D / 2D Map + Control Panel */}
      <section className="explorer-stage" aria-label={t(lang, 'exploreHeroTitle')}>
        <div>
          {viewMode === '3d' ? (
            <Suspense fallback={<LoadingState message={t(lang, 'exploreLoadingGlobe')} />}>
              <Globe3DView
                regions={localizedRegions}
                destinations={localizedDestinations}
                selectedRegionId={selectedRegionId}
                reducedMotion={reducedMotion}
                onSelectDestination={handleOpenDestination}
                onResetGlobe={handleReset}
                onWebGLUnavailable={() => {
                  setWebglUnavailable(true);
                  setViewMode('2d');
                }}
              />
            </Suspense>
          ) : (
            <Map2DFallback
              regions={localizedRegions}
              destinations={localizedDestinations}
              selectedRegionId={selectedRegionId}
              webglUnavailableReason={webglUnavailable}
              onSelectDestination={handleOpenDestination}
              onResetMap={handleReset}
            />
          )}
        </div>

        {/* Search, Region Filter & Destination Selector */}
        <aside className="card" aria-label={t(lang, 'explorePanelTitle')}>
          <div className="card-body stack-md">
            <div className="row-between">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Compass size={18} color="var(--brand-primary)" aria-hidden="true" />
                <strong style={{ fontSize: '0.96rem' }}>{t(lang, 'explorePanelTitle')}</strong>
              </div>
              <span className="badge badge-brand">{t(lang, 'exploreSixRegions')}</span>
            </div>

            <div>
              <label htmlFor="explore-search-input" className="sr-only">
                {t(lang, 'exploreSearchPlaceholder')}
              </label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  id="explore-search-input"
                  type="search"
                  className="input"
                  style={{ paddingLeft: '2.35rem' }}
                  placeholder={t(lang, 'exploreSearchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div
              className="chip-row mobile-chip-scroll"
              role="group"
              aria-label={t(lang, 'exploreSixRegions')}
            >
              <button
                type="button"
                className={`filter-chip ${selectedRegionId === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedRegionId('all')}
              >
                {t(lang, 'exploreAllCount', { n: DESTINATIONS.length })}
              </button>
              {localizedRegions.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`filter-chip ${selectedRegionId === r.id ? 'active' : ''}`}
                  onClick={() => setSelectedRegionId(r.id)}
                >
                  <MiniIslandSilhouette
                    regionId={r.id}
                    active={true}
                    accentColor={selectedRegionId === r.id ? '#242424' : '#202020'}
                    size={22}
                  />
                  {r.name}
                </button>
              ))}
            </div>

            <div className="row-between" style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              <span>{t(lang, 'exploreShowingCount', { n: filteredDestinations.length })}</span>
              {(searchQuery || selectedRegionId !== 'all') && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
                  {t(lang, 'exploreReset')}
                </button>
              )}
            </div>

            {filteredDestinations.length === 0 || !selectedListDest ? (
              <EmptyState
                title={t(lang, 'exploreEmptyTitle')}
                description={t(lang, 'exploreEmptyDesc')}
                actionLabel={t(lang, 'exploreShowAll')}
                onAction={handleReset}
              />
            ) : (
              <div className="stack-sm">
                <label htmlFor="explore-dest-select" className="retro-mono-kicker">
                  {t(lang, 'exploreSelectLabel', { n: filteredDestinations.length })}
                </label>
                <select
                  id="explore-dest-select"
                  className="select"
                  aria-label={t(lang, 'exploreSelectAria')}
                  value={selectedListDest.slug}
                  onChange={(e) => setSelectedListSlug(e.target.value)}
                >
                  {filteredDestinations.map((dest) => {
                    const visited = exploredSlugs.includes(dest.slug);
                    return (
                      <option key={dest.slug} value={dest.slug}>
                        {dest.name} — {dest.province} (
                        {visited ? t(lang, 'exploreVisitedMark') : dest.region})
                      </option>
                    );
                  })}
                </select>

                {(() => {
                  const visited = exploredSlugs.includes(selectedListDest.slug);
                  const regAccent =
                    getRegionById(selectedListDest.regionId)?.accentColor ?? '#202020';
                  const destHref = `/destinasi/${selectedListDest.slug}?source=${searchQuery.trim() ? 'search' : 'map'}`;
                  return (
                    <div className="explore-select-preview">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                        <span
                          className="explore-pin-dot"
                          style={{ background: regAccent }}
                          aria-hidden="true"
                        >
                          <MapPin size={14} color="#ffffff" />
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--ink)' }}>
                            {selectedListDest.name}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {selectedListDest.province} • {selectedListDest.region}{' '}
                            {visited ? `• ${t(lang, 'exploreVisitedMark')}` : ''}
                          </div>
                        </div>
                      </div>
                      <Link
                        to={destHref}
                        className="btn btn-primary btn-sm"
                        style={{ width: '100%' }}
                        aria-label={tr(lang, {
                          id: `Buka ${selectedListDest.name}`,
                          en: `Open ${selectedListDest.name}`,
                          ja: `${selectedListDest.name}を開く`,
                          zh: `打开 ${selectedListDest.name}`,
                          ko: `${selectedListDest.name} 열기`,
                          fr: `Ouvrir ${selectedListDest.name}`,
                        })}
                      >
                        {t(lang, 'exploreOpenDest', { name: selectedListDest.name })}
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
};
