import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  CheckCircle2,
  Compass,
  Edit3,
  Settings,
  Trash2,
  Trophy,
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
import { BadgeIcon } from '../components/BadgeIcon';
import {
  ExplorerPassportStampBar,
  PageSceneArt,
} from '../components/PageVisuals';
import { AchievementBadgeCard } from '../components/AchievementBadgeCard';

const AVATAR_OPTIONS = [
  { id: 'compass', label: 'Kompas' },
  { id: 'heritage', label: 'Pusaka' },
  { id: 'nature', label: 'Rimba' },
  { id: 'crown', label: 'Mahkota' },
];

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
    updateProfile,
  } = useApp();

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(state.user.name);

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

  return (
    <div className="stack-lg">
      {/* Explorer Passport Hero Card */}
      <section className="page-hero-banner profile-hero-banner" aria-label="Explorer Profile">
        <div className="profile-hero-layout">
          <div className="stack-md" style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem', flexWrap: 'wrap' }}>
              <div className="profile-avatar-emblem">
                <BadgeIcon image={state.user.avatar} size={34} />
              </div>

              <div>
                <div className="chip-row">
                  <span className="badge badge-gold">
                    Level {levelInfo.level} • {levelInfo.title}
                  </span>
                </div>
                {!editingName ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.3rem' }}>
                    <h1 style={{ margin: 0, fontSize: '1.65rem', color: '#ffffff' }}>
                      {state.user.name}
                    </h1>
                    <button
                      type="button"
                      className="btn btn-sm btn-hero-glass"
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
                  <form
                    onSubmit={handleSaveName}
                    style={{ display: 'flex', gap: '0.45rem', marginTop: '0.35rem', flexWrap: 'wrap' }}
                  >
                    <label htmlFor="profile-name-input" className="sr-only">
                      Nama Pengguna
                    </label>
                    <input
                      id="profile-name-input"
                      type="text"
                      className="input"
                      style={{ width: 'auto', minWidth: '210px' }}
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
              </div>
            </div>

            <div className="chip-row" aria-label="Pilih foto/ikon avatar profil">
              <span style={{ fontSize: '0.84rem', color: '#e2e8f0', alignSelf: 'center' }}>
                Avatar Profil:
              </span>
              {AVATAR_OPTIONS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  className={`filter-chip ${state.user.avatar === av.id ? 'active' : ''}`}
                  onClick={() => updateProfile(state.user.name, av.id)}
                >
                  <BadgeIcon image={av.id} size={14} />
                  {av.label}
                </button>
              ))}
            </div>

            <div className="grid grid-3">
              <div className="hero-stat-box">
                <div className="hero-stat-lbl">Total XP & Level</div>
                <div className="hero-stat-val">
                  {state.user.total_xp} XP • Lv.{levelInfo.level}
                </div>
              </div>
              <div className="hero-stat-box">
                <div className="hero-stat-lbl">Total Destinasi Dieksplorasi</div>
                <div className="hero-stat-val">
                  {exploredSlugs.length}/{DESTINATIONS.length} ({exploredRegions.length}/6 Wilayah)
                </div>
              </div>
              <div className="hero-stat-box">
                <div className="hero-stat-lbl">Tantangan & Badge</div>
                <div className="hero-stat-val">
                  {completedQuests.length}/{QUESTS.length} Quest • {state.unlockedBadges.length}/
                  {badgeEvaluations.length} Badge
                </div>
              </div>
            </div>
          </div>

          <div className="profile-hero-aside">
            <PageSceneArt variant="profile" />
            <Link to="/pengaturan" className="btn btn-hero-glass btn-sm">
              <Settings size={15} aria-hidden="true" />
              Pengaturan & Aksesibilitas
            </Link>
          </div>
        </div>
      </section>

      {/* Illuminated 6-Region Island Stamp Passport */}
      <ExplorerPassportStampBar
        regions={REGIONS}
        exploredRegionIds={exploredRegions}
      />

      {/* Achievement Badges */}
      <section aria-labelledby="profile-badges-heading">
        <div className="section-header">
          <h2 id="profile-badges-heading" className="section-title">
            Badge Pencapaian
          </h2>
        </div>

        <div className="grid grid-3">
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
              style={{
                margin: 0,
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <Compass size={18} color="var(--brand-primary)" aria-hidden="true" />
              Riwayat Eksplorasi ({state.explorations.length})
            </h2>

            {state.explorations.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Belum ada destinasi yang dibuka. Mulai jelajahi dari menu Explore atau
                pindai QR Code.
              </p>
            ) : (
              state.explorations.map((exp) => {
                const dest = getDestinationBySlug(exp.destination_slug);
                if (!dest) return null;
                return (
                  <div key={exp.id} className="profile-list-row">
                    <div>
                      <Link
                        to={`/destinasi/${dest.slug}`}
                        style={{ fontWeight: 700, textDecoration: 'none' }}
                      >
                        {dest.name}
                      </Link>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Sumber: {SOURCE_LABELS[exp.source] ?? exp.source} •{' '}
                        {new Date(exp.explored_at).toLocaleDateString('id-ID')}
                      </div>
                    </div>
                    <span className="badge badge-brand">{dest.region}</span>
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
              style={{
                margin: 0,
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <Trophy size={18} color="#b45309" aria-hidden="true" />
              Tantangan Diselesaikan ({completedQuests.length}/{QUESTS.length})
            </h2>

            {completedQuests.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Belum ada tantangan yang selesai. Buka halaman destinasi berbeda untuk
                memenuhi target Quest.
              </p>
            ) : (
              completedQuests.map((q) => (
                <div key={q.id} className="profile-list-row">
                  <div>
                    <strong>{q.title}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {q.targetLabel}
                    </div>
                  </div>
                  <span className="badge badge-success">
                    <CheckCircle2 size={13} aria-hidden="true" />+{q.reward_xp} XP
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Saved Items & Reminders */}
      <div className="grid grid-2">
        <section className="card" aria-labelledby="saved-dest-heading">
          <div className="card-body stack-sm">
            <h2
              id="saved-dest-heading"
              style={{
                margin: 0,
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <Bookmark size={18} color="var(--brand-primary)" aria-hidden="true" />
              Destinasi & Event Tersimpan ({savedDestinations.length + savedEvents.length})
            </h2>

            {savedDestinations.length === 0 && savedEvents.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Belum ada item tersimpan.
              </p>
            ) : (
              <>
                {savedDestinations.map((d) => (
                  <div key={d.slug} className="profile-list-row">
                    <div>
                      <Link
                        to={`/destinasi/${d.slug}`}
                        style={{ fontWeight: 700, textDecoration: 'none' }}
                      >
                        {d.name}
                      </Link>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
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
                      <Link
                        to={`/events/${ev.id}`}
                        style={{ fontWeight: 700, textDecoration: 'none' }}
                      >
                        {ev.title}
                      </Link>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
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
              </>
            )}
          </div>
        </section>

        <section className="card" aria-labelledby="reminders-heading">
          <div className="card-body stack-sm">
            <h2
              id="reminders-heading"
              style={{
                margin: 0,
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <Bell size={18} color="#b45309" aria-hidden="true" />
              Pengingat Lokal ({state.reminders.length})
            </h2>

            {state.reminders.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Belum ada pengingat lokal event.
              </p>
            ) : (
              state.reminders.map((rem) => (
                <div key={rem.id} className="profile-list-row">
                  <div>
                    <Link
                      to={`/events/${rem.eventId}`}
                      style={{ fontWeight: 700, textDecoration: 'none' }}
                    >
                      {rem.eventTitle}
                    </Link>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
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
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
