import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Compass,
  Lock,
  QrCode,
  Sparkles,
  X,
} from 'lucide-react';
import type { BadgeEvaluation } from '../services/progressionService';
import { useApp } from '../context/AppContext';
import {
  getBadgeMetaTranslation,
  localizeBadge,
} from '../services/contentI18n';
import { getLocaleTag, t, tr } from '../services/i18n';
import {
  AchievementBadgeCard,
  BADGE_TIER_META,
  BadgeCrestEmblem,
} from './AchievementBadgeCard';

type BadgeFilterMode = 'all' | 'unlocked' | 'locked';

interface BadgeCollectionSectionProps {
  headingId: string;
  title: string;
  headerRight?: React.ReactNode;
  evaluations: BadgeEvaluation[];
  onStartQuiz?: () => void;
}

/**
 * Filterable Achievement Badge grid with an interactive Collector Showcase modal.
 * Shared across QuestPage and ProfilePage.
 */
export const BadgeCollectionSection: React.FC<BadgeCollectionSectionProps> = ({
  headingId,
  title,
  headerRight,
  evaluations,
  onStartQuiz,
}) => {
  const { state } = useApp();
  const lang = state.user.preferences.language;
  const [filterMode, setFilterMode] = useState<BadgeFilterMode>('all');
  const [selectedBadgeId, setSelectedBadgeId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedBadgeId) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedBadgeId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedBadgeId]);

  const localizedEvaluations = useMemo(
    () =>
      evaluations.map((ev) => ({
        ...ev,
        badge: localizeBadge(ev.badge, lang),
      })),
    [evaluations, lang],
  );

  const unlockedCount = useMemo(
    () => localizedEvaluations.filter((ev) => ev.unlocked).length,
    [localizedEvaluations],
  );
  const lockedCount = localizedEvaluations.length - unlockedCount;

  const visibleBadges = useMemo(() => {
    if (filterMode === 'unlocked') return localizedEvaluations.filter((ev) => ev.unlocked);
    if (filterMode === 'locked') return localizedEvaluations.filter((ev) => !ev.unlocked);
    return localizedEvaluations;
  }, [localizedEvaluations, filterMode]);

  const selectedBadge = useMemo(
    () => localizedEvaluations.find((ev) => ev.badge.id === selectedBadgeId) ?? null,
    [localizedEvaluations, selectedBadgeId],
  );

  const selectedTier = useMemo(() => {
    if (!selectedBadge) return null;
    const trTier = getBadgeMetaTranslation(selectedBadge.badge.id, lang);
    if (trTier) return trTier;
    return (
      BADGE_TIER_META[selectedBadge.badge.id] ?? {
        tierLabel: 'Penghargaan Nusantara',
        ribbonText: 'BADGE',
        rarityLabel: 'Koleksi Nusantara',
      }
    );
  }, [selectedBadge, lang]);

  const selectedPct = selectedBadge
    ? Math.min(
        100,
        Math.round(
          (selectedBadge.currentValue / Math.max(1, selectedBadge.targetValue)) * 100,
        ),
      )
    : 0;
  const remainingSteps = selectedBadge
    ? Math.max(0, selectedBadge.targetValue - selectedBadge.currentValue)
    : 0;

  return (
    <section aria-labelledby={headingId} className="stack-md">
      <div className="section-header" style={{ marginBottom: 0 }}>
        <h2 id={headingId} className="section-title passport-heading">
          {title}
        </h2>
        {headerRight}
      </div>

      {/* Interactive Filter Tabs */}
      <div
        className="collection-filter-bar"
        role="tablist"
        aria-label={tr(lang, { id: 'Filter status Achievement Badge', en: 'Filter Achievement Badge status', ja: '実績バッジの状態フィルター', zh: '筛选成就徽章状态', ko: '업적 배지 상태 필터', fr: 'Filtrer le statut des médailles' })}
      >
        <button
          type="button"
          role="tab"
          aria-selected={filterMode === 'all'}
          className={`filter-chip hero-compact-btn ${filterMode === 'all' ? 'active' : ''}`}
          onClick={() => setFilterMode('all')}
        >
          {t(lang, 'badgeTabAll', { n: localizedEvaluations.length })}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filterMode === 'unlocked'}
          className={`filter-chip hero-compact-btn ${filterMode === 'unlocked' ? 'active' : ''}`}
          onClick={() => setFilterMode('unlocked')}
        >
          {t(lang, 'badgeTabUnlocked', { n: unlockedCount })}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filterMode === 'locked'}
          className={`filter-chip hero-compact-btn ${filterMode === 'locked' ? 'active' : ''}`}
          onClick={() => setFilterMode('locked')}
        >
          {t(lang, 'badgeTabLocked', { n: lockedCount })}
        </button>
      </div>

      {visibleBadges.length === 0 ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: '1.25rem' }}>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {filterMode === 'unlocked'
                ? tr(lang, {
                    id: 'Belum ada medali yang terbuka. Mulai jelajahi destinasi atau ikuti kuis!',
                    en: 'No badges unlocked yet. Start exploring destinations or finish quizzes!',
                    ja: 'まだ獲得した勲章はありません。観光地を探索するかクイズに挑戦しよう！',
                    zh: '暂未解锁徽章，快前往探索景点或完成知识问答吧！',
                    ko: '아직 획득한 메달이 없습니다. 명소 탐험이나 퀴즈를 시작해 보세요!',
                    fr: 'Aucune médaille débloquée pour l’instant. Explorez les sites ou répondez aux quiz !',
                  })
                : tr(lang, {
                    id: 'Selamat! Seluruh Achievement Badge telah berhasil Anda buka.',
                    en: 'Congratulations! All Achievement Badges have been unlocked.',
                    ja: 'おめでとうございます！すべての実績バッジを獲得しました。',
                    zh: '恭喜！您已解锁全部成就徽章。',
                    ko: '축하합니다! 모든 업적 배지를 성공적으로 획득했습니다.',
                    fr: 'Félicitations ! Toutes les médailles sont débloquées.',
                  })}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid badge-cards-grid">
          {visibleBadges.map((ev) => (
            <AchievementBadgeCard
              key={ev.badge.id}
              evaluation={ev}
              onSelect={(picked) => setSelectedBadgeId(picked.badge.id)}
            />
          ))}
        </div>
      )}

      {/* Interactive Collector Badge Showcase Modal */}
      {selectedBadge && selectedTier && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedBadgeId(null);
          }}
        >
          <div
            className="modal-card stack-md"
            style={{ maxWidth: '500px' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="badge-showcase-modal-title"
          >
            <div className="row-between" style={{ flexWrap: 'nowrap', gap: '0.5rem' }}>
              <span className="badge badge-gold badge-singleline">
                <Award size={13} aria-hidden="true" />
                {selectedTier.rarityLabel}
              </span>
              <button
                type="button"
                className="icon-btn"
                aria-label={tr(lang, {
                  id: 'Tutup detail medali',
                  en: 'Close badge details',
                  ja: 'バッジ詳細を閉じる',
                  zh: '关闭徽章详情',
                  ko: '배지 상세 닫기',
                  fr: 'Fermer les détails de la médaille',
                })}
                onClick={() => setSelectedBadgeId(null)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div
              className={`badge-modal-stage ${selectedBadge.unlocked ? 'unlocked' : 'locked'}`}
              style={{ '--badge-accent': selectedBadge.badge.accentColor } as React.CSSProperties}
            >
              <BadgeCrestEmblem
                badgeId={selectedBadge.badge.id}
                unlocked={selectedBadge.unlocked}
                accentColor={selectedBadge.badge.accentColor}
                ribbonText={selectedTier.ribbonText}
                className="badge-modal-crest-svg"
              />
              <div className="chip-row" style={{ justifyContent: 'center' }}>
                {selectedBadge.unlocked ? (
                  <span className="badge badge-success">
                    <CheckCircle2 size={13} aria-hidden="true" />
                    {t(lang, 'badgeUnlockedMsg')}{' '}
                    {selectedBadge.unlockedAt
                      ? `• ${new Date(selectedBadge.unlockedAt).toLocaleDateString(getLocaleTag(lang))}`
                      : ''}
                  </span>
                ) : (
                  <span className="badge badge-neutral">
                    <Lock size={13} aria-hidden="true" />
                    {t(lang, 'questProgressLabel')} {selectedBadge.currentValue}/
                    {selectedBadge.targetValue} ({selectedPct}%)
                  </span>
                )}
              </div>
            </div>

            <div className="stack-sm">
              <h2 id="badge-showcase-modal-title" style={{ margin: 0, fontSize: '1.18rem' }}>
                {selectedBadge.badge.name}
              </h2>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {selectedBadge.badge.description}
              </p>

              <div className="badge-modal-req-box">
                <div className="row-between" style={{ fontSize: '0.78rem', marginBottom: '0.28rem' }}>
                  <span>{selectedBadge.badge.requirementLabel}</span>
                  <strong>{selectedBadge.unlocked ? '100%' : `${selectedPct}%`}</strong>
                </div>
                <div className="progress-track" aria-hidden="true">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${selectedBadge.unlocked ? 100 : selectedPct}%`,
                      background: selectedBadge.unlocked ? 'var(--green)' : undefined,
                    }}
                  />
                </div>
                {!selectedBadge.unlocked && (
                  <p style={{ margin: '0.38rem 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {t(lang, 'badgeMissingSteps', { n: remainingSteps })}
                  </p>
                )}
              </div>
            </div>

            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              {selectedBadge.badge.id === 'badge-juara-kuis' && onStartQuiz ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setSelectedBadgeId(null);
                    onStartQuiz();
                  }}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  {t(lang, 'badgeOpenArena')}
                </button>
              ) : selectedBadge.badge.id === 'badge-digital-explorer' ? (
                <Link
                  to="/qr"
                  className="btn btn-primary btn-sm"
                  onClick={() => setSelectedBadgeId(null)}
                >
                  <QrCode size={14} aria-hidden="true" />
                  {t(lang, 'badgeScanQr')}
                </Link>
              ) : (
                <Link
                  to="/explore"
                  className="btn btn-primary btn-sm"
                  onClick={() => setSelectedBadgeId(null)}
                >
                  <Compass size={14} aria-hidden="true" />
                  {selectedBadge.badge.id === 'badge-juara-kuis'
                    ? t(lang, 'badgeExploreAndQuiz')
                    : t(lang, 'badgeExplore3D')}
                </Link>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedBadgeId(null)}
              >
                {t(lang, 'vidFsClose')}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
