import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Compass,
  Info,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DESTINATIONS, QUESTS } from '../services/dataService';
import {
  PageHeroBanner,
  QuestChallengeArtwork,
} from '../components/PageVisuals';
import { AchievementBadgeCard } from '../components/AchievementBadgeCard';

export const QuestPage: React.FC = () => {
  const { state, levelInfo, badgeEvaluations, exploredSlugs } = useApp();

  const completedQuestsCount = useMemo(
    () =>
      Object.values(state.userQuests).filter((uq) => Boolean(uq.completed_at)).length,
    [state.userQuests],
  );

  const unlockedBadgeCount = useMemo(
    () => badgeEvaluations.filter((b) => b.unlocked).length,
    [badgeEvaluations],
  );

  return (
    <div className="stack-lg">
      <PageHeroBanner
        variant="quest"
        badgeText="Gamifikasi Eksplorasi • PRD v2.0"
        title="NUSANIMATOUR QUEST"
        description="Selesaikan tantangan eksplorasi destinasi digital untuk mengumpulkan XP, menaikkan level penjelajah, dan membuka Achievement Badge pada profil Anda."
      >
        <div className="chip-row">
          <span className="badge badge-gold">
            Lv.{levelInfo.level} • {levelInfo.title}
          </span>
          <span className="btn btn-sm btn-hero-glass" style={{ cursor: 'default' }}>
            {completedQuestsCount}/{QUESTS.length} Quest Selesai
          </span>
          <Link to="/explore" className="btn btn-sm btn-gold">
            <Compass size={15} aria-hidden="true" />
            Mulai Jelajah
          </Link>
        </div>
      </PageHeroBanner>

      {/* Ketentuan Penting PRD v2.0 Bagian 12 & 18.2 Butir 8 */}
      <div className="notice-banner notice-info" role="note">
        <Info size={19} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
        <div>
          <strong>Aturan Eksplorasi Digital (Anti-Duplikasi):</strong> Membuka halaman
          destinasi dicatat sebagai aktivitas eksplorasi digital. Membuka destinasi
          yang sama berulang kali tidak menggandakan XP maupun progres tantangan, dan
          sistem tidak mengklaim kehadiran fisik semata dari pemindaian QR.
        </div>
      </div>

      {/* Progress Summary */}
      <section className="card" aria-label="Ringkasan Level & XP Quest">
        <div className="card-body stack-md">
          <div className="quest-summary-top">
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--brand-primary)' }}>
                TINGKAT PENJELAJAH
              </div>
              <h2 style={{ margin: '0.15rem 0 0', fontSize: '1.35rem' }}>
                Level {levelInfo.level} — {levelInfo.title}
              </h2>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {levelInfo.perks}
              </p>
            </div>
            <div className="chip-row">
              <span className="badge badge-gold">{state.user.total_xp} XP</span>
              <span className="badge badge-brand">
                {exploredSlugs.length}/{DESTINATIONS.length} Destinasi
              </span>
              <span className="badge badge-success">
                {completedQuestsCount}/{QUESTS.length} Quest Selesai
              </span>
              <span className="badge badge-info">
                {unlockedBadgeCount}/{badgeEvaluations.length} Badge
              </span>
            </div>
          </div>

          <div>
            <div className="row-between" style={{ fontSize: '0.84rem', marginBottom: '0.35rem' }}>
              <span>Progres menuju level berikutnya</span>
              <span>
                {levelInfo.nextLevelMinXp !== null
                  ? `${state.user.total_xp} / ${levelInfo.nextLevelMinXp} XP (${levelInfo.xpToNextLevel} XP lagi)`
                  : 'Level Tertinggi Tercapai'}
              </span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={levelInfo.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="progress-fill"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Daftar Tantangan Eksplorasi (PRD v2.0 Section 12) */}
      <section aria-labelledby="quest-list-heading" className="stack-md">
        <div className="row-between">
          <h2 id="quest-list-heading" className="section-title">
            Daftar Tantangan Eksplorasi ({QUESTS.length})
          </h2>
          <Link to="/explore" className="btn btn-primary btn-sm">
            <Compass size={15} aria-hidden="true" />
            Jelajahi Destinasi
          </Link>
        </div>

        <div className="grid quest-cards-grid">
          {QUESTS.map((quest) => {
            const uq = state.userQuests[quest.id];
            const progress = uq?.progress ?? 0;
            const completed = Boolean(uq?.completed_at);
            const pct = Math.min(100, Math.round((progress / quest.target) * 100));

            return (
              <article key={quest.id} className="card quest-visual-card">
                <QuestChallengeArtwork questId={quest.id} completed={completed} />
                <div className="card-body stack-sm" style={{ flex: 1 }}>
                  <div className="row-between">
                    <span className="badge badge-brand">
                      Target: {quest.targetLabel}
                    </span>
                    {completed ? (
                      <span className="badge badge-success">
                        <CheckCircle2 size={14} aria-hidden="true" />
                        Selesai (+{quest.reward_xp} XP)
                      </span>
                    ) : (
                      <span className="badge badge-gold">
                        <Sparkles size={14} aria-hidden="true" />
                        Hadiah +{quest.reward_xp} XP
                      </span>
                    )}
                  </div>

                  <h3 style={{ margin: 0, fontSize: '1.12rem' }}>{quest.title}</h3>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    {quest.description}
                  </p>

                  <div style={{ marginTop: 'auto', paddingTop: '0.25rem' }}>
                    <div className="row-between" style={{ fontSize: '0.82rem', marginBottom: '0.3rem' }}>
                      <span>Progres</span>
                      <strong>
                        {progress} / {quest.target}
                      </strong>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Achievement Badges (FR-20, AT-34*) */}
      <section aria-labelledby="badge-list-heading" className="stack-md">
        <h2 id="badge-list-heading" className="section-title">
          Achievement Badge ({unlockedBadgeCount}/{badgeEvaluations.length})
        </h2>

        <div className="grid badge-cards-grid">
          {badgeEvaluations.map((ev) => (
            <AchievementBadgeCard key={ev.badge.id} evaluation={ev} />
          ))}
        </div>
      </section>
    </div>
  );
};
