import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, CheckCircle2, Image as ImageIcon, MapPin, Play } from 'lucide-react';
import type { Destination } from '../types/models';
import { useApp } from '../context/AppContext';
import { t, tr, translateCategory } from '../services/i18n';
import { localizeDestination } from '../services/contentI18n';

interface DestinationCardProps {
  destination: Destination;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({ destination }) => {
  const { state, exploredSlugs, isItemSaved, toggleSavedItem } = useApp();
  const lang = state.user.preferences.language;
  const loc = useMemo(
    () => localizeDestination(destination, lang),
    [destination, lang],
  );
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
            alt={tr(lang, {
              id: `Foto destinasi ${loc.name} di ${loc.province}`,
              en: `Destination photo of ${loc.name} in ${loc.province}`,
              ja: `${loc.province}の${loc.name}の写真`,
              zh: `${loc.province}${loc.name}景点照片`,
              ko: `${loc.province} ${loc.name} 여행 사진`,
              fr: `Photo de ${loc.name} à ${loc.province}`,
            })}
            loading="lazy"
          />
        ) : (
          <div className="media-empty-slot">
            <ImageIcon size={28} color="var(--brand-primary)" aria-hidden="true" />
            <span style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text-primary)' }}>
              {loc.name}
            </span>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {t(lang, 'destEmptySlotText')}
            </span>
          </div>
        )}
      </div>

      <div className="dest-card-content">
        <div
          className="row-between"
          style={{ gap: '0.35rem', alignItems: 'flex-start', flexWrap: 'nowrap' }}
        >
          <span className="badge badge-brand dest-region-pill">{loc.region}</span>
          <button
            type="button"
            className={`dest-card-save-inline ${saved ? 'saved' : ''}`}
            aria-pressed={saved}
            aria-label={saved ? `${t(lang, 'savedItem')}: ${loc.name}` : `${t(lang, 'saveItem')}: ${loc.name}`}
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
          <h3 className="dest-card-title">{loc.name}</h3>
          <p className="dest-card-province">
            <MapPin size={13} aria-hidden="true" />
            <span>{loc.province}</span>
          </p>
          {explored && (
            <div
              className="retro-mono-kicker"
              style={{
                color: 'var(--status-success)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.2rem',
                marginTop: '0.15rem',
              }}
            >
              <CheckCircle2 size={12} aria-hidden="true" />
              {t(lang, 'homeStatusExplored')}
            </div>
          )}
        </div>

        <div className="dest-cat-line">
          {loc.category.map((c) => translateCategory(lang, c)).join(' · ')}
        </div>

        <p className="dest-card-summary">{loc.summary}</p>

        <div className="dest-card-actions">
          <span className="dest-card-media-hint">
            <Play size={12} aria-hidden="true" />
            {t(lang, 'destMediaHint')}
          </span>
          <Link to={`/destinasi/${destination.slug}`} className="btn btn-primary btn-sm">
            {t(lang, 'exploreButton')}
          </Link>
        </div>
      </div>
    </article>
  );
};
