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
      <div className={`dest-card-media ${coverUrl ? 'has-image' : ''}`}>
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
      </div>

      <div className="dest-card-content">
        <div className="row-between" style={{ gap: '0.3rem', alignItems: 'center' }}>
          <div className="chip-row" style={{ gap: '0.28rem', flex: 1, minWidth: 0 }}>
            <span className="badge badge-brand badge-singleline">{destination.region}</span>
            {explored && (
              <span className="badge badge-success badge-singleline">
                <CheckCircle2 size={12} aria-hidden="true" />
                Dieksplorasi
              </span>
            )}
          </div>
          <button
            type="button"
            className={`dest-card-save-inline ${saved ? 'saved' : ''}`}
            aria-pressed={saved}
            aria-label={
              saved
                ? `Hapus ${destination.name} dari daftar tersimpan`
                : `Simpan ${destination.name} ke daftar favorit`
            }
            onClick={() => toggleSavedItem('destination', destination.slug)}
          >
            {saved ? (
              <BookmarkCheck size={16} aria-hidden="true" />
            ) : (
              <Bookmark size={16} aria-hidden="true" />
            )}
          </button>
        </div>

        <div>
          <h3 className="dest-card-title">
            {destination.name}
          </h3>
          <p className="dest-card-province">
            <MapPin size={13} aria-hidden="true" />
            <span>{destination.province}</span>
          </p>
        </div>

        <div className="chip-row dest-cat-row">
          {destination.category.map((cat) => (
            <span key={cat} className="badge badge-neutral">
              {cat}
            </span>
          ))}
        </div>

        <p className="dest-card-summary">
          {destination.summary}
        </p>

        <div className="dest-card-actions">
          <span className="dest-card-media-hint">
            <Play size={12} aria-hidden="true" />
            Animasi &amp; galeri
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
