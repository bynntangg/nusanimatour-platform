import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, Maximize2 } from 'lucide-react';
import type { Destination, GalleryImage } from '../types/models';

const DEFAULT_CAROUSEL_SLOTS = 10;

function createEmptySlots(count: number): GalleryImage[] {
  return Array.from({ length: count }, () => ({ url: '', alt: '', caption: '' }));
}

interface DestinationPhotoCarouselProps {
  destination: Destination;
  onEnlargePhoto: (photo: GalleryImage) => void;
}

export const DestinationPhotoCarousel: React.FC<DestinationPhotoCarouselProps> = ({
  destination,
  onEnlargePhoto,
}) => {
  const slides = useMemo<GalleryImage[]>(() => {
    if (destination.image_gallery && destination.image_gallery.length > 0) {
      return destination.image_gallery;
    }
    return createEmptySlots(DEFAULT_CAROUSEL_SLOTS);
  }, [destination.image_gallery]);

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
              Galeri Foto Destinasi (Carousel)
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Geser atau gunakan tombol panah untuk berpindah antar-slot foto.
            </p>
          </div>
          <span className="badge badge-neutral" aria-live="polite">
            Slide {safeIndex + 1} / {slides.length}
          </span>
        </div>

        {/* Main Carousel Frame */}
        <div className="carousel-stage">
          {hasPhotoUrl ? (
            <div className="carousel-slide-media">
              <img
                src={currentSlide.url}
                alt={currentSlide.alt || `Foto ${destination.name} #${safeIndex + 1}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
              <div className="carousel-caption-bar">
                <span>
                  {currentSlide.caption || `${destination.name} — Foto ${safeIndex + 1}`}
                </span>
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  onClick={() => onEnlargePhoto(currentSlide)}
                >
                  <Maximize2 size={14} aria-hidden="true" />
                  Perbesar
                </button>
              </div>
            </div>
          ) : (
            <div className="media-empty-slot media-empty-slot-lg">
              <ImageIcon size={34} color="var(--brand-primary)" aria-hidden="true" />
              <div style={{ textAlign: 'center', maxWidth: '50ch' }}>
                <div style={{ fontWeight: 800, fontSize: '1.02rem', color: 'var(--text-primary)' }}>
                  Slot Foto Carousel {safeIndex + 1} dari {slides.length} — {destination.name}
                </div>
                <p style={{ margin: '0.3rem 0 0.55rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Foto belum ditambahkan. Isi URL foto pada{' '}
                  <code>image_gallery[{safeIndex}]</code> di{' '}
                  <code>src/data/destinations.json</code>:
                </p>
                <code
                  style={{
                    display: 'inline-block',
                    fontSize: '0.78rem',
                    background: 'var(--bg-surface)',
                    padding: '0.35rem 0.65rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  {`{ "url": "/images/${destination.slug}-${safeIndex + 1}.jpg", "alt": "Deskripsi foto", "caption": "Keterangan foto" }`}
                </code>
              </div>
            </div>
          )}

          {/* Carousel Prev / Next Controls */}
          <button
            type="button"
            className="carousel-nav-btn carousel-nav-prev"
            aria-label="Foto sebelumnya"
            onClick={goPrev}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="carousel-nav-btn carousel-nav-next"
            aria-label="Foto berikutnya"
            onClick={goNext}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Slide Indicator Dots & Slot Strip */}
        <div className="row-between">
          <div
            className="chip-row carousel-slot-tablist"
            role="tablist"
            aria-label="Pilih slide foto"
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
                  {filled ? `Foto ${idx + 1}` : `Slot ${idx + 1} (Kosong)`}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
