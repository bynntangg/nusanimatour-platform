import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, QrCode, Search } from 'lucide-react';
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

  const categories = useMemo(() => getAllDestinationCategories(), []);
  const filtered = useMemo(
    () => filterDestinations(searchQuery, regionFilter, categoryFilter),
    [searchQuery, regionFilter, categoryFilter],
  );

  const resetFilters = () => {
    setSearchQuery('');
    setRegionFilter('all');
    setCategoryFilter('all');
  };

  return (
    <div className="stack-lg">
      <PageHeroBanner
        variant="destinasi"
        badgeText="Katalog Resmi • 6 Wilayah Kepulauan"
        title={`Daftar Destinasi Nusantara (${DESTINATIONS.length})`}
        description="Setiap destinasi memiliki halaman detail video-first, QR Code unik, serta 10 format slot carousel foto siap isi."
      >
        <div className="chip-row">
          <Link to="/explore" className="btn btn-gold btn-sm">
            <Globe size={16} aria-hidden="true" />
            Buka Peta Globe 3D
          </Link>
          <Link to="/qr" className="btn btn-hero-glass btn-sm">
            <QrCode size={16} aria-hidden="true" />
            QR Code 30 Destinasi
          </Link>
        </div>
      </PageHeroBanner>

      {/* Visual Regional Navigator & Search */}
      <section className="card" aria-label="Pencarian dan Filter Destinasi">
        <div className="card-body stack-md">
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.45rem' }}>
              Pilih Pulau / Wilayah Visual
            </div>
            <div className="chip-row mobile-chip-scroll">
              <button
                type="button"
                className={`filter-chip ${regionFilter === 'all' ? 'active' : ''}`}
                onClick={() => setRegionFilter('all')}
              >
                Semua Wilayah ({DESTINATIONS.length})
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
                    accentColor={regionFilter === r.id ? '#fde68a' : r.accentColor}
                    size={24}
                  />
                  {r.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-2" style={{ alignItems: 'end' }}>
            <div>
              <label
                htmlFor="dest-search-input"
                style={{ display: 'block', fontWeight: 700, marginBottom: '0.35rem' }}
              >
                Cari Destinasi
              </label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={17}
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
                  id="dest-search-input"
                  type="search"
                  className="input"
                  style={{ paddingLeft: '2.35rem' }}
                  placeholder="Nama destinasi, provinsi, atau slug..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="dest-region-select"
                style={{ display: 'block', fontWeight: 700, marginBottom: '0.35rem' }}
              >
                Filter Wilayah
              </label>
              <select
                id="dest-region-select"
                className="select"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value as RegionId | 'all')}
              >
                <option value="all">Semua Wilayah ({DESTINATIONS.length} Destinasi)</option>
                {REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} (5 Destinasi)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="chip-row mobile-chip-scroll" role="group" aria-label="Filter kategori destinasi">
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
      </section>

      <section aria-labelledby="dest-catalog-heading">
        <div className="section-header">
          <h2 id="dest-catalog-heading" className="section-title">
            Menampilkan {filtered.length} Destinasi
          </h2>
          {(searchQuery || regionFilter !== 'all' || categoryFilter !== 'all') && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
              Reset Filter
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="Destinasi tidak ditemukan"
            description="Tidak ada destinasi yang sesuai dengan pencarian atau filter."
            actionLabel="Tampilkan Semua 30 Destinasi"
            onAction={resetFilters}
          />
        ) : (
          <div className="grid dest-catalog-grid">
            {filtered.map((dest) => (
              <DestinationCard key={dest.slug} destination={dest} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
