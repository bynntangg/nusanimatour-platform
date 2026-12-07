import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ban,
  Bell,
  BellOff,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  Info,
  MapPin,
  Sparkles,
  Ticket,
  UserCheck,
  X,
} from 'lucide-react';
import type { CulturalEvent, EventStatus, LocalReminder } from '../types/models';
import { useApp } from '../context/AppContext';
import { computeEventStatus } from '../services/progressionService';
import { EventMediaSlot } from './EventMediaSlot';

interface EventDetailModalProps {
  event: CulturalEvent | null;
  onClose: () => void;
}

const LEAD_TIME_LABELS: Record<LocalReminder['leadTime'], string> = {
  '1_hour': '1 jam sebelumnya',
  '1_day': '1 hari sebelumnya',
  '3_days': '3 hari sebelumnya',
};

export const EventStatusBadge: React.FC<{ status: EventStatus }> = ({ status }) => {
  if (status === 'Sedang Berlangsung') {
    return (
      <span className="badge badge-success">
        <Sparkles size={13} aria-hidden="true" />
        Sedang Berlangsung
      </span>
    );
  }
  if (status === 'Akan Datang') {
    return (
      <span className="badge badge-info">
        <Clock size={13} aria-hidden="true" />
        Akan Datang
      </span>
    );
  }
  if (status === 'Selesai') {
    return (
      <span className="badge badge-neutral">
        <CheckCircle2 size={13} aria-hidden="true" />
        Selesai
      </span>
    );
  }
  return (
    <span className="badge badge-danger">
      <Ban size={13} aria-hidden="true" />
      Dibatalkan
    </span>
  );
};

