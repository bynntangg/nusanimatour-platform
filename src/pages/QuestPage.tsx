import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Compass,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DESTINATIONS, QUESTS } from '../services/dataService';
import {
  PageHeroBanner,
  QuestChallengeArtwork,
} from '../components/PageVisuals';
import { AchievementBadgeCard } from '../components/AchievementBadgeCard';
import { DestinationQuizCard } from '../components/DestinationQuizCard';
import {
  ExplorerCharacterArtwork,
  resolveExplorerCharacter,
} from '../components/ExplorerCharacter';
import { computeExplorerLeaderboard } from '../services/quizService';

export const QuestPage: React.FC = () => {
  const { state, levelInfo, badgeEvaluations, exploredSlugs } = useApp();
  const [selectedQuizSlug, setSelectedQuizSlug] = useState(DESTINATIONS[0]?.slug ?? 'danau-toba');
  const [quizModalOpen, setQuizModalOpen] = useState(false);

  useEffect(() => {
    if (!quizModalOpen) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuizModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quizModalOpen]);

  const selectedQuizDest = useMemo(
    () =>
      DESTINATIONS.find((d) => d.slug === selectedQuizSlug) ?? DESTINATIONS[0],
    [selectedQuizSlug],
  );

  const completedQuestsCount = useMemo(
    () =>
      Object.values(state.userQuests).filter((uq) => Boolean(uq.completed_at)).length,
    [state.userQuests],
  );

  const unlockedBadgeCount = useMemo(
    () => badgeEvaluations.filter((b) => b.unlocked).length,
    [badgeEvaluations],
  );

  const leaderboard = useMemo(
    () =>
      computeExplorerLeaderboard({
        userId: state.user.id,
        userName: state.user.name,
        characterId: resolveExplorerCharacter(state.user.avatar).id,
        xp: state.user.total_xp,
        medals: unlockedBadgeCount,
        exploredCount: exploredSlugs.length,
      }),
    [state.user.id, state.user.name, state.user.avatar, state.user.total_xp, unlockedBadgeCount, exploredSlugs.length],
  );

  return (
    <div className="stack-lg">
      <PageHeroBanner
        variant="quest"
        showArt={false}
        badgeText={`Peringkat #${leaderboard.userRank} • Lv.${levelInfo.level}`}
        title="NUSANIMATOUR QUEST"
        description="Selesaikan kuis & misi jelajah untuk medali digital, skor XP, dan peringkat."
      >
        <div className="chip-row hero-compact-actions">
          <button
            type="button"
            className="btn btn-sm btn-hero-glass hero-compact-btn"
            onClick={() => setQuizModalOpen(true)}
          >
            <Sparkles size={14} aria-hidden="true" />
            Arena Kuis ({state.completedQuizzes.length} Lulus)
          </button>
          <Link to="/explore" className="btn btn-sm btn-gold hero-compact-btn">
            <Compass size={14} aria-hidden="true" />
            Mulai Jelajah
          </Link>
        </div>
      </PageHeroBanner>

      {/* Progress Summary */}
      <section className="card" aria-label="Ringkasan Level & XP Quest">
        <div className="card-body stack-md">
          <div className="quest-summary-top">
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                TINGKAT PENJELAJAH
              </div>
              <h2 style={{ margin: '0.12rem 0 0', fontSize: '1.25rem' }}>
                Level {levelInfo.level} — {levelInfo.title}
              </h2>
              <p style={{ margin: '0.18rem 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {levelInfo.perks} • Progres dicatat otomatis tanpa duplikasi per lokasi.
              </p>
            </div>
            <div className="chip-row">
              <span className="badge badge-gold">{state.user.total_xp} XP</span>
              <span className="badge badge-brand">Peringkat #{leaderboard.userRank}</span>
              <span className="badge badge-neutral">
                {exploredSlugs.length}/{DESTINATIONS.length} Destinasi
              </span>
              <span className="badge badge-neutral">
                {state.completedQuizzes.length} Kuis Lulus
              </span>
              <span className="badge badge-success">
                {completedQuestsCount}/{QUESTS.length} Quest Selesai
              </span>
              <span className="badge badge-info">
                {unlockedBadgeCount}/{badgeEvaluations.length} Medali
              </span>
            </div>
          </div>

          <div>
            <div className="row-between" style={{ fontSize: '0.82rem', marginBottom: '0.32rem' }}>
              <span>Progres level berikutnya</span>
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

      {/* Daftar Tantangan Eksplorasi */}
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
                    <span className="badge badge-brand">Target: {quest.targetLabel}</span>
                    {completed ? (
                      <span className="badge badge-success">
                        <CheckCircle2 size={14} aria-hidden="true" />
                        Selesai (+{quest.reward_xp} XP)
                      </span>
                    ) : (
                      <span className="badge badge-gold">
                        <Sparkles size={14} aria-hidden="true" />
                        +{quest.reward_xp} XP
                      </span>
                    )}
                  </div>

                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{quest.title}</h3>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
                    {quest.description}
                  </p>

                  <div style={{ marginTop: 'auto', paddingTop: '0.2rem' }}>
                    <div className="row-between" style={{ fontSize: '0.8rem', marginBottom: '0.28rem' }}>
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

      {/* Medali Digital */}
      <section aria-labelledby="badge-list-heading" className="stack-md">
        <h2 id="badge-list-heading" className="section-title">
          Medali Digital &amp; Achievement Badge ({unlockedBadgeCount}/{badgeEvaluations.length})
        </h2>

        <div className="grid badge-cards-grid">
          {badgeEvaluations.map((ev) => (
            <AchievementBadgeCard key={ev.badge.id} evaluation={ev} />
          ))}
        </div>
      </section>

      {/* Papan Skor & Peringkat */}
      <section className="card" aria-labelledby="leaderboard-heading">
        <div className="card-body stack-md">
          <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2
              id="leaderboard-heading"
              className="section-title"
              style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <Trophy size={20} color="#FFC928" aria-hidden="true" />
              Papan Skor &amp; Peringkat Penjelajah
            </h2>
            <span className="badge badge-gold">
              <Award size={14} aria-hidden="true" />
              Posisi Anda: #{leaderboard.userRank} dari {leaderboard.entries.length}
            </span>
          </div>

          <div className="leaderboard-list" role="list" aria-label="Peringkat skor penjelajah">
            {leaderboard.entries.map((entry, idx) => {
              const rank = idx + 1;
              return (
                <div
                  key={entry.id}
                  role="listitem"
                  className={`leaderboard-row ${entry.isCurrentUser ? 'current-user' : ''}`}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                    <span className={`leaderboard-rank-badge ${rank <= 3 ? `top-${rank}` : ''}`}>
                      #{rank}
                    </span>
                    <ExplorerCharacterArtwork
                      characterId={entry.characterId}
                      className="leaderboard-mini-char"
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: '0.94rem' }}>
                        {entry.name} {entry.isCurrentUser ? '(Anda)' : ''}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Lv.{entry.level} • {entry.exploredCount} destinasi • {entry.medals} medali
                      </div>
                    </div>
                  </div>
                  <span className={`badge ${entry.isCurrentUser ? 'badge-gold' : 'badge-brand'}`}>
                    {entry.xp} XP
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Modal: Arena Kuis Edukasi Destinasi */}
      {quizModalOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQuizModalOpen(false);
          }}
        >
          <div
            className="modal-card stack-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quest-quiz-modal-title"
          >
            <div className="row-between">
              <div>
                <h2 id="quest-quiz-modal-title" style={{ margin: 0, fontSize: '1.15rem' }}>
                  Arena Kuis Edukasi (+60 XP)
                </h2>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Pilih destinasi untuk menjawab 10 soal sejarah, budaya &amp; wawasan wisata.
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Tutup arena kuis"
                onClick={() => setQuizModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <select
              className="select"
              aria-label="Pilih destinasi untuk kuis"
              value={selectedQuizSlug}
              onChange={(e) => setSelectedQuizSlug(e.target.value)}
            >
              {DESTINATIONS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name} ({d.province})
                </option>
              ))}
            </select>

            {selectedQuizDest && (
              <DestinationQuizCard destination={selectedQuizDest} hideQuestLink />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
