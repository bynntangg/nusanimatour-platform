import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, Maximize2 } from 'lucide-react';
import type { Destination, GalleryImage, VisitorMemoryUpload } from '../types/models';
import { useApp } from '../context/AppContext';
import { localizeDestination } from '../services/contentI18n';
import { t, tr } from '../services/i18n';

const DEFAULT_CAROUSEL_SLOTS = 10;

function createEmptySlots(count: number): GalleryImage[] {
  return Array.from({ length: count }, () => ({ url: '', alt: '', caption: '' }));
}

interface DestinationPhotoCarouselProps {
  destination: Destination;
  visitorPhotos?: VisitorMemoryUpload[];
  onEnlargePhoto: (photo: GalleryImage) => void;
}

export const DestinationPhotoCarousel: React.FC<DestinationPhotoCarouselProps> = ({
  destination,
  visitorPhotos = [],
  onEnlargePhoto,
}) => {
  const { state } = useApp();
  const lang = state.user.preferences.language;
  const locDest = useMemo(
    () => localizeDestination(destination, lang),
    [destination, lang],
  );

  const slides = useMemo<GalleryImage[]>(() => {
    const base =
      destination.image_gallery && destination.image_gallery.length > 0
        ? destination.image_gallery.map((g) => ({ ...g }))
        : createEmptySlots(DEFAULT_CAROUSEL_SLOTS);

    const imageUploads = visitorPhotos.filter(
      (u) => u.media_type === 'image' && Boolean(u.data_url),
    );
    if (imageUploads.length === 0) return base;

    let uploadIdx = 0;
    return base.map((slot) => {
      if (!slot.url?.trim() && uploadIdx < imageUploads.length) {
        const up = imageUploads[uploadIdx];
        uploadIdx += 1;
        return {
          url: up.data_url,
          alt: up.caption || `${locDest.name}`,
          caption: up.caption || locDest.name,
        };
      }
      return slot;
    });
  }, [destination.image_gallery, locDest.name, visitorPhotos]);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [destination.slug]);

  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIndex];
  const hasPhotoUrl = Boolean(currentSlide?.url?.trim());

  const goPrev = () =>
    setActiveIndex((idx) => (idx - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((idx) => (idx + 1) % slides.length);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <section
      className="card"
      aria-labelledby="gallery-heading"
      aria-roledescription="carousel"
      onKeyDown={handleKeyDown}
    >
      <div className="card-body stack-md">
        <div className="row-between">
          <div>
            <h2 id="gallery-heading" style={{ margin: 0, fontSize: '1.25rem' }}>
              {t(lang, 'galHeading')}
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {t(lang, 'galSub')}
            </p>
          </div>
          <span className="badge badge-neutral" aria-live="polite">
            {t(lang, 'galSlideBadge', { cur: safeIndex + 1, total: slides.length })}
          </span>
        </div>

        {/* Main Carousel Frame */}
        <div className="carousel-stage">
          {hasPhotoUrl ? (
            <div className="carousel-slide-media">
              <img
                src={currentSlide.url}
                alt={currentSlide.alt || `${locDest.name} #${safeIndex + 1}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
              <div className="carousel-caption-bar">
                <span>
                  {currentSlide.caption || `${locDest.name} — ${safeIndex + 1}`}
                </span>
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  onClick={() => onEnlargePhoto(currentSlide)}
                >
                  <Maximize2 size={14} aria-hidden="true" />
                  {t(lang, 'galEnlargeBtn')}
                </button>
              </div>
            </div>
          ) : (
            <div className="media-empty-slot media-empty-slot-lg">
              <ImageIcon size={34} color="var(--brand-primary)" aria-hidden="true" />
              <div style={{ textAlign: 'center', maxWidth: '50ch' }}>
                <div style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--text-primary)' }}>
                  {t(lang, 'galEmptySlotTitle', {
                    cur: safeIndex + 1,
                    total: slides.length,
                    name: locDest.name,
                  })}
                </div>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {(() => {
                    const token = `image_gallery[${safeIndex}]`;
                    const hint = t(lang, 'galEmptySlotHint', { idx: safeIndex });
                    const parts = hint.split(token);
                    return parts.length === 2 ? (
                      <>
                        {parts[0]}
                        <code>{token}</code>
                        {parts[1]}
                      </>
                    ) : (
                      hint
                    );
                  })()}
                </p>
              </div>
            </div>
          )}

          {/* Carousel Prev / Next Controls */}
          <button
            type="button"
            className="carousel-nav-btn carousel-nav-prev"
            aria-label={tr(lang, {
              id: 'Foto sebelumnya',
              en: 'Previous photo',
              ja: '前の写真',
              zh: '上一张照片',
              ko: '이전 사진',
              fr: 'Photo précédente',
            })}
            onClick={goPrev}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="carousel-nav-btn carousel-nav-next"
            aria-label={tr(lang, {
              id: 'Foto berikutnya',
              en: 'Next photo',
              ja: '次の写真',
              zh: '下一张照片',
              ko: '다음 사진',
              fr: 'Photo suivante',
            })}
            onClick={goNext}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Slide Indicator Dots & Slot Strip */}
        <div className="row-between">
          <div
            className="chip-row carousel-slot-tablist mobile-chip-scroll"
            role="tablist"
            aria-label={t(lang, 'galHeading')}
          >
            {slides.map((sl, idx) => {
              const filled = Boolean(sl.url?.trim());
              return (
                <button
                  key={`slot-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeIndex}
                  className={`filter-chip ${idx === safeIndex ? 'active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  {filled
                    ? t(lang, 'galSlotFilled', { n: idx + 1 })
                    : t(lang, 'galSlotEmpty', { n: idx + 1 })}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