export const EventDetailModal: React.FC<EventDetailModalProps> = ({ event, onClose }) => {
  const { state, isItemSaved, toggleSavedItem, addLocalReminder, removeLocalReminder } = useApp();
  const [leadTime, setLeadTime] = useState<LocalReminder['leadTime']>('1_day');

  useEffect(() => {
    if (!event) return undefined;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [event, onClose]);

  useEffect(() => {
    if (!event) return;
    const matchedReminder = state.reminders.find((r) => r.eventId === event.id);
    setLeadTime(matchedReminder?.leadTime || '1_day');
  }, [event, state.reminders]);

  if (!event) return null;

  const status = computeEventStatus(event);
  const saved = isItemSaved('event', event.id);
  const existingReminder = state.reminders.find((r) => r.eventId === event.id);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="modal-card event-detail-modal stack-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-modal-title"
      >
        <div className="row-between">
          <span className="eyebrow">Detail Informasi Event</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            aria-label="Tutup detail event"
          >
            <X size={16} aria-hidden="true" />
            Tutup
          </button>
        </div>

        <EventMediaSlot event={event} />

        {event.isDemo ? (
          <div className="banner banner-info" role="note">
            <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <div>
              <strong>Data demonstrasi — bukan informasi event terverifikasi.</strong> Tanggal dan
              rincian disusun sebagai contoh prototipe.
            </div>
          </div>
        ) : (
          <div className="banner banner-gold" role="note">
            <Sparkles size={16} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <div>
              <strong>Kalender Event 2027 (Terkurasi).</strong> Jadwal mengikuti kalender resmi
              daerah; konfirmasikan pembaruan jadwal menjelang keberangkatan.
            </div>
          </div>
        )}

        {status === 'Dibatalkan' && (
          <div className="banner banner-danger" role="alert">
            <Ban size={16} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <div>
              <strong>Event Dibatalkan.</strong>{' '}
              {event.cancellationReason ||
                'Penyelenggaraan resmi dibatalkan. Periksa kanal penyelenggara.'}
            </div>
          </div>
        )}

        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
          <div className="chip-row">
            <span className={`badge ${event.isDemo ? 'badge-neutral' : 'badge-gold'}`}>
              {event.isDemo ? 'Simulasi Prototipe' : 'Kalender 2027 • Terkurasi'}
            </span>
            <span className="badge badge-brand">{event.region}</span>
            <span className="badge badge-neutral">{event.category}</span>
            <EventStatusBadge status={status} />
          </div>
          <button
            type="button"
            className={`btn btn-sm ${saved ? 'btn-gold' : 'btn-secondary'}`}
            aria-pressed={saved}
            onClick={() => toggleSavedItem('event', event.id)}
          >
            {saved ? (
              <BookmarkCheck size={15} aria-hidden="true" />
            ) : (
              <Bookmark size={15} aria-hidden="true" />
            )}
            {saved ? 'Tersimpan' : 'Simpan Event'}
          </button>
        </div>

        <h2 id="event-modal-title" style={{ margin: 0 }}>
          {event.title}
        </h2>

        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.96rem' }}>
          {event.description}
        </p>

        <div className="grid grid-2" style={{ gap: '0.75rem' }}>
          <div
            style={{
              background: 'var(--bg-subtle)',
              padding: '0.8rem',
              borderRadius: 'var(--radius-sm)',
            }}
            className="stack-sm"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
              <Calendar size={15} color="var(--brand-primary)" aria-hidden="true" />
              Waktu Pelaksanaan
            </div>
            <div style={{ fontSize: '0.88rem' }}>
              {event.event_date}
              {event.end_date ? ` s.d. ${event.end_date}` : ''} ({event.startTime}–{event.endTime})
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-subtle)',
              padding: '0.8rem',
              borderRadius: 'var(--radius-sm)',
            }}
            className="stack-sm"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
              <MapPin size={15} color="var(--brand-primary)" aria-hidden="true" />
              Lokasi & Kawasan
            </div>
            <div style={{ fontSize: '0.88rem' }}>
              {event.location} • {event.province}
            </div>
            <Link
              to={`/destinasi/${event.destinationSlug}`}
              onClick={onClose}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.84rem',
                fontWeight: 700,
                color: 'var(--brand-primary)',
              }}
            >
              <Compass size={14} aria-hidden="true" />
              {event.destination}
            </Link>
          </div>

          <div
            style={{
              background: 'var(--bg-subtle)',
              padding: '0.8rem',
              borderRadius: 'var(--radius-sm)',
            }}
            className="stack-sm"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
              <UserCheck size={15} color="var(--brand-primary)" aria-hidden="true" />
              Penyelenggara
            </div>
            <div style={{ fontSize: '0.88rem' }}>{event.organizer}</div>
          </div>

          <div
            style={{
              background: 'var(--bg-subtle)',
              padding: '0.8rem',
              borderRadius: 'var(--radius-sm)',
            }}
            className="stack-sm"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
              <Ticket size={15} color="var(--brand-primary)" aria-hidden="true" />
              Tiket & Akses
            </div>
            <div style={{ fontSize: '0.88rem' }}>{event.ticketInformation}</div>
          </div>
        </div>

        <div
          style={{
            background: 'var(--bg-subtle)',
            padding: '0.75rem 0.9rem',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
          }}
        >
          <strong>Referensi:</strong> {event.source} (ID <code>{event.id}</code> • diperbarui{' '}
          {event.lastUpdated})
        </div>

        {status !== 'Selesai' && status !== 'Dibatalkan' && (
          <div
            style={{
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '0.85rem',
            }}
            className="stack-sm"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
              <Bell size={15} color="var(--brand-primary)" aria-hidden="true" />
              Pengingat Lokal Event
            </div>
            {existingReminder ? (
              <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="badge badge-success">
                  Pengingat aktif ({LEAD_TIME_LABELS[existingReminder.leadTime]})
                </span>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removeLocalReminder(event.id)}
                >
                  <BellOff size={14} aria-hidden="true" />
                  Batalkan
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <select
                  className="select"
                  style={{ maxWidth: 210 }}
                  aria-label="Waktu pengingat event"
                  value={leadTime}
                  onChange={(e) => setLeadTime(e.target.value as LocalReminder['leadTime'])}
                >
                  <option value="1_hour">1 jam sebelumnya</option>
                  <option value="1_day">1 hari sebelumnya</option>
                  <option value="3_days">3 hari sebelumnya</option>
                </select>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => addLocalReminder(event.id, event.title, event.event_date, leadTime)}
                >
                  <Bell size={14} aria-hidden="true" />
                  Pasang Pengingat
                </button>
              </div>
            )}
          </div>
        )}

        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            {event.officialUrl && (
              <a
                href={event.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
              >
                Portal Resmi
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            )}
          </div>
          <Link to={`/events/${event.id}`} onClick={onClose} className="btn btn-primary btn-sm">
            Buka Halaman Penuh
          </Link>
        </div>
      </div>
    </div>
  );
};
