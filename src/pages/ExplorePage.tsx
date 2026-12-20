import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Compass, Globe, Map as MapIcon, MapPin, Search, Sparkles } from 'lucide-react';
import type { Destination, RegionId } from '../types/models';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  REGIONS,
  filterDestinations,
  getRegionById,
} from '../services/dataService';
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

  const filteredDestinations = useMemo(
    () => filterDestinations(searchQuery, selectedRegionId, 'all'),
    [searchQuery, selectedRegionId],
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
        badgeText="Peta Interaktif Nusantara"
        title="Explore Peta 3D Indonesia"
        description="Pilih destinasi langsung di peta untuk menonton animasi & info."
      >
        <div className="chip-row hero-compact-actions" role="group" aria-label="Mode tampilan peta">
          <button
            type="button"
            className={`btn btn-sm hero-compact-btn ${viewMode === '3d' ? 'btn-gold' : 'btn-hero-glass'}`}
            disabled={webglUnavailable}
            onClick={() => setViewMode('3d')}
          >
            <Globe size={14} aria-hidden="true" />
            Globe 3D
          </button>
          <button
            type="button"
            className={`btn btn-sm hero-compact-btn ${viewMode === '2d' ? 'btn-gold' : 'btn-hero-glass'}`}
            onClick={() => setViewMode('2d')}
          >
            <MapIcon size={14} aria-hidden="true" />
            Peta 2D
          </button>
          <Link
            to="/quest"
            className="btn btn-sm btn-hero-glass hero-compact-btn"
            aria-label={`${exploredSlugs.length} dari ${DESTINATIONS.length} destinasi dieksplorasi`}
          >
            <Sparkles size={13} aria-hidden="true" />
            {exploredSlugs.length}/{DESTINATIONS.length} Dibuka
          </Link>
        </div>
      </PageHeroBanner>

      {/* Main Figure 4 Layout: Globe 3D (Left) + Alternative List & Filters (Right / Bottom on Mobile) */}
      <section className="explorer-stage" aria-label="Peta 3D dan Daftar Destinasi Alternatif">
        <div>
          {viewMode === '3d' ? (
            <Suspense fallback={<LoadingState message="Memuat Globe 3D Indonesia..." />}>
              <Globe3DView
                regions={REGIONS}
                destinations={DESTINATIONS}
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
              regions={REGIONS}
              destinations={DESTINATIONS}
              selectedRegionId={selectedRegionId}
              webglUnavailableReason={webglUnavailable}
              onSelectDestination={handleOpenDestination}
              onResetMap={handleReset}
            />
          )}
        </div>

        {/* Alternative Search, Region Filter & Destination List (PRD 8.1 #4-5, AT-31*, AT-32*, AT-35*) */}
        <aside className="card" aria-label="Daftar Destinasi Alternatif">
          <div className="card-body stack-md">
            <div className="row-between">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Compass size={18} color="var(--brand-primary)" aria-hidden="true" />
                <strong style={{ fontSize: '0.96rem' }}>Panel Eksplorasi Cepat</strong>
              </div>
              <span className="badge badge-brand">6 Wilayah</span>
            </div>

            <div>
              <label htmlFor="explore-search-input" className="sr-only">
                Cari destinasi berdasarkan nama atau provinsi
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
                  placeholder="Cari destinasi..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="chip-row mobile-chip-scroll" role="group" aria-label="Filter wilayah Indonesia">
              <button
                type="button"
                className={`filter-chip ${selectedRegionId === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedRegionId('all')}
              >
                Semua ({DESTINATIONS.length})
              </button>
              {REGIONS.map((r) => (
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
              <span>Menampilkan {filteredDestinations.length} destinasi</span>
              {(searchQuery || selectedRegionId !== 'all') && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleReset}
                >
                  Reset
                </button>
              )}
            </div>

            {filteredDestinations.length === 0 ? (
              <EmptyState
                title="Destinasi tidak ditemukan"
                description="Coba kata kunci lain atau tampilkan semua wilayah."
                actionLabel="Tampilkan Semua"
                onAction={handleReset}
              />
            ) : (
              <ul className="explore-alt-list">
                {filteredDestinations.map((dest) => {
                  const visited = exploredSlugs.includes(dest.slug);
                  const regAccent = getRegionById(dest.regionId)?.accentColor ?? '#202020';
                  return (
                    <li key={dest.slug}>
                      <Link
                        to={`/destinasi/${dest.slug}?source=${searchQuery.trim() ? 'search' : 'map'}`}
                        className="explore-alt-item"
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                          <span
                            className="explore-pin-dot"
                            style={{ background: regAccent }}
                            aria-hidden="true"
                          >
                            <MapPin size={13} color="#ffffff" />
                          </span>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                              {dest.name}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {dest.province} • {dest.region}
                            </div>
                          </div>
                        </div>
                        <span className={`badge ${visited ? 'badge-success' : 'badge-neutral'}`}>
                          {visited ? 'Dibuka' : 'Buka'}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
};
