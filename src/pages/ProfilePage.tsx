import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Camera,
  CheckCircle2,
  Compass,
  Edit3,
  RotateCcw,
  Settings,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  QUESTS,
  REGIONS,
  getDestinationBySlug,
  getEventById,
} from '../services/dataService';
import { getExploredRegions } from '../services/progressionService';
import {
  EXPLORER_CHARACTERS,
  ExplorerCharacterArtwork,
  resolveExplorerCharacter,
} from '../components/ExplorerCharacter';
import { ExplorerPassportStampBar } from '../components/PageVisuals';
import { BadgeCollectionSection } from '../components/BadgeCollectionSection';
import {
  localizeCharacter,
  localizeDestination,
  localizeEvent,
  localizeLevelInfo,
  localizeQuest,
} from '../services/contentI18n';
import {
  getLocaleTag,
  t,
  tr,
  translateExplorationSource,
  translateLeadTime,
} from '../services/i18n';

export const ProfilePage: React.FC = () => {
  const {
    state,
    levelInfo,
    badgeEvaluations,
    exploredSlugs,
    toggleSavedItem,
    removeLocalReminder,
    removeVisitorUpload,
    updateProfile,
  } = useApp();
  const lang = state.user.preferences.language;
  const localizedLevel = useMemo(
    () => localizeLevelInfo(levelInfo, lang),
    [levelInfo, lang],
  );

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(state.user.name);
  const [characterModalOpen, setCharacterModalOpen] = useState(false);
  const [savedModalOpen, setSavedModalOpen] = useState(false);
  const [remindersModalOpen, setRemindersModalOpen] = useState(false);

  const rawCharacter = useMemo(
    () => resolveExplorerCharacter(state.user.avatar),
    [state.user.avatar],
  );
  const activeCharacter = useMemo(
    () => localizeCharacter(rawCharacter, lang),
    [rawCharacter, lang],
  );
  const localizedCharacters = useMemo(
    () => EXPLORER_CHARACTERS.map((ch) => localizeCharacter(ch, lang)),
    [lang],
  );

  useEffect(() => {
    if (!characterModalOpen && !savedModalOpen && !remindersModalOpen) return undefined;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCharacterModalOpen(false);
        setSavedModalOpen(false);
        setRemindersModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [characterModalOpen, savedModalOpen, remindersModalOpen]);

  const exploredRegions = useMemo(
    () => getExploredRegions(state.explorations, DESTINATIONS),
    [state.explorations],
  );

  const completedQuests = useMemo(
    () =>
      QUESTS.filter((q) => Boolean(state.userQuests[q.id]?.completed_at)).map((q) =>
        localizeQuest(q, lang),
      ),
    [state.userQuests, lang],
  );

  const savedDestinations = useMemo(
    () =>
      state.savedItems
        .filter((s) => s.itemType === 'destination')
        .map((s) => getDestinationBySlug(s.itemSlug))
        .filter((d): d is NonNullable<typeof d> => Boolean(d))
        .map((d) => localizeDestination(d, lang)),
    [state.savedItems, lang],
  );

  const savedEvents = useMemo(
    () =>
      state.savedItems
        .filter((s) => s.itemType === 'event')
        .map((s) => getEventById(s.itemSlug))
        .filter((e): e is NonNullable<typeof e> => Boolean(e))
        .map((ev) => localizeEvent(ev, lang)),
    [state.savedItems, lang],
  );

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(nameDraft);
    setEditingName(false);
  };

  const totalSaved = savedDestinations.length + savedEvents.length;

  return (
    <div className="stack-lg">
      {/* Compact Unified Yellow Profile Hero */}
      <section className="page-hero-banner profile-hero-banner" aria-label={t(lang, 'hdrProfileTitle')}>
        <div className="profile-hero-stack">
          <div className="profile-hero-top">
            <button
              type="button"
              className="profile-character-hero-frame character-hero-trigger"
              style={{ '--char-accent': activeCharacter.accent } as React.CSSProperties}
              aria-label={tr(lang, {
                id: `Pilih Karakter Penjelajah (${activeCharacter.name})`,
                en: `Choose Explorer Character (${activeCharacter.name})`,
                ja: `探検キャラクターを選択 (${activeCharacter.name})`,
                zh: `选择探索者角色 (${activeCharacter.name})`,
                ko: `탐험가 캐릭터 선택 (${activeCharacter.name})`,
                fr: `Choisir le personnage (${activeCharacter.name})`,
              })}
              onClick={() => setCharacterModalOpen(true)}
            >
              <ExplorerCharacterArtwork
                characterId={activeCharacter.id}
                className="profile-hero-char-svg"
              />
              <span className="profile-character-role-pill">{activeCharacter.role}</span>
            </button>

            <div className="profile-hero-meta">
              <div className="profile-hero-badges" style={{ gap: '0.45rem' }}>
                <span className="badge badge-gold profile-mini-badge">
                  Lv.{localizedLevel.level} • {localizedLevel.title}
                </span>
                <span className="retro-mono-kicker" style={{ color: 'var(--ink)' }}>
                  {activeCharacter.name}
                </span>
              </div>

              {!editingName ? (
                <div className="profile-name-row">
                  <h1 className="profile-hero-name">{state.user.name}</h1>
                  <button
                    type="button"
                    className="icon-btn profile-edit-icon-btn"
                    aria-label={tr(lang, {
                      id: 'Ubah nama profil',
                      en: 'Edit profile name',
                      ja: 'プロフィール名を編集',
                      zh: '修改个人昵称',
                      ko: '프로필 이름 수정',
                      fr: 'Modifier le nom du profil',
                    })}
                    onClick={() => {
                      setNameDraft(state.user.name);
                      setEditingName(true);
                    }}
                  >
                    <Edit3 size={14} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSaveName} className="profile-name-edit-form">
                  <label htmlFor="profile-name-input" className="sr-only">
                    Name
                  </label>
                  <input
                    id="profile-name-input"
                    type="text"
                    className="input profile-name-input"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                  />
                  <button type="submit" className="btn btn-gold btn-sm">
                    {t(lang, 'saveItem')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-hero-glass btn-sm"
                    onClick={() => setEditingName(false)}
                  >
                    {t(lang, 'setCancelBtn')}
                  </button>
                </form>
              )}

              <div className="profile-hero-actions">
                <button
                  type="button"
                  className="btn btn-sm btn-gold profile-hero-action-btn"
                  aria-label={t(lang, 'profileChangeCharBtn')}
                  onClick={() => setCharacterModalOpen(true)}
                >
                  <Sparkles size={13} aria-hidden="true" />
                  {t(lang, 'profileChangeCharBtn')}
                </button>
                <Link
                  to="/pengaturan"
                  className="btn btn-sm btn-hero-glass profile-hero-action-btn"
                >
                  <Settings size={13} aria-hidden="true" />
                  {t(lang, 'profileSettingsBtn')}
                </Link>
              </div>
            </div>
          </div>

          <div className="profile-stats-row">
            <div className="hero-stat-box">
              <div className="hero-stat-lbl">{t(lang, 'profileXpLevelLbl')}</div>
              <div className="hero-stat-val">
                {state.user.total_xp} XP • Lv.{localizedLevel.level}
              </div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-lbl">{t(lang, 'profileDestLbl')}</div>
              <div className="hero-stat-val">
                {exploredSlugs.length}/{DESTINATIONS.length} ({exploredRegions.length}/6)
              </div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-lbl">{t(lang, 'profileQuestBadgeLbl')}</div>
              <div className="hero-stat-val">
                {completedQuests.length}/{QUESTS.length} • {state.unlockedBadges.length}/
                {badgeEvaluations.length}
              </div>
            </div>
          </div>

          <div
            className="row-between"
            style={{
              fontSize: '0.78rem',
              color: 'rgba(36, 36, 36, 0.78)',
              marginTop: '0.2rem',
              flexWrap: 'wrap',
              gap: '0.4rem',
            }}
          >
            <span>
              {t(lang, 'questArenaPassedVal', { n: state.completedQuizzes.length })} •{' '}
              {t(lang, 'uplCountBadge', { n: (state.visitorUploads ?? []).length })}
            </span>
            <Link
              to="/pengaturan#privacy-heading"
              style={{
                fontWeight: 700,
                color: '#242424',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                textDecoration: 'none',
              }}
            >
              <RotateCcw size={12} aria-hidden="true" />
              {t(lang, 'profileResetLink')}
            </Link>
          </div>
        </div>
      </section>

      {/* Compact 2-Column Quick Modal Triggers */}
      <div className="profile-quick-tiles">
        <button
          type="button"
          className="card profile-quick-tile"
          onClick={() => setSavedModalOpen(true)}
        >
          <div className="card-body profile-quick-tile-body">
            <div className="row-between" style={{ width: '100%' }}>
              <span className="quick-action-icon-box" aria-hidden="true">
                <Bookmark size={16} />
              </span>
              <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '0.96rem', color: 'var(--ink)' }}>
                {totalSaved}
              </strong>
            </div>
            <div className="profile-quick-tile-text">
              <strong>{t(lang, 'profileSavedTitle')}</strong>
              <span>{t(lang, 'profileSavedSub')}</span>
            </div>
          </div>
        </button>

        <button
          type="button"
          className="card profile-quick-tile"
          onClick={() => setRemindersModalOpen(true)}
        >
          <div className="card-body profile-quick-tile-body">
            <div className="row-between" style={{ width: '100%' }}>
              <span className="quick-action-icon-box" aria-hidden="true">
                <Bell size={16} />
              </span>
              <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '0.96rem', color: 'var(--ink)' }}>
                {state.reminders.length}
              </strong>
            </div>
            <div className="profile-quick-tile-text">
              <strong>{t(lang, 'profileRemindersTitle')}</strong>
              <span>{t(lang, 'profileRemindersSub')}</span>
            </div>
          </div>
        </button>
      </div>

      {/* Paspor Jelajah 6 Wilayah */}
      <ExplorerPassportStampBar
        regions={REGIONS}
        exploredRegionIds={exploredRegions}
      />

      {/* Badge Pencapaian */}
      <BadgeCollectionSection
        headingId="profile-badges-heading"
        title={t(lang, 'profileBadgeHeading')}
        headerRight={
          <span className="retro-mono-kicker" style={{ color: 'var(--ink)' }}>
            {t(lang, 'profileEarnedRatio', {
              unlocked: state.unlockedBadges.length,
              total: badgeEvaluations.length,
            })}
          </span>
        }
        evaluations={badgeEvaluations}
      />

      {/* Exploration History & Completed Quests */}
      <div className="grid grid-2">
        <section className="card" aria-labelledby="exploration-history-heading">
          <div className="card-body stack-sm">
            <h2 id="exploration-history-heading" className="profile-section-heading">
              <Compass size={17} color="var(--brand-primary)" aria-hidden="true" />
              {t(lang, 'profileHistoryHeading', { n: state.explorations.length })}
            </h2>

            {state.explorations.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                {t(lang, 'profileHistoryEmpty')}
              </p>
            ) : (
              state.explorations.map((exp) => {
                const rawDest = getDestinationBySlug(exp.destination_slug);
                if (!rawDest) return null;
                const dest = localizeDestination(rawDest, lang);
                return (
                  <div key={exp.id} className="profile-list-row">
                    <div className="profile-list-main">
                      <Link to={`/destinasi/${dest.slug}`} className="profile-list-title">
                        {dest.name}
                      </Link>
                      <div className="profile-list-meta">
                        {tr(lang, {
                          id: 'Sumber',
                          en: 'Source',
                          ja: '記録元',
                          zh: '来源',
                          ko: '경로',
                          fr: 'Source',
                        })}
                        : {translateExplorationSource(lang, exp.source)} •{' '}
                        {new Date(exp.explored_at).toLocaleDateString(getLocaleTag(lang))}
                      </div>
                    </div>
                    <span className="retro-mono-kicker" style={{ color: 'var(--ink)' }}>
                      {dest.region}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="card" aria-labelledby="completed-quests-heading">
          <div className="card-body stack-sm">
            <h2 id="completed-quests-heading" className="profile-section-heading">
              <Trophy size={17} color="#FFC928" aria-hidden="true" />
              {t(lang, 'profileCompletedHeading', {
                done: completedQuests.length,
                total: QUESTS.length,
              })}
            </h2>

            {completedQuests.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                {t(lang, 'profileCompletedEmpty')}
              </p>
            ) : (
              completedQuests.map((q) => (
                <div key={q.id} className="profile-list-row">
                  <div className="profile-list-main">
                    <strong className="profile-list-title">{q.title}</strong>
                    <div className="profile-list-meta">{q.targetLabel}</div>
                  </div>
                  <span className="badge badge-success profile-row-badge">
                    <CheckCircle2 size={13} aria-hidden="true" />+{q.reward_xp} XP
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Kenangan Foto & Animasi Kunjungan */}
      <section className="card" aria-labelledby="profile-uploads-heading">
        <div className="card-body stack-sm">
          <div className="row-between">
            <h2 id="profile-uploads-heading" className="profile-section-heading">
              <Camera size={17} color="var(--brand-primary)" aria-hidden="true" />
              {t(lang, 'profileUploadsHeading', {
                n: (state.visitorUploads ?? []).length,
              })}
            </h2>
            <Link to="/destinasi" className="btn btn-secondary btn-sm">
              {t(lang, 'questExploreDestBtn')}
            </Link>
          </div>

          {(state.visitorUploads ?? []).length === 0 ? (
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              {t(lang, 'profileUploadsEmpty')}
            </p>
          ) : (
            <div className="stack-sm">
              {(state.visitorUploads ?? []).map((item) => {
                const rawDest = getDestinationBySlug(item.destination_slug);
                const locName = rawDest
                  ? localizeDestination(rawDest, lang).name
                  : item.destination_name;
                return (
                  <div key={item.id} className="profile-list-row">
                    <div className="profile-list-main">
                      <Link
                        to={`/destinasi/${item.destination_slug}`}
                        className="profile-list-title"
                      >
                        {locName} — {item.caption}
                      </Link>
                      <div className="profile-list-meta">
                        {item.media_type === 'animation'
                          ? t(lang, 'uplTypeAnim')
                          : t(lang, 'uplTypePhoto')}{' '}
                        • {new Date(item.uploaded_at).toLocaleDateString(getLocaleTag(lang))}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      aria-label={`${t(lang, 'uplDeleteBtn')} ${item.caption}`}
                      onClick={() => removeVisitorUpload(item.id)}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      {t(lang, 'uplDeleteBtn')}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Modal: Item Tersimpan */}
      {savedModalOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSavedModalOpen(false);
          }}
        >
          <div
            className="modal-card stack-md"
            role="dialog"
            aria-modal="true"
            aria-label={t(lang, 'profileSavedTitle')}
          >
            <div className="row-between">
              <h2 style={{ margin: 0, fontSize: '1.12rem' }}>
                {t(lang, 'profileSavedTitle')} ({totalSaved})
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label={t(lang, 'langCloseBtn')}
                onClick={() => setSavedModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            {totalSaved === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {t(lang, 'profileHistoryEmpty')}
              </p>
            ) : (
              <div className="stack-sm">
                {savedDestinations.map((d) => (
                  <div key={d.slug} className="profile-list-row">
                    <div>
                      <Link
                        to={`/destinasi/${d.slug}`}
                        style={{ fontWeight: 700, textDecoration: 'none' }}
                        onClick={() => setSavedModalOpen(false)}
                      >
                        {d.name}
                      </Link>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {t(lang, 'navDestinations')} • {d.province}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      aria-label={`${t(lang, 'uplDeleteBtn')} ${d.name}`}
                      onClick={() => toggleSavedItem('destination', d.slug)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      {t(lang, 'uplDeleteBtn')}
                    </button>
                  </div>
                ))}
                {savedEvents.map((ev) => (
                  <div key={ev.id} className="profile-list-row">
                    <div>
                      <Link
                        to={`/events/${ev.id}`}
                        style={{ fontWeight: 700, textDecoration: 'none' }}
                        onClick={() => setSavedModalOpen(false)}
                      >
                        {ev.title}
                      </Link>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {t(lang, 'navEvents')} • {ev.event_date}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      aria-label={`${t(lang, 'uplDeleteBtn')} ${ev.title}`}
                      onClick={() => toggleSavedItem('event', ev.id)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      {t(lang, 'uplDeleteBtn')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Pengingat Lokal */}
      {remindersModalOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRemindersModalOpen(false);
          }}
        >
          <div
            className="modal-card stack-md"
            role="dialog"
            aria-modal="true"
            aria-label={t(lang, 'profileRemindersTitle')}
          >
            <div className="row-between">
              <h2 style={{ margin: 0, fontSize: '1.12rem' }}>
                {t(lang, 'profileRemindersTitle')} ({state.reminders.length})
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label={t(lang, 'langCloseBtn')}
                onClick={() => setRemindersModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            {state.reminders.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {t(lang, 'profileRemindersSub')}
              </p>
            ) : (
              <div className="stack-sm">
                {state.reminders.map((rem) => {
                  const rawEv = getEventById(rem.eventId);
                  const title = rawEv ? localizeEvent(rawEv, lang).title : rem.eventTitle;
                  return (
                    <div key={rem.id} className="profile-list-row">
                      <div>
                        <Link
                          to={`/events/${rem.eventId}`}
                          style={{ fontWeight: 700, textDecoration: 'none' }}
                          onClick={() => setRemindersModalOpen(false)}
                        >
                          {title}
                        </Link>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {rem.eventDate} • {translateLeadTime(lang, rem.leadTime)}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => removeLocalReminder(rem.eventId)}
                      >
                        {t(lang, 'uplDeleteBtn')}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Pilih Karakter Penjelajah */}
      {characterModalOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCharacterModalOpen(false);
          }}
        >
          <div
            className="modal-card character-picker-modal stack-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="character-modal-title"
          >
            <div className="row-between">
              <div>
                <span className="eyebrow">{t(lang, 'profileCharModalKicker')}</span>
                <h2 id="character-modal-title" style={{ margin: '0.2rem 0 0', fontSize: '1.22rem' }}>
                  {t(lang, 'profileCharModalTitle', { n: EXPLORER_CHARACTERS.length })}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-label={t(lang, 'vidFsClose')}
                onClick={() => setCharacterModalOpen(false)}
              >
                <X size={16} aria-hidden="true" />
                {t(lang, 'vidFsClose')}
              </button>
            </div>

            <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {t(lang, 'profileCharModalDesc')}
              </p>
              <span className="badge badge-gold">
                <Sparkles size={13} aria-hidden="true" />
                {t(lang, 'onbActiveCharPrefix')}: {activeCharacter.name}
              </span>
            </div>

            <div
              className="explorer-characters-grid character-modal-grid"
              role="group"
              aria-label={t(lang, 'profileCharModalKicker')}
            >
              {localizedCharacters.map((char) => {
                const selected = activeCharacter.id === char.id;
                return (
                  <button
                    key={char.id}
                    type="button"
                    className={`character-choice-card ${selected ? 'selected' : ''}`}
                    style={{ '--char-accent': char.accent } as React.CSSProperties}
                    aria-pressed={selected}
                    aria-label={tr(lang, {
                      id: `Pilih karakter ${char.name} — ${char.role}`,
                      en: `Choose ${char.name} — ${char.role}`,
                      ja: `${char.name}を選択 — ${char.role}`,
                      zh: `选择角色 ${char.name} — ${char.role}`,
                      ko: `${char.name} 캐릭터 선택 — ${char.role}`,
                      fr: `Choisir ${char.name} — ${char.role}`,
                    })}
                    onClick={() => updateProfile(state.user.name, char.id)}
                  >
                    <div className="character-choice-stage">
                      <ExplorerCharacterArtwork
                        characterId={char.id}
                        className="explorer-char-svg"
                      />
                    </div>
                    <div className="character-choice-info">
                      <div className="character-choice-name">{char.name}</div>
                      <div className="character-choice-role">{char.role}</div>
                      <p className="character-choice-spec">{char.specialty}</p>
                      <span
                        className={`badge ${selected ? 'badge-gold' : 'badge-neutral'}`}
                        style={{ marginTop: 'auto', fontSize: '0.72rem' }}
                      >
                        {selected ? (
                          <>
                            <CheckCircle2 size={12} aria-hidden="true" />
                            {t(lang, 'profileCharUsed')}
                          </>
                        ) : (
                          t(lang, 'profileCharPick')
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {t(lang, 'setSavedToast')}
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setCharacterModalOpen(false)}
              >
                {t(lang, 'profileCharDone')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
