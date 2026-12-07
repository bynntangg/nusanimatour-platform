import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { CulturalEvent } from '../types/models';

interface EventMediaSlotProps {
  event: CulturalEvent;
  compact?: boolean;
}

/**
 * Displays event image when `image_url` is filled in `events.json`,
 * or a clean formatted empty photo slot so the user can supply their own event images later.
 */
export const EventMediaSlot: React.FC<EventMediaSlotProps> = ({
  event,
  compact = false,
}) => {
  const imageUrl = event.image_url?.trim() ?? '';

  if (imageUrl) {
    return (
      <div className={`event-media-frame ${compact ? 'compact' : ''}`}>
        <img
          src={imageUrl}
          alt={`Foto acara ${event.title} di ${event.province}`}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`media-empty-slot event-empty-slot ${compact ? 'compact' : ''}`}
    >
      <ImageIcon size={compact ? 22 : 28} color="var(--brand-primary)" aria-hidden="true" />
      <div style={{ fontWeight: 700, fontSize: compact ? '0.84rem' : '0.94rem', color: 'var(--text-primary)' }}>
        Slot foto event kosong (belum diisi)
      </div>
      {!compact && (
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Tambahkan URL foto event ini pada field <code>image_url</code> untuk{' '}
          <code>{event.id}</code> di <code>src/data/events.json</code>.
        </div>
      )}
    </div>
  );
};
