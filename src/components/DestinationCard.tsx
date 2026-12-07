import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, CheckCircle2, Image as ImageIcon, MapPin, Play } from 'lucide-react';
import type { Destination } from '../types/models';
import { useApp } from '../context/AppContext';
import { t } from '../services/i18n';

interface DestinationCardProps {
  destination: Destination;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({ destination }) => {
  const { state, exploredSlugs, isItemSaved, toggleSavedItem } = useApp();
  const lang = state.user.preferences.language;
  const saved = isItemSaved('destination', destination.slug);
  const explored = exploredSlugs.includes(destination.slug);

  const coverUrl =
    destination.thumbnail_url.trim() ||
    destination.image_gallery.find((g) => g.url.trim())?.url.trim() ||
    '';

  return (
    <article className="card dest-card">
      <div className="dest-card-media">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={`Foto destinasi ${destination.name} di ${destination.province}`}
            loading="lazy"
          />
        ) : (
          <div className="media-empty-slot">
            <ImageIcon size={28} color="var(--brand-primary)" aria-hidden="true" />
            <span style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text-primary)' }}>
              {destination.name}
            </span>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Slot foto kosong (belum diisi)
            </span>
          </div>
        )}

        <button
          type="button"
          className={`dest-card-save ${saved ? 'saved' : ''}`}
          aria-pressed={saved}
          aria-label={
            saved
              ? `Hapus ${destination.name} dari daftar tersimpan`
              : `Simpan ${destination.name} ke daftar favorit`
          }
          onClick={() => toggleSavedItem('destination', destination.slug)}
        >
          {saved ? (
            <BookmarkCheck size={18} aria-hidden="true" />
          ) : (
            <Bookmark size={18} aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="dest-card-content">
        <div className="row-between">
          <span className="badge badge-brand">{destination.region}</span>
          {explored && (
            <span className="badge badge-success">
              <CheckCircle2 size={13} aria-hidden="true" />
              Dieksplorasi
            </span>
          )}
        </div>

        <div>
          <h3 style={{ margin: '0.2rem 0 0.2rem', fontSize: '1.08rem' }}>
            {destination.name}
          </h3>
          <p
            style={{
              margin: 0,
              fontSize: '0.84rem',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
            }}
          >
            <MapPin size={14} aria-hidden="true" />
            {destination.province}
          </p>
        </div>

        <div className="chip-row">
          {destination.category.map((cat) => (
            <span key={cat} className="badge badge-neutral">
              {cat}
            </span>
          ))}
        </div>

        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          {destination.summary}
        </p>

        <div className="dest-card-actions">
          <span
            style={{
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
            }}
          >
            <Play size={13} aria-hidden="true" />
            Video & galeri destinasi
          </span>
          <Link
            to={`/destinasi/${destination.slug}`}
            className="btn btn-primary btn-sm"
          >
            {t(lang, 'exploreButton')}
          </Link>
        </div>
      </div>
    </article>
  );
};
