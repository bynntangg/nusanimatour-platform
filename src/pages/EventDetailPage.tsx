import React, { useMemo, useState } from 'react';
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
import { localizeEvent } from '../services/contentI18n';
import {
  t,
  translateEventCategory,
  translateLeadTime,
} from '../services/i18n';
import { renderEventStatusBadge } from './EventsPage';
import { EmptyState } from '../components/StateFeedback';

export const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const rawEvent = getEventById(id);
  const {
    state,
    isItemSaved,
    toggleSavedItem,
    addLocalReminder,
    removeLocalReminder,
  } = useApp();
  const lang = state.user.preferences.language;

  const ev = useMemo(
    () => (rawEvent ? localizeEvent(rawEvent, lang) : undefined),
    [rawEvent, lang],
  );

  const existingReminder = rawEvent
    ? state.reminders.find((r) => r.eventId === rawEvent.id)
    : undefined;
  const [leadTime, setLeadTime] = useState<LocalReminder['leadTime']>(
    existingReminder?.leadTime ?? '1_day',
  );

  if (!rawEvent || !ev) {
    return (
      <EmptyState
        title={t(lang, 'eventsEmptyTitle')}
        description={t(lang, 'eventsEmptyDesc')}
      />
    );
  }

  const status = computeEventStatus(rawEvent);
  const saved = isItemSaved('event', rawEvent.id);

  return (
    <div className="stack-lg">
      <div className="row-between">
        <Link to="/events" className="btn btn-secondary btn-sm">
          <ArrowLeft size={16} aria-hidden="true" />
          {t(lang, 'eventsBackList')}
        </Link>

        <button
          type="button"
          className={`btn btn-sm ${saved ? 'btn-gold' : 'btn-primary'}`}
          aria-pressed={saved}
          onClick={() => toggleSavedItem('event', rawEvent.id)}
        >
          {saved ? (
            <>
              <BookmarkCheck size={16} aria-hidden="true" />
              {t(lang, 'savedItem')}
            </>
          ) : (
            <>
              <Bookmark size={16} aria-hidden="true" />
              {t(lang, 'saveItem')}
            </>
          )}
        </button>
      </div>

      <div className="notice-banner notice-demo" role="note">
        <Info size={19} style={{ flexShrink: 0 }} aria-hidden="true" />
        <div>
          <strong>{t(lang, 'demoEventBanner')}.</strong> {ev.source} • {ev.lastUpdated}.
        </div>
      </div>

      <article className="card">
        <div className="card-body stack-md">
          <div className="chip-row">
            <span className="badge badge-brand">{ev.region}</span>
            <span className="badge badge-neutral">
              {translateEventCategory(lang, rawEvent.category)}
            </span>
            {renderEventStatusBadge(status, lang)}
          </div>

          <h1 style={{ margin: 0, fontSize: '1.75rem' }}>{ev.title}</h1>
          <p style={{ margin: 0, fontSize: '1rem', color: 'var(--text-secondary)' }}>
            {ev.description}
          </p>

          {ev.explicitCancelled && ev.cancellationReason && (
            <div className="notice-banner notice-error" role="alert">
              <div>{ev.cancellationReason}</div>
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
                <strong>{t(lang, 'homeScheduleLabel')}</strong>
              </div>
              <div>
                {ev.event_date}
                {ev.end_date ? ` — ${ev.end_date}` : ''}
              </div>
              <div>
                {ev.startTime} – {ev.endTime}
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
                <strong>
                  {t(lang, 'homeLocationLabel')} &amp; {t(lang, 'homeTourismAreaLabel')}
                </strong>
              </div>
              <div>{ev.location}</div>
              <div>
                {ev.destination}, {ev.province}{' '}
                <Link
                  to={`/destinasi/${ev.destinationSlug}`}
                  style={{ fontWeight: 700, color: 'var(--brand-primary)' }}
                >
                  ({t(lang, 'exploreButton')})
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
                <strong>{t(lang, 'eventsOrganizerLabel')}</strong>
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
                <strong>{t(lang, 'eventsTicketLabel')}</strong>
              </div>
              <div>{ev.ticketInformation}</div>

              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                <strong>{t(lang, 'detailSourcesLabel')}</strong> ID <code>{ev.id}</code> •{' '}
                {ev.source} ({ev.lastUpdated})
              </div>

              {ev.officialUrl && (
                <div style={{ marginTop: '0.35rem' }}>
                  <a
                    href={ev.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    {t(lang, 'eventsOfficialPortalBtn')}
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
                {t(lang, 'eventsReminderTitle')}
              </h2>
              {existingReminder && (
                <span className="badge badge-success">
                  {translateLeadTime(lang, existingReminder.leadTime)}
                </span>
              )}
            </div>
            <div className="chip-row" style={{ alignItems: 'center' }}>
              <label htmlFor="reminder-lead" className="sr-only">
                {t(lang, 'eventsReminderTitle')}
              </label>
              <select
                id="reminder-lead"
                className="select reminder-lead-select"
                value={leadTime}
                onChange={(e) => setLeadTime(e.target.value as LocalReminder['leadTime'])}
              >
                <option value="1_hour">{translateLeadTime(lang, '1_hour')}</option>
                <option value="1_day">{translateLeadTime(lang, '1_day')}</option>
                <option value="3_days">{translateLeadTime(lang, '3_days')}</option>
              </select>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => addLocalReminder(ev.id, ev.title, ev.event_date, leadTime)}
              >
                <Bell size={15} aria-hidden="true" />
                {existingReminder
                  ? t(lang, 'eventsUpdateReminderBtn')
                  : t(lang, 'eventsSetReminderBtn')}
              </button>

              {existingReminder && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => removeLocalReminder(ev.id)}
                >
                  <BellOff size={15} aria-hidden="true" />
                  {t(lang, 'eventsRemoveReminderBtn')}
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};
