import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  BellOff,
  Bookmark,
  BookmarkCheck,
  Calendar,
  ExternalLink,
  Info,
  MapPin,
  Ticket,
  UserCheck,
} from 'lucide-react';
import type { LocalReminder } from '../types/models';
import { useApp } from '../context/AppContext';
import { getEventById } from '../services/dataService';
import { computeEventStatus } from '../services/progressionService';
import { renderEventStatusBadge } from './EventsPage';
import { EmptyState } from '../components/StateFeedback';
import { EventMediaSlot } from '../components/EventMediaSlot';

export const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const ev = getEventById(id);
  const {
    state,
    isItemSaved,
    toggleSavedItem,
    addLocalReminder,
    removeLocalReminder,
  } = useApp();

  const existingReminder = ev
    ? state.reminders.find((r) => r.eventId === ev.id)
    : undefined;
  const [leadTime, setLeadTime] = useState<LocalReminder['leadTime']>(
    existingReminder?.leadTime ?? '1_day',
  );

  if (!ev) {
    return (
      <EmptyState
        title="Event tidak ditemukan"
        description="Agenda wisata yang Anda pilih tidak tersedia pada katalog demonstrasi."
      />
    );
  }

  const status = computeEventStatus(ev);
  const saved = isItemSaved('event', ev.id);

  return (
    <div className="stack-lg">
      <div className="row-between">
        <Link to="/events" className="btn btn-secondary btn-sm">
          <ArrowLeft size={16} aria-hidden="true" />
          Kembali ke Events
        </Link>

        <button
          type="button"
          className={`btn btn-sm ${saved ? 'btn-gold' : 'btn-primary'}`}
          aria-pressed={saved}
          onClick={() => toggleSavedItem('event', ev.id)}
        >
          {saved ? (
            <>
              <BookmarkCheck size={16} aria-hidden="true" />
              Event Tersimpan
            </>
          ) : (
            <>
              <Bookmark size={16} aria-hidden="true" />
              Simpan Event
            </>
          )}
        </button>
      </div>

      <div className="notice-banner notice-demo" role="note">
        <Info size={19} style={{ flexShrink: 0 }} aria-hidden="true" />
        <div>
          <strong>Data demonstrasi — bukan informasi event terverifikasi.</strong>{' '}
          Sumber: {ev.source} • Pembaruan terakhir: {ev.lastUpdated}.
        </div>
      </div>

      <article className="card">
        <EventMediaSlot event={ev} />
        <div className="card-body stack-md">
          <div className="chip-row">
            <span className="badge badge-brand">{ev.region}</span>
            <span className="badge badge-neutral">{ev.category}</span>
            {renderEventStatusBadge(status)}
          </div>

          <h1 style={{ margin: 0, fontSize: '1.75rem' }}>{ev.title}</h1>
          <p style={{ margin: 0, fontSize: '1rem', color: 'var(--text-secondary)' }}>
            {ev.description}
          </p>

          {ev.explicitCancelled && ev.cancellationReason && (
            <div className="notice-banner notice-error" role="alert">
              <div>
                <strong>Keterangan Pembatalan:</strong> {ev.cancellationReason}
              </div>
            </div>
          )}

          <div className="grid grid-2">
            <div
              style={{
                background: 'var(--bg-subtle)',
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
              }}
              className="stack-sm"
            >
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Calendar size={17} aria-hidden="true" />
                <strong>Waktu Pelaksanaan</strong>
              </div>
              <div>
                Tanggal: {ev.event_date}
                {ev.end_date ? ` s.d. ${ev.end_date}` : ''}
              </div>
              <div>
                Jam: {ev.startTime} – {ev.endTime} waktu setempat
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  alignItems: 'center',
                  marginTop: '0.35rem',
                }}
              >
                <MapPin size={17} aria-hidden="true" />
                <strong>Lokasi & Destinasi</strong>
              </div>
              <div>{ev.location}</div>
              <div>
                {ev.destination}, {ev.province}{' '}
                <Link
                  to={`/destinasi/${ev.destinationSlug}`}
                  style={{ fontWeight: 700, color: 'var(--brand-primary)' }}
                >
                  (Buka Halaman Destinasi)
                </Link>
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-subtle)',
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
              }}
              className="stack-sm"
            >
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <UserCheck size={17} aria-hidden="true" />
                <strong>Penyelenggara</strong>
              </div>
              <div>{ev.organizer}</div>

              <div
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  alignItems: 'center',
                  marginTop: '0.35rem',
                }}
              >
                <Ticket size={17} aria-hidden="true" />
                <strong>Informasi Tiket</strong>
              </div>
              <div>{ev.ticketInformation}</div>

              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                <strong>Referensi Data:</strong> ID <code>{ev.id}</code> • {ev.source} (
                {ev.lastUpdated})
              </div>

              {ev.officialUrl && (
                <div style={{ marginTop: '0.35rem' }}>
                  <a
                    href={ev.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    Tautan Informasi Lanjutan
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
            }}
            className="stack-sm"
          >
            <div className="row-between">
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
                Pengingat Lokal Event
              </h2>
              {existingReminder && (
                <span className="badge badge-success">Pengingat Tersimpan</span>
              )}
            </div>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Pengingat disimpan secara lokal di browser dan dapat dikelola pada
              halaman Profile Anda.
            </p>
            <div className="chip-row" style={{ alignItems: 'center' }}>
              <label htmlFor="reminder-lead" className="sr-only">
                Waktu pengingat sebelum acara
              </label>
              <select
                id="reminder-lead"
                className="select"
                style={{ width: 'auto', minWidth: '210px' }}
                value={leadTime}
                onChange={(e) =>
                  setLeadTime(e.target.value as LocalReminder['leadTime'])
                }
              >
                <option value="1_hour">1 jam sebelum mulai</option>
                <option value="1_day">1 hari sebelum mulai</option>
                <option value="3_days">3 hari sebelum mulai</option>
              </select>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() =>
                  addLocalReminder(ev.id, ev.title, ev.event_date, leadTime)
                }
              >
                <Bell size={15} aria-hidden="true" />
                {existingReminder ? 'Perbarui Pengingat' : 'Atur Pengingat Lokal'}
              </button>

              {existingReminder && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => removeLocalReminder(ev.id)}
                >
                  <BellOff size={15} aria-hidden="true" />
                  Hapus Pengingat
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};
