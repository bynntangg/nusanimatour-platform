import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Compass,
  MapPin,
  Play,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import type { Quest } from '../types/models';
import { useApp } from '../context/AppContext';
import { DESTINATIONS, QUESTS } from '../services/dataService';
import {
  PageHeroBanner,
  QuestChallengeArtwork,
} from '../components/PageVisuals';
import { BadgeCollectionSection } from '../components/BadgeCollectionSection';
import { DestinationQuizCard } from '../components/DestinationQuizCard';
import {
  ExplorerCharacterArtwork,
  resolveExplorerCharacter,
} from '../components/ExplorerCharacter';
import { computeExplorerLeaderboard } from '../services/quizService';
import {
  localizeDestination,
  localizeLevelInfo,
  localizeQuest,
} from '../services/contentI18n';
import { t, tr } from '../services/i18n';

type QuestFilterMode = 'all' | 'active' | 'completed';

function getMatchingDestinationsForQuest(quest: Quest) {
  if (quest.ruleType === 'region_destinations' && quest.regionId) {
    return DESTINATIONS.filter((d) => d.regionId === quest.regionId);
  }
  if (quest.ruleType === 'category_destinations' && quest.categoryMatch) {
    const match = quest.categoryMatch.toLowerCase();
    return DESTINATIONS.filter((d) =>
      d.category.some((c) => c.toLowerCase() === match),
    );
  }
  return DESTINATIONS;
}

