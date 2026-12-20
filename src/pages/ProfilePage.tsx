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
import { AchievementBadgeCard } from '../components/AchievementBadgeCard';

const SOURCE_LABELS: Record<string, string> = {
  map: 'Peta / Explore',
  qr: 'Pindai QR Code',
  search: 'Pencarian',
  recommendation: 'Rekomendasi Terdekat',
};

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

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(state.user.name);
  const [characterModalOpen, setCharacterModalOpen] = useState(false);
  const [savedModalOpen, setSavedModalOpen] = useState(false);
  const [remindersModalOpen, setRemindersModalOpen] = useState(false);

  const activeCharacter = useMemo(
    () => resolveExplorerCharacter(state.user.avatar),
    [state.user.avatar],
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
      QUESTS.filter((q) => Boolean(state.userQuests[q.id]?.completed_at)),
    [state.userQuests],
  );

  const savedDestinations = useMemo(
    () =>
      state.savedItems
        .filter((s) => s.itemType === 'destination')
        .map((s) => getDestinationBySlug(s.itemSlug))
        .filter((d): d is NonNullable<typeof d> => Boolean(d)),
    [state.savedItems],
  );

  const savedEvents = useMemo(
    () =>
      state.savedItems
        .filter((s) => s.itemType === 'event')
        .map((s) => getEventById(s.itemSlug))
        .filter((e): e is NonNullable<typeof e> => Boolean(e)),
    [state.savedItems],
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
      <section className="page-hero-banner profile-hero-banner" aria-label="Explorer Profile">
        <div className="profile-hero-stack">
          <div className="profile-hero-top">
            <button
              type="button"
              className="profile-character-hero-frame character-hero-trigger"
              style={{ '--char-accent': activeCharacter.accent } as React.CSSProperties}
              aria-label={`Buka pilihan karakter dari potret ${activeCharacter.name}`}
              onClick={() => setCharacterModalOpen(true)}
            >
              <ExplorerCharacterArtwork
                characterId={activeCharacter.id}
                className="profile-hero-char-svg"
              />
              <span className="profile-character-role-pill">{activeCharacter.role}</span>
            </button>

            <div className="profile-hero-meta">
              <div className="profile-hero-badges">
                <span className="badge badge-gold profile-mini-badge">
                  Lv.{levelInfo.level} • {levelInfo.title}
                </span>
                <span className="badge badge-neutral profile-char-badge">
                  <Sparkles size={11} aria-hidden="true" />
                  {activeCharacter.name}
                </span>
              </div>

              {!editingName ? (
                <div className="profile-name-row">
                  <h1 className="profile-hero-name">{state.user.name}</h1>
                  <button
                    type="button"
                    className="icon-btn profile-edit-icon-btn"
                    aria-label="Ubah nama profil"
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
                    Nama Pengguna
                  </label>
                  <input
                    id="profile-name-input"
                    type="text"
                    className="input profile-name-input"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                  />
                  <button type="submit" className="btn btn-gold btn-sm">
                    Simpan
                  </button>
                  <button
                    type="button"
                    className="btn btn-hero-glass btn-sm"
                    onClick={() => setEditingName(false)}
                  >
                    Batal
                  </button>
                </form>
              )}

              <div className="profile-hero-actions">
                <button
                  type="button"
                  className="btn btn-sm btn-gold profile-hero-action-btn"
                  aria-label="Pilih Karakter Penjelajah"
                  onClick={() => setCharacterModalOpen(true)}
                >
                  <Sparkles size={13} aria-hidden="true" />
                  Ganti Karakter
                </button>
                <Link
                  to="/pengaturan"
                  className="btn btn-sm btn-hero-glass profile-hero-action-btn"
                >
                  <Settings size={13} aria-hidden="true" />
                  Pengaturan
                </Link>
              </div>
            </div>
          </div>

          <div className="profile-stats-row">
            <div className="hero-stat-box">
              <div className="hero-stat-lbl">XP &amp; Level</div>
              <div className="hero-stat-val">
                {state.user.total_xp} XP • Lv.{levelInfo.level}
              </div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-lbl">Destinasi</div>
              <div className="hero-stat-val">
                {exploredSlugs.length}/{DESTINATIONS.length} ({exploredRegions.length}/6)
              </div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-lbl">Quest &amp; Badge</div>
              <div className="hero-stat-val">
                {completedQuests.length}/{QUESTS.length} • {state.unlockedBadges.length}/
                {badgeEvaluations.length}
              </div>
            </div>
          </div>

          <div className="row-between" style={{ fontSize: '0.78rem', color: 'rgba(36, 36, 36, 0.78)', marginTop: '0.2rem', flexWrap: 'wrap', gap: '0.4rem' }}>
            <span>
              Kuis Lulus: {state.completedQuizzes.length} • Unggahan Kunjungan:{' '}
              {(state.visitorUploads ?? []).length}
            </span>
            <Link to="/pengaturan#privacy-heading" style={{ fontWeight: 700, color: '#242424', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', textDecoration: 'none' }}>
              <RotateCcw size={12} aria-hidden="true" />
              Kelola / Reset ke 0
            </Link>
          </div>
        </div>
      </section>

      {/* Compact 2-Column Quick Modal Triggers for Tersimpan & Pengingat */}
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
              <span className="badge badge-neutral profile-quick-count">{totalSaved}</span>
            </div>
            <div className="profile-quick-tile-text">
              <strong>Tersimpan</strong>
              <span>Favorit destinasi &amp; event</span>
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
              <span className="badge badge-neutral profile-quick-count">
                {state.reminders.length}
              </span>
            </div>
            <div className="profile-quick-tile-text">
              <strong>Pengingat Event</strong>
              <span>Jadwal acara budaya lokal</span>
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
      <section aria-labelledby="profile-badges-heading">
        <div className="section-header" style={{ marginBottom: '0.65rem' }}>
          <h2 id="profile-badges-heading" className="section-title passport-heading">
            Badge Pencapaian
          </h2>
          <span className="badge badge-gold profile-row-badge">
            {state.unlockedBadges.length}/{badgeEvaluations.length} Diraih
          </span>
        </div>

        <div className="grid badge-cards-grid">
          {badgeEvaluations.map((ev) => (
            <AchievementBadgeCard key={ev.badge.id} evaluation={ev} />
          ))}
        </div>
      </section>

      {/* Exploration History & Completed Quests */}
      <div className="grid grid-2">
        <section className="card" aria-labelledby="exploration-history-heading">
          <div className="card-body stack-sm">
            <h2
              id="exploration-history-heading"
              className="profile-section-heading"
            >
              <Compass size={17} color="var(--brand-primary)" aria-hidden="true" />
              Riwayat Eksplorasi ({state.explorations.length})
            </h2>

            {state.explorations.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                Belum ada destinasi yang dibuka. Jelajahi dari peta atau QR Code.
              </p>
            ) : (
              state.explorations.map((exp) => {
                const dest = getDestinationBySlug(exp.destination_slug);
                if (!dest) return null;
                return (
                  <div key={exp.id} className="profile-list-row">
                    <div className="profile-list-main">
                      <Link
                        to={`/destinasi/${dest.slug}`}
                        className="profile-list-title"
                      >
                        {dest.name}
                      </Link>
                      <div className="profile-list-meta">
                        Sumber: {SOURCE_LABELS[exp.source] ?? exp.source} •{' '}
                        {new Date(exp.explored_at).toLocaleDateString('id-ID')}
                      </div>
                    </div>
                    <span className="badge badge-brand profile-row-badge">{dest.region}</span>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="card" aria-labelledby="completed-quests-heading">
          <div className="card-body stack-sm">
            <h2
              id="completed-quests-heading"
              className="profile-section-heading"
            >
              <Trophy size={17} color="#FFC928" aria-hidden="true" />
              Tantangan Diselesaikan ({completedQuests.length}/{QUESTS.length})
            </h2>

            {completedQuests.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                Belum ada tantangan yang selesai. Buka destinasi untuk memenuhi Quest.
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
              Kenangan Kunjungan Diunggah ({(state.visitorUploads ?? []).length})
            </h2>
            <Link to="/destinasi" className="btn btn-secondary btn-sm">
              Jelajahi Destinasi
            </Link>
          </div>

          {(state.visitorUploads ?? []).length === 0 ? (
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              Belum ada foto atau animasi kunjungan yang diunggah. Buka detail destinasi setelah berkunjung untuk mengunggah momen perjalanan Anda.
            </p>
          ) : (
            <div className="stack-sm">
              {(state.visitorUploads ?? []).map((item) => (
                <div key={item.id} className="profile-list-row">
                  <div className="profile-list-main">
                    <Link
                      to={`/destinasi/${item.destination_slug}`}
                      className="profile-list-title"
                    >
                      {item.destination_name} — {item.caption}
                    </Link>
                    <div className="profile-list-meta">
                      {item.media_type === 'animation' ? 'Animasi' : 'Foto'} •{' '}
                      {new Date(item.uploaded_at).toLocaleDateString('id-ID')}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    aria-label={`Hapus unggahan ${item.caption}`}
                    onClick={() => removeVisitorUpload(item.id)}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    Hapus
                  </button>
                </div>
              ))}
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
          <div className="modal-card stack-md" role="dialog" aria-modal="true" aria-label="Destinasi dan Event Tersimpan">
            <div className="row-between">
              <h2 style={{ margin: 0, fontSize: '1.12rem' }}>
                Tersimpan ({totalSaved})
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Tutup daftar tersimpan"
                onClick={() => setSavedModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            {totalSaved === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Belum ada destinasi atau event tersimpan.
              </p>
            ) : (
              <div className="stack-sm">
                {savedDestinations.map((d) => (
                  <div key={d.slug} className="profile-list-row">
                    <div>
                      <Link to={`/destinasi/${d.slug}`} style={{ fontWeight: 700, textDecoration: 'none' }} onClick={() => setSavedModalOpen(false)}>
                        {d.name}
                      </Link>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Destinasi • {d.province}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      aria-label={`Hapus ${d.name} dari daftar tersimpan`}
                      onClick={() => toggleSavedItem('destination', d.slug)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Hapus
                    </button>
                  </div>
                ))}
                {savedEvents.map((ev) => (
                  <div key={ev.id} className="profile-list-row">
                    <div>
                      <Link to={`/events/${ev.id}`} style={{ fontWeight: 700, textDecoration: 'none' }} onClick={() => setSavedModalOpen(false)}>
                        {ev.title}
                      </Link>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Event • {ev.event_date}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      aria-label={`Hapus ${ev.title} dari daftar tersimpan`}
                      onClick={() => toggleSavedItem('event', ev.id)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Hapus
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
          <div className="modal-card stack-md" role="dialog" aria-modal="true" aria-label="Pengingat Lokal Event">
            <div className="row-between">
              <h2 style={{ margin: 0, fontSize: '1.12rem' }}>
                Pengingat Lokal ({state.reminders.length})
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Tutup pengingat lokal"
                onClick={() => setRemindersModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            {state.reminders.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Belum ada pengingat lokal event.
              </p>
            ) : (
              <div className="stack-sm">
                {state.reminders.map((rem) => (
                  <div key={rem.id} className="profile-list-row">
                    <div>
                      <Link to={`/events/${rem.eventId}`} style={{ fontWeight: 700, textDecoration: 'none' }} onClick={() => setRemindersModalOpen(false)}>
                        {rem.eventTitle}
                      </Link>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {rem.eventDate} •{' '}
                        {rem.leadTime === '1_hour'
                          ? '1 jam sebelum'
                          : rem.leadTime === '1_day'
                            ? '1 hari sebelum'
                            : '3 hari sebelum'}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => removeLocalReminder(rem.eventId)}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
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
                <span className="eyebrow">Identitas Paspor Nusantara</span>
                <h2 id="character-modal-title" style={{ margin: '0.2rem 0 0', fontSize: '1.22rem' }}>
                  Pilih Karakter Penjelajah ({EXPLORER_CHARACTERS.length} Pilihan)
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-label="Tutup pilihan karakter"
                onClick={() => setCharacterModalOpen(false)}
              >
                <X size={16} aria-hidden="true" />
                Tutup
              </button>
            </div>

            <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Pilih karakter penjelajah Nusantara Anda.
              </p>
              <span className="badge badge-gold">
                <Sparkles size={13} aria-hidden="true" />
                Aktif: {activeCharacter.name}
              </span>
            </div>

            <div
              className="explorer-characters-grid character-modal-grid"
              role="group"
              aria-label="Pilihan karakter penjelajah"
            >
              {EXPLORER_CHARACTERS.map((char) => {
                const selected = activeCharacter.id === char.id;
                return (
                  <button
                    key={char.id}
                    type="button"
                    className={`character-choice-card ${selected ? 'selected' : ''}`}
                    style={{ '--char-accent': char.accent } as React.CSSProperties}
                    aria-pressed={selected}
                    aria-label={`Pilih karakter ${char.name} — ${char.role}`}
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
                            Sedang Dipakai
                          </>
                        ) : (
                          'Pilih Karakter'
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Karakter otomatis tersimpan lokal.
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setCharacterModalOpen(false)}
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
