import React, { useEffect, useMemo, useState } from 'react';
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
import type { CulturalEvent, EventStatus, LanguageCode, LocalReminder } from '../types/models';
import { useApp } from '../context/AppContext';
import { computeEventStatus } from '../services/progressionService';
import { localizeEvent } from '../services/contentI18n';
import {
  t,
  tr,
  translateEventCategory,
  translateEventStatus,
  translateLeadTime,
} from '../services/i18n';

interface EventDetailModalProps {
  event: CulturalEvent | null;
  onClose: () => void;
}

export const EventStatusBadge: React.FC<{ status: EventStatus }> = ({ status }) => {
  const { state } = useApp();
  const lang = state.user.preferences.language;
  const label = translateEventStatus(lang, status);

  if (status === 'Sedang Berlangsung') {
    return (
      <span className="badge badge-success">
        <Sparkles size={13} aria-hidden="true" />
        {label}
      </span>
    );
  }
  if (status === 'Akan Datang') {
    return (
      <span className="badge badge-info">
        <Clock size={13} aria-hidden="true" />
        {label}
      </span>
    );
  }
  if (status === 'Selesai') {
    return (
      <span className="badge badge-neutral">
        <CheckCircle2 size={13} aria-hidden="true" />
        {label}
      </span>
    );
  }
  return (
    <span className="badge badge-danger">
      <Ban size={13} aria-hidden="true" />
      {label}
    </span>
  );
};

export const EventDetailModal: React.FC<EventDetailModalProps> = ({ event, onClose }) => {
  const { state, isItemSaved, toggleSavedItem, addLocalReminder, removeLocalReminder } = useApp();
  const lang: LanguageCode = state.user.preferences.language;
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

  const locEvent = useMemo(
    () => (event ? localizeEvent(event, lang) : null),
    [event, lang],
  );

  if (!event || !locEvent) return null;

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
          <span className="eyebrow">{t(lang, 'homeEventDetailBtn')}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            aria-label={tr(lang, {
              id: 'Tutup detail event',
              en: 'Close event details',
              ja: 'イベント詳細を閉じる',
              zh: '关闭活动详情',
              ko: '행사 상세 닫기',
              fr: 'Fermer les détails de l’événement',
            })}
          >
            <X size={16} aria-hidden="true" />
            {t(lang, 'vidFsClose')}
          </button>
        </div>

        {event.isDemo ? (
          <div className="banner banner-info" role="note">
            <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <div>
              <strong>{t(lang, 'demoEventBanner')}.</strong>
            </div>
          </div>
        ) : (
          <div className="banner banner-gold" role="note">
            <Sparkles size={16} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <div>
              <strong>{t(lang, 'eventsPeriodCurated')}.</strong>
            </div>
          </div>
        )}

        {status === 'Dibatalkan' && (
          <div className="banner banner-danger" role="alert">
            <Ban size={16} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <div>
              <strong>{translateEventStatus(lang, 'Dibatalkan')}.</strong>{' '}
              {locEvent.cancellationReason || ''}
            </div>
          </div>
        )}

        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
          <div className="chip-row">
            <span className={`badge ${event.isDemo ? 'badge-neutral' : 'badge-gold'}`}>
              {event.isDemo
                ? tr(lang, {
                    id: 'Agenda Simulasi',
                    en: 'Simulation Agenda',
                    ja: 'デモ予定',
                    zh: '模拟日程',
                    ko: '시뮬레이션 일정',
                    fr: 'Agenda Simulation',
                  })
                : t(lang, 'eventsPeriodCurated')}
            </span>
            <span className="badge badge-brand">{locEvent.region}</span>
            <span className="badge badge-neutral">
              {translateEventCategory(lang, event.category)}
            </span>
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
            {saved
              ? tr(lang, {
                  id: 'Event Tersimpan',
                  en: 'Event Saved',
                  ja: 'イベント保存済み',
                  zh: '已收藏活动',
                  ko: '행사 저장됨',
                  fr: 'Événement enregistré',
                })
              : tr(lang, {
                  id: 'Simpan Event',
                  en: 'Save Event',
                  ja: 'イベントを保存',
                  zh: '收藏活动',
                  ko: '행사 저장',
                  fr: 'Enregistrer l’événement',
                })}
          </button>
        </div>

        <h2 id="event-modal-title" style={{ margin: 0 }}>
          {locEvent.title}
        </h2>

        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.96rem' }}>
          {locEvent.description}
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
              {t(lang, 'homeScheduleLabel')}
            </div>
            <div style={{ fontSize: '0.88rem' }}>
              {event.event_date}
              {event.end_date ? ` — ${event.end_date}` : ''} ({event.startTime}–{event.endTime})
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
              {t(lang, 'homeLocationLabel')} &amp; {t(lang, 'homeTourismAreaLabel')}
            </div>
            <div style={{ fontSize: '0.88rem' }}>
              {locEvent.location} • {locEvent.province}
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
              {locEvent.destination}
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
              {t(lang, 'eventsOrganizerLabel')}
            </div>
            <div style={{ fontSize: '0.88rem' }}>{locEvent.organizer}</div>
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
              {t(lang, 'eventsTicketLabel')}
            </div>
            <div style={{ fontSize: '0.88rem' }}>{locEvent.ticketInformation}</div>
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
          <strong>{t(lang, 'detailSourcesLabel')}</strong> {locEvent.source} (ID{' '}
          <code>{event.id}</code> • {event.lastUpdated})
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
              {t(lang, 'eventsReminderTitle')}
            </div>
            {existingReminder ? (
              <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="badge badge-success">
                  {translateLeadTime(lang, existingReminder.leadTime)}
                </span>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removeLocalReminder(event.id)}
                >
                  <BellOff size={14} aria-hidden="true" />
                  {t(lang, 'eventsCancelBtn')}
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <select
                  className="select"
                  style={{ maxWidth: 210 }}
                  aria-label={t(lang, 'eventsReminderTitle')}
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
                  onClick={() =>
                    addLocalReminder(event.id, locEvent.title, event.event_date, leadTime)
                  }
                >
                  <Bell size={14} aria-hidden="true" />
                  {t(lang, 'eventsSetReminderBtn')}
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
                {t(lang, 'eventsOfficialPortalBtn')}
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            )}
          </div>
          <Link to={`/events/${event.id}`} onClick={onClose} className="btn btn-primary btn-sm">
            {t(lang, 'eventsOpenFullBtn')}
          </Link>
        </div>
      </div>
    </div>
  );
};
