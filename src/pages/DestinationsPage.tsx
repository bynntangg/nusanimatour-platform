import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, QrCode, Search, SlidersHorizontal, X } from 'lucide-react';
import type { RegionId } from '../types/models';
import {
  DESTINATIONS,
  REGIONS,
  filterDestinations,
  getAllDestinationCategories,
} from '../services/dataService';
import { DestinationCard } from '../components/DestinationCard';
import { EmptyState } from '../components/StateFeedback';
import { MiniIslandSilhouette } from '../components/IslandRegionCard';
import { PageHeroBanner } from '../components/PageVisuals';

export const DestinationsPage: React.FC = () => {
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

  const categories = useMemo(() => getAllDestinationCategories(), []);
  const filtered = useMemo(
    () => filterDestinations(searchQuery, regionFilter, categoryFilter),
    [searchQuery, regionFilter, categoryFilter],
  );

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
        badgeText="Katalog • 6 Wilayah"
        title={`Daftar Destinasi Nusantara (${DESTINATIONS.length})`}
        description="30 destinasi unggulan Sabang sampai Merauke dengan animasi edukasi & QR Code."
      >
        <div className="chip-row hero-compact-actions">
          <Link to="/explore" className="btn btn-gold btn-sm hero-compact-btn" aria-label="Buka Peta Globe 3D">
            <Globe size={14} aria-hidden="true" />
            Globe 3D
          </Link>
          <Link to="/qr" className="btn btn-hero-glass btn-sm hero-compact-btn" aria-label="QR Code 30 Destinasi">
            <QrCode size={14} aria-hidden="true" />
            QR 30 Destinasi
          </Link>
        </div>
      </PageHeroBanner>

      {/* Compact Single-Row Search & Filter Modal Trigger */}
      <section className="card" aria-label="Pencarian dan Filter Destinasi">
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
                Cari Destinasi
              </label>
              <input
                id="dest-search-input"
                type="search"
                className="input"
                style={{ paddingLeft: '2.2rem' }}
                placeholder="Cari destinasi..."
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
              Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>
          </div>

          <div className="row-between" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <span>
              Menampilkan <strong>{filtered.length}</strong> dari {DESTINATIONS.length} destinasi
            </span>
            {(searchQuery || activeFilterCount > 0) && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          title="Destinasi tidak ditemukan"
          description="Coba kata kunci lain atau ubah filter wilayah dan kategori."
          actionLabel="Tampilkan Semua Destinasi"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid dest-catalog-grid">
          {filtered.map((dest) => (
            <DestinationCard key={dest.slug} destination={dest} />
          ))}
        </div>
      )}

      {/* Filter Modal: Wilayah & Kategori */}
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
                Filter Wilayah &amp; Kategori
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Tutup filter destinasi"
                onClick={() => setFilterModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="stack-sm">
              <strong style={{ fontSize: '0.86rem' }}>Pilih Pulau / Wilayah</strong>
              <div className="chip-row">
                <button
                  type="button"
                  className={`filter-chip ${regionFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setRegionFilter('all')}
                >
                  Semua ({DESTINATIONS.length})
                </button>
                {REGIONS.map((r) => (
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
              <strong style={{ fontSize: '0.86rem' }}>Kategori Wisata</strong>
              <div className="chip-row" role="group" aria-label="Filter kategori destinasi">
                <button
                  type="button"
                  className={`filter-chip ${categoryFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setCategoryFilter('all')}
                >
                  Semua Kategori
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-chip ${categoryFilter === cat ? 'active' : ''}`}
                    onClick={() => setCategoryFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="row-between" style={{ marginTop: '0.25rem' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
                Reset Filter
              </button>
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={() => setFilterModalOpen(false)}
              >
                Terapkan ({filtered.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