export const QuestPage: React.FC = () => {
  const { state, levelInfo, badgeEvaluations, exploredSlugs } = useApp();
  const lang = state.user.preferences.language;
  const localizedLevel = useMemo(
    () => localizeLevelInfo(levelInfo, lang),
    [levelInfo, lang],
  );
  const localizedDests = useMemo(
    () => DESTINATIONS.map((d) => localizeDestination(d, lang)),
    [lang],
  );

  const [selectedQuizSlug, setSelectedQuizSlug] = useState(DESTINATIONS[0]?.slug ?? 'danau-toba');
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [questFilter, setQuestFilter] = useState<QuestFilterMode>('all');
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null);
  const quizModalCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!quizModalOpen && !selectedQuestId) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuizModalOpen(false);
        setSelectedQuestId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quizModalOpen, selectedQuestId]);

  const scrollQuizModalTop = () => {
    const el = quizModalCardRef.current;
    if (!el) return;
    if (typeof el.scrollTo === 'function') {
      el.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      el.scrollTop = 0;
    }
  };

  const selectedRawQuizDest = useMemo(
    () => DESTINATIONS.find((d) => d.slug === selectedQuizSlug) ?? DESTINATIONS[0],
    [selectedQuizSlug],
  );
  const selectedLocQuizDest = useMemo(
    () => (selectedRawQuizDest ? localizeDestination(selectedRawQuizDest, lang) : null),
    [selectedRawQuizDest, lang],
  );

  const completedQuizSet = useMemo(
    () => new Set(state.completedQuizzes),
    [state.completedQuizzes],
  );
  const isSelectedQuizPassed = Boolean(
    selectedRawQuizDest && completedQuizSet.has(selectedRawQuizDest.slug),
  );
  const quizArenaPct = Math.round(
    (state.completedQuizzes.length / Math.max(1, DESTINATIONS.length)) * 100,
  );
  const quickArenaDestinations = useMemo(() => {
    const pending = localizedDests.filter((d) => !completedQuizSet.has(d.slug));
    const passed = localizedDests.filter((d) => completedQuizSet.has(d.slug));
    return [...pending, ...passed].slice(0, 6);
  }, [localizedDests, completedQuizSet]);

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

  const selectedQuestRaw = useMemo(
    () => QUESTS.find((q) => q.id === selectedQuestId) ?? null,
    [selectedQuestId],
  );
  const selectedQuest = useMemo(
    () => (selectedQuestRaw ? localizeQuest(selectedQuestRaw, lang) : null),
    [selectedQuestRaw, lang],
  );

  return (
    <div className="stack-lg">
      <PageHeroBanner
        variant="quest"
        showArt={false}
        badgeText={t(lang, 'questRankBadge', {
          rank: leaderboard.userRank,
          lv: localizedLevel.level,
        })}
        title={t(lang, 'questHeroTitle')}
        description={t(lang, 'questHeroDesc')}
      >
        <div className="chip-row hero-compact-actions">
          <button
            type="button"
            className="btn btn-sm btn-hero-glass hero-compact-btn"
            onClick={() => setQuizModalOpen(true)}
          >
            <Sparkles size={14} aria-hidden="true" />
            {t(lang, 'questArenaBtn', { n: state.completedQuizzes.length })}
          </button>
          <Link to="/explore" className="btn btn-sm btn-gold hero-compact-btn">
            <Compass size={14} aria-hidden="true" />
            {t(lang, 'questStartExploreBtn')}
          </Link>
        </div>
      </PageHeroBanner>

      {/* Progress Summary */}
      <section
        className="card"
        aria-label={tr(lang, {
          id: 'Ringkasan Level & XP Quest',
          en: 'Quest Level & XP Summary',
          ja: 'クエストレベルとXP概要',
          zh: '任务等级与XP摘要',
          ko: '퀘스트 레벨 및 XP 요약',
          fr: 'Résumé Niveau & XP Quête',
        })}
      >
        <div className="card-body stack-md">
          <div className="quest-summary-top">
            <div style={{ minWidth: 0 }}>
              <h2 style={{ margin: 0, fontSize: '1.35rem' }}>
                {t(lang, 'questLevelHeading', {
                  lv: localizedLevel.level,
                  title: localizedLevel.title,
                })}
              </h2>
              <p style={{ margin: '0.18rem 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {localizedLevel.perks}
              </p>
            </div>
            <span className="badge badge-gold">{state.user.total_xp} XP</span>
          </div>

          <div className="retro-stat-strip">
            <div className="retro-stat-cell">
              <span className="retro-stat-cell-lbl">{t(lang, 'questRankCell')}</span>
              <span className="retro-stat-cell-val">#{leaderboard.userRank}</span>
            </div>
            <div className="retro-stat-cell">
              <span className="retro-stat-cell-lbl">{t(lang, 'questDestCell')}</span>
              <span className="retro-stat-cell-val">
                {exploredSlugs.length}/{DESTINATIONS.length}
              </span>
            </div>
            <div className="retro-stat-cell">
              <span className="retro-stat-cell-lbl">{t(lang, 'questArenaCell')}</span>
              <span className="retro-stat-cell-val">
                {t(lang, 'questArenaPassedVal', { n: state.completedQuizzes.length })}
              </span>
            </div>
            <div className="retro-stat-cell">
              <span className="retro-stat-cell-lbl">{t(lang, 'questMissionMedalCell')}</span>
              <span className="retro-stat-cell-val">
                {completedQuestsCount}/{QUESTS.length} • {unlockedBadgeCount}/
                {badgeEvaluations.length}
              </span>
            </div>
          </div>

          <div>
            <div className="row-between retro-mono-kicker" style={{ marginBottom: '0.32rem' }}>
              <span>{t(lang, 'questNextLevel')}</span>
              <span>
                {localizedLevel.nextLevelMinXp !== null
                  ? `${state.user.total_xp} / ${localizedLevel.nextLevelMinXp} XP`
                  : t(lang, 'questMaxLabel')}
              </span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={localizedLevel.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="progress-fill"
                style={{ width: `${localizedLevel.progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Arena Kuis Edukasi 30 Destinasi */}
      <section className="card quest-arena-card" aria-labelledby="quest-arena-heading">
        <div className="card-body stack-md">
          <div className="quest-arena-header">
            <div style={{ minWidth: 0 }}>
              <h2 id="quest-arena-heading" className="quest-arena-title">
                {t(lang, 'questArenaTitle', {
                  passed: state.completedQuizzes.length,
                  total: DESTINATIONS.length,
                })}
              </h2>
              <p className="quest-arena-subtitle">{t(lang, 'questArenaSubtitle')}</p>
            </div>
            <span className="retro-mono-kicker" style={{ color: 'var(--ink)' }}>
              {state.completedQuizzes.length * 60} XP
            </span>
          </div>

          <div className="quest-arena-progress">
            <div className="row-between" style={{ fontSize: '0.76rem', marginBottom: '0.24rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>{t(lang, 'questProgressLabel')}</span>
              <strong>{quizArenaPct}%</strong>
            </div>
            <div className="progress-track" aria-hidden="true">
              <div className="progress-fill" style={{ width: `${quizArenaPct}%` }} />
            </div>
          </div>

          <div
            className="quest-arena-quick-strip"
            role="group"
            aria-label={t(lang, 'questArenaCell')}
          >
            {quickArenaDestinations.map((dest) => {
              const passed = completedQuizSet.has(dest.slug);
              const active = selectedQuizSlug === dest.slug;
              return (
                <button
                  key={dest.slug}
                  type="button"
                  className={`quest-arena-chip ${active ? 'active' : ''} ${passed ? 'is-passed' : ''}`}
                  aria-pressed={active}
                  onClick={() => setSelectedQuizSlug(dest.slug)}
                >
                  <span className="quest-arena-chip-name">{dest.name}</span>
                  {passed && (
                    <span className="quest-arena-chip-check" aria-hidden="true">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="quest-arena-launcher">
            <div style={{ flex: 1, minWidth: 0 }}>
              <label htmlFor="quest-arena-select" className="sr-only">
                {t(lang, 'questArenaCell')}
              </label>
              <select
                id="quest-arena-select"
                className="select"
                aria-label={tr(lang, { id: 'Pilih destinasi Arena Kuis', en: 'Select Quiz Arena destination', ja: 'クイズの観光地を選択', zh: '选择问答目的地', ko: '퀴즈 명소 선택', fr: 'Choisir une destination quiz' })}
                value={selectedQuizSlug}
                onChange={(e) => setSelectedQuizSlug(e.target.value)}
              >
                {localizedDests.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name} ({d.province}){completedQuizSet.has(d.slug) ? ' — ✓' : ''}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="btn btn-primary quest-arena-start-btn"
              onClick={() => setQuizModalOpen(true)}
            >
              <Play size={15} aria-hidden="true" />
              {isSelectedQuizPassed
                ? t(lang, 'questRepeatBtn', { name: selectedLocQuizDest?.name ?? '' })
                : t(lang, 'questStartQuizBtn', { name: selectedLocQuizDest?.name ?? '' })}
            </button>
          </div>
        </div>
      </section>

      {/* Daftar Tantangan Eksplorasi */}
      <section aria-labelledby="quest-list-heading" className="stack-md">
        <div className="row-between">
          <h2 id="quest-list-heading" className="section-title">
            {t(lang, 'questListTitle', { n: QUESTS.length })}
          </h2>
          <Link to="/explore" className="btn btn-primary btn-sm">
            <Compass size={15} aria-hidden="true" />
            {t(lang, 'questExploreDestBtn')}
          </Link>
        </div>

        {/* Interactive Quest Status Filter */}
        <div
          className="collection-filter-bar"
          role="tablist"
          aria-label={tr(lang, {
            id: 'Filter status tantangan eksplorasi',
            en: 'Filter exploration challenge status',
            ja: '探索チャレンジの状態フィルター',
            zh: '筛选探索挑战状态',
            ko: '탐험 챌린지 상태 필터',
            fr: 'Filtrer les défis d’exploration',
          })}
        >
          <button
            type="button"
            role="tab"
            aria-selected={questFilter === 'all'}
            className={`filter-chip hero-compact-btn ${questFilter === 'all' ? 'active' : ''}`}
            onClick={() => setQuestFilter('all')}
          >
            {t(lang, 'questTabAll', { n: QUESTS.length })}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={questFilter === 'active'}
            className={`filter-chip hero-compact-btn ${questFilter === 'active' ? 'active' : ''}`}
            onClick={() => setQuestFilter('active')}
          >
            {t(lang, 'questTabActive', { n: QUESTS.length - completedQuestsCount })}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={questFilter === 'completed'}
            className={`filter-chip hero-compact-btn ${questFilter === 'completed' ? 'active' : ''}`}
            onClick={() => setQuestFilter('completed')}
          >
            {t(lang, 'questTabDone', { n: completedQuestsCount })}
          </button>
        </div>

        <div className="grid quest-cards-grid">
          {QUESTS.filter((q) => {
            const done = Boolean(state.userQuests[q.id]?.completed_at);
            if (questFilter === 'active') return !done;
            if (questFilter === 'completed') return done;
            return true;
          }).map((rawQuest) => {
            const quest = localizeQuest(rawQuest, lang);
            const uq = state.userQuests[quest.id];
            const progress = uq?.progress ?? 0;
            const completed = Boolean(uq?.completed_at);
            const pct = Math.min(100, Math.round((progress / quest.target) * 100));
            const pipTotal = Math.min(quest.target, 5);
            const pipFilled = Math.min(
              pipTotal,
              Math.floor((progress / Math.max(1, quest.target)) * pipTotal),
            );

            return (
              <article
                key={quest.id}
                className={`card quest-visual-card is-interactive ${completed ? 'is-completed' : ''}`}
              >
                <QuestChallengeArtwork questId={quest.id} completed={completed} />
                <div className="card-body stack-sm" style={{ flex: 1 }}>
                  <div className="row-between" style={{ alignItems: 'flex-start', gap: '0.35rem' }}>
                    {completed ? (
                      <span className="badge badge-success">
                        <CheckCircle2 size={14} aria-hidden="true" />
                        {t(lang, 'questCompletedXp', { xp: quest.reward_xp })}
                      </span>
                    ) : (
                      <span className="badge badge-gold">
                        <Sparkles size={14} aria-hidden="true" />
                        +{quest.reward_xp} XP
                      </span>
                    )}
                  </div>

                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{quest.title}</h3>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                    {quest.description}
                  </p>

                  <div style={{ marginTop: 'auto', paddingTop: '0.2rem' }} className="stack-sm">
                    <div className="row-between" style={{ fontSize: '0.8rem' }}>
                      <span>{t(lang, 'questProgressLabel')}</span>
                      <strong>
                        {progress} / {quest.target}
                      </strong>
                    </div>
                    <div className="quest-milestone-pips" aria-hidden="true">
                      {Array.from({ length: pipTotal }, (_, idx) => (
                        <span
                          key={idx}
                          className={`quest-milestone-pip ${idx < pipFilled || completed ? 'filled' : ''}`}
                        />
                      ))}
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <button
                      type="button"
                      className={`quest-inspect-btn ${completed ? 'is-done' : ''}`}
                      onClick={() => setSelectedQuestId(quest.id)}
                      aria-label={tr(lang, { id: `Lihat detail misi ${quest.title}`, en: `View mission details ${quest.title}`, ja: `${quest.title}の詳細`, zh: `查看任务详情 ${quest.title}`, ko: `${quest.title} 세부정보`, fr: `Voir détails ${quest.title}` })}
                    >
                      <span>
                        {completed ? t(lang, 'questDoneShort') : t(lang, 'questDetailShort')}
                      </span>
                      <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Medali Digital & Achievement Badge Interaktif */}
      <BadgeCollectionSection
        headingId="badge-list-heading"
        title={t(lang, 'questBadgeListTitle', {
          unlocked: unlockedBadgeCount,
          total: badgeEvaluations.length,
        })}
        evaluations={badgeEvaluations}
        onStartQuiz={() => setQuizModalOpen(true)}
      />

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
              {t(lang, 'questLeaderboardTitle')}
            </h2>
            <span className="badge badge-gold">
              <Award size={14} aria-hidden="true" />
              {t(lang, 'questRankOfTotal', {
                rank: leaderboard.userRank,
                total: leaderboard.entries.length,
              })}
            </span>
          </div>

          <div
            className="leaderboard-list"
            role="list"
            aria-label={t(lang, 'questLeaderboardTitle')}
          >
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
                        {entry.name} {entry.isCurrentUser ? t(lang, 'questYouTag') : ''}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Lv.{entry.level} • {entry.exploredCount} {t(lang, 'questDestCell').toLowerCase()} •{' '}
                        {entry.medals}{' '}
                        {tr(lang, {
                          id: 'medali',
                          en: 'medals',
                          ja: '勲章',
                          zh: '枚奖章',
                          ko: '메달',
                          fr: 'médailles',
                        })}
                      </div>
                    </div>
                  </div>
                  <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem', color: 'var(--ink)' }}>
                    {entry.xp} XP
                  </strong>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Modal: Detail Misi Tantangan Eksplorasi */}
      {selectedQuest && (() => {
        const uq = state.userQuests[selectedQuest.id];
        const progress = uq?.progress ?? 0;
        const completed = Boolean(uq?.completed_at);
        const pct = Math.min(100, Math.round((progress / selectedQuest.target) * 100));
        const remaining = Math.max(0, selectedQuest.target - progress);
        const isQuizQuest = selectedQuest.ruleType === 'completed_quizzes';
        const exploredSet = new Set(exploredSlugs);
        const matchingDests = getMatchingDestinationsForQuest(selectedQuest)
          .map((d) => localizeDestination(d, lang))
          .slice()
          .sort((a, b) => {
            const aDone = isQuizQuest ? completedQuizSet.has(a.slug) : exploredSet.has(a.slug);
            const bDone = isQuizQuest ? completedQuizSet.has(b.slug) : exploredSet.has(b.slug);
            return Number(aDone) - Number(bDone);
          })
          .slice(0, 8);

        return (
          <div
            className="modal-backdrop"
            role="presentation"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedQuestId(null);
            }}
          >
            <div
              className="modal-card stack-md"
              style={{ maxWidth: '580px' }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="quest-detail-modal-title"
            >
              <div className="row-between" style={{ gap: '0.5rem', flexWrap: 'nowrap' }}>
                <span className="badge badge-gold badge-singleline">
                  <Target size={13} aria-hidden="true" />
                  +{selectedQuest.reward_xp} XP
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={tr(lang, {
                    id: 'Tutup detail tantangan',
                    en: 'Close challenge details',
                    ja: 'チャレンジ詳細を閉じる',
                    zh: '关闭挑战详情',
                    ko: '챌린지 상세 닫기',
                    fr: 'Fermer les détails du défi',
                  })}
                  onClick={() => setSelectedQuestId(null)}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              <div style={{ borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                <QuestChallengeArtwork questId={selectedQuest.id} completed={completed} />
              </div>

              <div className="stack-sm">
                <div className="row-between">
                  <h2 id="quest-detail-modal-title" style={{ margin: 0, fontSize: '1.16rem' }}>
                    {selectedQuest.title}
                  </h2>
                  <span className={`badge ${completed ? 'badge-success' : 'badge-brand'}`}>
                    {completed ? `✓ ${t(lang, 'questDoneShort')}` : `${progress}/${selectedQuest.target}`}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {selectedQuest.description}
                </p>

                <div className="badge-modal-req-box">
                  <div className="row-between" style={{ fontSize: '0.78rem', marginBottom: '0.28rem' }}>
                    <span>{selectedQuest.targetLabel}</span>
                    <strong>{pct}%</strong>
                  </div>
                  <div className="progress-track" aria-hidden="true">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <p style={{ margin: '0.36rem 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {completed
                      ? t(lang, 'questCompletedXp', { xp: selectedQuest.reward_xp })
                      : `+${selectedQuest.reward_xp} XP • (-${remaining})`}
                  </p>
                </div>
              </div>

              <div className="stack-sm">
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {isQuizQuest ? t(lang, 'questModalQuizPrompt') : t(lang, 'questModalDestPrompt')}
                </div>
                <div className="quest-dest-checklist">
                  {matchingDests.map((dest) => {
                    const doneItem = isQuizQuest
                      ? completedQuizSet.has(dest.slug)
                      : exploredSet.has(dest.slug);
                    return (
                      <div key={dest.slug} className={`quest-checklist-row ${doneItem ? 'is-done' : ''}`}>
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ display: 'block', fontSize: '0.84rem' }}>{dest.name}</strong>
                          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                            <MapPin
                              size={11}
                              style={{ display: 'inline', verticalAlign: '-1px', marginRight: '0.2rem' }}
                              aria-hidden="true"
                            />
                            {dest.province}
                          </span>
                        </div>
                        {doneItem ? (
                          <span className="badge badge-success badge-singleline">
                            <CheckCircle2 size={12} aria-hidden="true" />
                            {t(lang, 'questModalRecorded')}
                          </span>
                        ) : isQuizQuest ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{ minHeight: '34px', padding: '0.25rem 0.65rem', fontSize: '0.76rem' }}
                            onClick={() => {
                              setSelectedQuizSlug(dest.slug);
                              setSelectedQuestId(null);
                              setQuizModalOpen(true);
                            }}
                          >
                            {t(lang, 'questModalTakeQuiz')}
                          </button>
                        ) : (
                          <Link
                            to={`/destinasi/${dest.slug}`}
                            className="btn btn-gold btn-sm"
                            style={{ minHeight: '34px', padding: '0.25rem 0.65rem', fontSize: '0.76rem' }}
                            onClick={() => setSelectedQuestId(null)}
                          >
                            {t(lang, 'questModalVisit')}
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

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
            ref={quizModalCardRef}
            className="modal-card stack-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quest-quiz-modal-title"
          >
            <div className="row-between" style={{ gap: '0.5rem', flexWrap: 'nowrap' }}>
              <div style={{ minWidth: 0 }}>
                <h2 id="quest-quiz-modal-title" style={{ margin: 0, fontSize: '1.04rem', lineHeight: 1.25 }}>
                  {t(lang, 'questModalArenaTitle')}
                </h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label={tr(lang, { id: 'Tutup arena kuis', en: 'Close quiz arena', ja: 'クイズアリーナを閉じる', zh: '关闭问答竞技场', ko: '퀴즈 아레나 닫기', fr: 'Fermer l’arène quiz' })}
                onClick={() => setQuizModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="quest-modal-picker-bar">
              <div style={{ flex: 1, minWidth: 0 }}>
                <select
                  className="select"
                  aria-label={t(lang, 'questArenaCell')}
                  value={selectedQuizSlug}
                  onChange={(e) => {
                    setSelectedQuizSlug(e.target.value);
                    scrollQuizModalTop();
                  }}
                >
                  {localizedDests.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.name} ({d.province}){completedQuizSet.has(d.slug) ? ' — ✓' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <span className={`badge badge-singleline ${isSelectedQuizPassed ? 'badge-success' : 'badge-neutral'}`}>
                {isSelectedQuizPassed ? `✓ ${t(lang, 'questDoneShort')}` : t(lang, 'questMinPassShort')}
              </span>
            </div>

            {selectedRawQuizDest && (
              <DestinationQuizCard
                destination={selectedRawQuizDest}
                hideQuestLink
                variant="embedded"
                onStepChange={scrollQuizModalTop}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
