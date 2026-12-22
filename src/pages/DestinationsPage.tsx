import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, QrCode, Search, SlidersHorizontal, X } from 'lucide-react';
import type { RegionId } from '../types/models';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  REGIONS,
  getAllDestinationCategories,
} from '../services/dataService';
import { localizeDestination, localizeRegion } from '../services/contentI18n';
import { t, translateCategory } from '../services/i18n';
import { DestinationCard } from '../components/DestinationCard';
import { EmptyState } from '../components/StateFeedback';
import { MiniIslandSilhouette } from '../components/IslandRegionCard';
import { PageHeroBanner } from '../components/PageVisuals';

export const DestinationsPage: React.FC = () => {
  const { state } = useApp();
  const lang = state.user.preferences.language;
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionId | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  useEffect(() => {
    if (!filterModalOpen) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFilterModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filterModalOpen]);

  const localizedRegions = useMemo(
    () => REGIONS.map((r) => localizeRegion(r, lang)),
    [lang],
  );
  const categories = useMemo(() => getAllDestinationCategories(), []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DESTINATIONS.filter((dest) => {
      if (regionFilter !== 'all' && dest.regionId !== regionFilter) return false;
      if (categoryFilter !== 'all' && !dest.category.includes(categoryFilter)) return false;
      if (!q) return true;
      const loc = localizeDestination(dest, lang);
      const hay = [
        dest.name,
        dest.province,
        dest.region,
        dest.summary,
        loc.name,
        loc.province,
        loc.region,
        loc.summary,
        ...loc.highlights,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [searchQuery, regionFilter, categoryFilter, lang]);

  const activeFilterCount =
    (regionFilter !== 'all' ? 1 : 0) + (categoryFilter !== 'all' ? 1 : 0);

  const resetFilters = () => {
    setSearchQuery('');
    setRegionFilter('all');
    setCategoryFilter('all');
  };

  return (
    <div className="stack-lg">
      <PageHeroBanner
        variant="destinasi"
        showArt={false}
        badgeText={t(lang, 'destHeroBadge')}
        title={t(lang, 'destHeroTitle')}
        description={t(lang, 'destHeroDesc')}
      >
        <div className="chip-row hero-compact-actions">
          <Link
            to="/explore"
            className="btn btn-gold btn-sm hero-compact-btn"
            aria-label={t(lang, 'exploreMode3D')}
          >
            <Globe size={14} aria-hidden="true" />
            {t(lang, 'exploreMode3D')}
          </Link>
          <Link
            to="/qr"
            className="btn btn-hero-glass btn-sm hero-compact-btn"
            aria-label={t(lang, 'destQrChip')}
          >
            <QrCode size={14} aria-hidden="true" />
            {t(lang, 'destQrChip')}
          </Link>
        </div>
      </PageHeroBanner>

      {/* Compact Search & Filter Modal Trigger */}
      <section className="card" aria-label={t(lang, 'destFilterModalTitle')}>
        <div className="card-body stack-sm" style={{ padding: '0.78rem 0.9rem' }}>
          <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
              <Search
                size={15}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '0.72rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <label htmlFor="dest-search-input" className="sr-only">
                {t(lang, 'exploreSearchPlaceholder')}
              </label>
              <input
                id="dest-search-input"
                type="search"
                className="input"
                style={{ paddingLeft: '2.2rem' }}
                placeholder={t(lang, 'exploreSearchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button
              type="button"
              className={`btn btn-sm ${activeFilterCount > 0 ? 'btn-gold' : 'btn-primary'}`}
              style={{ flexShrink: 0, minHeight: '44px' }}
              onClick={() => setFilterModalOpen(true)}
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              {t(lang, 'destFilterBtn')}
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>
          </div>

          <div className="row-between" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <span>
              {t(lang, 'destShowingOf', {
                shown: filtered.length,
                total: DESTINATIONS.length,
              })}
            </span>
            {(searchQuery || activeFilterCount > 0) && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                {t(lang, 'exploreReset')}
              </button>
            )}
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          title={t(lang, 'exploreEmptyTitle')}
          description={t(lang, 'destEmptyDesc')}
          actionLabel={t(lang, 'destShowAllBtn')}
          onAction={resetFilters}
        />
      ) : (
        <div className="grid dest-catalog-grid">
          {filtered.map((dest) => (
            <DestinationCard key={dest.slug} destination={dest} />
          ))}
        </div>
      )}

      {/* Filter Modal: Region & Category */}
      {filterModalOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFilterModalOpen(false);
          }}
        >
          <div
            className="modal-card stack-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dest-filter-modal-title"
          >
            <div className="row-between">
              <h2 id="dest-filter-modal-title" style={{ margin: 0, fontSize: '1.12rem' }}>
                {t(lang, 'destFilterModalTitle')}
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label={t(lang, 'langCloseBtn')}
                onClick={() => setFilterModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="stack-sm">
              <strong style={{ fontSize: '0.86rem' }}>{t(lang, 'destChooseRegion')}</strong>
              <div className="chip-row">
                <button
                  type="button"
                  className={`filter-chip ${regionFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setRegionFilter('all')}
                >
                  {t(lang, 'exploreAllCount', { n: DESTINATIONS.length })}
                </button>
                {localizedRegions.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`filter-chip ${regionFilter === r.id ? 'active' : ''}`}
                    onClick={() => setRegionFilter(r.id)}
                  >
                    <MiniIslandSilhouette
                      regionId={r.id}
                      active={true}
                      accentColor={regionFilter === r.id ? '#242424' : '#202020'}
                      size={22}
                    />
                    {r.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="stack-sm">
              <strong style={{ fontSize: '0.86rem' }}>{t(lang, 'destChooseCat')}</strong>
              <div className="chip-row" role="group" aria-label={t(lang, 'destChooseCat')}>
                <button
                  type="button"
                  className={`filter-chip ${categoryFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setCategoryFilter('all')}
                >
                  {t(lang, 'destAllCat')}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-chip ${categoryFilter === cat ? 'active' : ''}`}
                    onClick={() => setCategoryFilter(cat)}
                  >
                    {translateCategory(lang, cat)}
                  </button>
                ))}
              </div>
            </div>

            <div className="row-between" style={{ marginTop: '0.25rem' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
                {t(lang, 'destResetFilter')}
              </button>
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={() => setFilterModalOpen(false)}
              >
                {t(lang, 'destApplyFilter', { n: filtered.length })}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
