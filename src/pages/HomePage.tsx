import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Compass,
  Globe,
  Info,
  MapPin,
  Play,
  QrCode,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BADGES,
  DESTINATIONS,
  EVENTS,
  QUESTS,
  REGIONS,
  getDestinationBySlug,
  getDestinationsByRegion,
} from '../services/dataService';
import { computeEventStatus } from '../services/progressionService';
import { t, tr, translateEventCategory, translateExplorationSource } from '../services/i18n';
import {
  localizeDestination,
  localizeEvent,
  localizeLevelInfo,
  localizeQuest,
} from '../services/contentI18n';
import { PILLARS_I18N } from '../data/translations/regionsQuestsBadges';
import type { CulturalEvent } from '../types/models';
import { EventDetailModal } from '../components/EventDetailModal';
import { IslandRegionCard } from '../components/IslandRegionCard';
import { CircularProgressRing } from '../components/SaasDashboardWidgets';
import { PillarIllustration } from '../components/LandingVisuals';
import { PixelFaunaIcon, PixelFaunaStrip } from '../components/PixelFauna';

export const HomePage: React.FC = () => {
  const { state, levelInfo, exploredSlugs } = useApp();
  const lang = state.user.preferences.language;
  const localizedLevel = useMemo(
    () => localizeLevelInfo(levelInfo, lang),
    [levelInfo, lang],
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [statsTab, setStatsTab] = useState<'stats' | 'katalog'>('stats');
  const [selectedEvent, setSelectedEvent] = useState<CulturalEvent | null>(null);
  const [pillarsModalOpen, setPillarsModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!pillarsModalOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPillarsModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pillarsModalOpen]);

  const completedQuestsCount = useMemo(
    () =>
      Object.values(state.userQuests).filter((uq) => Boolean(uq.completed_at)).length,
    [state.userQuests],
  );

  const featuredEvents = useMemo(
    () =>
      EVENTS.filter((ev) => computeEventStatus(ev) !== 'Selesai')
        .sort((a, b) => {
          if (a.isDemo !== b.isDemo) return a.isDemo ? 1 : -1;
          return a.event_date.localeCompare(b.event_date);
        })
        .slice(0, 3)
        .map((ev) => localizeEvent(ev, lang)),
    [lang],
  );

  const recentActivityItems = useMemo(() => {
    const explorationRows = state.explorations.slice(0, 2).map((exp) => {
      const rawDest = getDestinationBySlug(exp.destination_slug);
      const dest = rawDest ? localizeDestination(rawDest, lang) : null;
      return {
        id: exp.id,
        to: `/destinasi/${exp.destination_slug}`,
        title: dest?.name ?? exp.destination_slug,
        desc: `${dest?.province ?? 'Nusantara'} • ${translateExplorationSource(lang, exp.source)}`,
        statusLabel: t(lang, 'homeStatusExplored'),
        statusVariant: 'badge-success',
        metricText: t(lang, 'homeMetricDone'),
      };
    });

    const questRows = QUESTS.slice(0, 3 - explorationRows.length).map((q) => {
      const locQ = localizeQuest(q, lang);
      const uq = state.userQuests[q.id];
      const prog = uq?.progress ?? 0;
      const done = Boolean(uq?.completed_at);
      return {
        id: q.id,
        to: '/quest',
        title: locQ.title,
        desc: t(lang, 'homeProgressShort', {
          prog,
          target: q.target,
          label: locQ.targetLabel,
        }),
        statusLabel: done ? t(lang, 'homeStatusDone') : t(lang, 'homeStatusOngoing'),
        statusVariant: done ? 'badge-success' : 'badge-warning',
        metricText: `+${q.reward_xp} XP`,
      };
    });

    return [...explorationRows, ...questRows];
  }, [state.explorations, state.userQuests, lang]);

  const pillarsCards = useMemo(() => {
    const idCards = [
      {
        to: '/explore',
        variant: 'globe' as const,
        badge: 'Pilar 1 • Peta 3D',
        badgeCls: 'badge badge-brand',
        title: 'Globe 3D 30 Destinasi',
        desc: 'Titik wisata tampil langsung pada peta 3D & 2D.',
        icon: <Globe size={17} color="var(--text-primary)" aria-hidden="true" />,
      },
      {
        to: '/qr',
        variant: 'qr' as const,
        badge: 'Pilar 2 • QR Code',
        badgeCls: 'badge badge-gold',
        title: 'QR Code per Destinasi',
        desc: 'Pindai di lokasi untuk langsung memutar kisah destinasi.',
        icon: <QrCode size={17} color="var(--text-primary)" aria-hidden="true" />,
      },
      {
        to: '/destinasi/raja-ampat',
        variant: 'video' as const,
        badge: 'Pilar 3 • Animasi',
        badgeCls: 'badge badge-brand',
        title: 'Animasi Edukasi Destinasi',
        desc: 'Sejarah, demografi, dan informasi singkat tiap tempat.',
        icon: <Play size={17} color="var(--text-primary)" aria-hidden="true" />,
      },
      {
        to: '/quest',
        variant: 'quest' as const,
        badge: 'Pilar 4 • Misi',
        badgeCls: 'badge badge-gold',
        title: 'Kuis & Medali Digital',
        desc: 'Kumpulkan XP, buka medali digital, dan naik peringkat.',
        icon: <Trophy size={17} color="var(--text-primary)" aria-hidden="true" />,
      },
    ];
    if (lang === 'id') return idCards;
    const trCards = PILLARS_I18N[lang] ?? [];
    return idCards.map((card, idx) =>
      trCards[idx]
        ? {
            ...card,
            badge: trCards[idx].badge,
            title: trCards[idx].title,
            desc: trCards[idx].desc,
          }
        : card,
    );
  }, [lang]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <div className="stack-lg">
      {/* Retro Browser Window Hero + Overlapping Stats Card */}
      <section className="saas-dashboard-top" aria-labelledby="hero-heading">
        <div className="saas-yellow-band">
          <div className="retro-browser-window">
            <span className="retro-window-tab" aria-hidden="true">
              GAME FIRST
            </span>
            <div className="retro-window-bar">
              <span className="retro-window-url">{t(lang, 'homeBrowserBar')}</span>
              <div className="retro-window-dots" aria-hidden="true">
                <span className="retro-dot is-coral" />
                <span className="retro-dot is-yellow" />
                <span className="retro-dot is-green" />
              </div>
            </div>

            <div className="retro-window-body">
              <div className="saas-top-meta">
                <span className="retro-mono-kicker">{t(lang, 'homeEyebrow')}</span>
                <button
                  type="button"
                  className="retro-pillars-btn"
                  onClick={() => setPillarsModalOpen(true)}
                >
                  <Info size={13} aria-hidden="true" />
                  {t(lang, 'homePillarsBtn')}
                </button>
              </div>

              <h1 id="hero-heading" className="hero-display-title">
                {lang === 'id' ? (
                  <>
                    Eksplorasi <span className="hero-word-coral">Pariwisata Indonesia</span> Melalui{' '}
                    <span className="hero-highlight-block">Peta 3D</span>, QR Code &amp; Animasi.
                  </>
                ) : lang === 'en' ? (
                  <>
                    Explore <span className="hero-word-coral">Indonesian Tourism</span> via{' '}
                    <span className="hero-highlight-block">3D Map</span>, QR Codes &amp; Stories.
                  </>
                ) : lang === 'ja' ? (
                  <>
                    <span className="hero-highlight-block">3D地図</span>・QR・解説アニメで{' '}
                    <span className="hero-word-coral">インドネシア観光</span>を探検しよう。
                  </>
                ) : lang === 'zh' ? (
                  <>
                    通过 <span className="hero-highlight-block">3D 地图</span>、二维码与动画探索{' '}
                    <span className="hero-word-coral">印度尼西亚胜地</span>。
                  </>
                ) : lang === 'ko' ? (
                  <>
                    <span className="hero-highlight-block">3D 지도</span>·QR·애니메이션으로{' '}
                    <span className="hero-word-coral">인도네시아 관광</span>을 탐험하세요.
                  </>
                ) : (
                  <>
                    Explorez le <span className="hero-word-coral">Tourisme Indonésien</span> par{' '}
                    <span className="hero-highlight-block">Carte 3D</span>, QR &amp; Récits.
                  </>
                )}
              </h1>

              <p
                style={{
                  margin: '0.35rem 0 0.65rem',
                  fontSize: '0.92rem',
                  color: 'var(--text-body)',
                }}
              >
                {t(lang, 'homeHeroLead')} <strong>{t(lang, 'homeHeroStrong')}</strong>{' '}
                {t(lang, 'homeHeroTail')}
              </p>

              <div
                className="row-between"
                style={{ gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', margin: '0.68rem 0' }}
              >
                <div
                  className="retro-flow-strip"
                  style={{ margin: 0 }}
                  aria-label={tr(lang, {
                    id: 'Alur pengalaman penjelajah',
                    en: 'Explorer experience loop',
                    ja: '探検ステップ',
                    zh: '探险体验流程',
                    ko: '탐험 경험 흐름',
                    fr: 'Boucle d’exploration',
                  })}
                >
                  <span className="retro-flow-chip is-coral">
                    <Play size={11} aria-hidden="true" />
                    Play
                  </span>
                  <span className="retro-flow-arrow" aria-hidden="true">
                    →
                  </span>
                  <span className="retro-flow-chip is-yellow">Get Curious</span>
                  <span className="retro-flow-arrow" aria-hidden="true">
                    →
                  </span>
                  <span className="retro-flow-chip is-green">Earn</span>
                </div>
                <PixelFaunaStrip species={['cenderawasih', 'komodo', 'orangutan']} />
              </div>

              <form
                className="hero-search-form"
                style={{ marginBottom: '0.35rem' }}
                onSubmit={handleHeroSearch}
              >
                <label htmlFor="hero-search" className="sr-only">
                  {t(lang, 'homeSearchLabel')}
                </label>
                <input
                  id="hero-search"
                  type="search"
                  className="hero-search-input"
                  placeholder={t(lang, 'homeSearchPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                  <Search size={17} aria-hidden="true" />
                  {t(lang, 'homeSearchBtn')}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Overlapping White Main Statistics Card */}
        <div
          className="saas-stats-overlap-card"
          aria-label={t(lang, 'homeTabStats')}
        >
          <div className="saas-stats-tabs" role="tablist" aria-label={t(lang, 'homeTabStats')}>
            <button
              type="button"
              role="tab"
              aria-selected={statsTab === 'stats'}
              className={`saas-tab-btn ${statsTab === 'stats' ? 'active' : ''}`}
              onClick={() => setStatsTab('stats')}
            >
              {t(lang, 'homeTabStats')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={statsTab === 'katalog'}
              className={`saas-tab-btn ${statsTab === 'katalog' ? 'active' : ''}`}
              onClick={() => setStatsTab('katalog')}
            >
              {t(lang, 'homeTabCatalog', { count: DESTINATIONS.length })}
            </button>
          </div>

          {statsTab === 'stats' ? (
            <div>
              <div className="row-between" style={{ marginBottom: '0.35rem' }}>
                <span className="retro-mono-kicker">
                  {state.user.name} ·{' '}
                  {t(lang, 'homeMedalsCount', {
                    unlocked: state.unlockedBadges.length,
                    total: BADGES.length,
                  })}
                </span>
                <span className="badge badge-brand" style={{ fontSize: '0.68rem' }}>
                  Lv.{localizedLevel.level} • {localizedLevel.title}
                </span>
              </div>

              <div className="saas-gauge-grid">
                <CircularProgressRing
                  value={exploredSlugs.length}
                  max={DESTINATIONS.length}
                  centerText={`${exploredSlugs.length}`}
                  label={t(lang, 'homeStatDest')}
                  accentColor="#F6633F"
                />
                <CircularProgressRing
                  value={completedQuestsCount}
                  max={QUESTS.length}
                  centerText={`${completedQuestsCount}`}
                  label={t(lang, 'homeStatQuest')}
                  accentColor="#FFC93C"
                />
                <CircularProgressRing
                  value={state.user.total_xp}
                  max={Math.max(100, localizedLevel.nextLevelMinXp ?? 1200)}
                  centerText={state.user.total_xp}
                  label={t(lang, 'homeStatXp')}
                  accentColor="#17A67C"
                />
              </div>

              <div style={{ marginTop: '0.5rem' }}>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-valuenow={localizedLevel.progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={t(lang, 'homeStatXp')}
                >
                  <div
                    className="progress-fill"
                    style={{ width: `${localizedLevel.progressPercent}%` }}
                  />
                </div>
                <div className="row-between retro-mono-kicker" style={{ marginTop: '0.32rem' }}>
                  <span>{state.user.total_xp} XP</span>
                  <span>
                    {localizedLevel.nextLevelMinXp !== null
                      ? t(lang, 'homeXpToNext', {
                          xp: localizedLevel.xpToNextLevel,
                          nextLv: localizedLevel.level + 1,
                        })
                      : t(lang, 'homeMaxLevel')}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="row-between" style={{ marginBottom: '0.35rem' }}>
                <span className="retro-mono-kicker">{t(lang, 'homeCatalogTitle')}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 800 }}>
                  {REGIONS.length} {t(lang, 'homeRegionsSuffix')}
                </span>
              </div>

              <div className="saas-gauge-grid">
                <CircularProgressRing
                  value={DESTINATIONS.length}
                  max={DESTINATIONS.length}
                  centerText={DESTINATIONS.length}
                  label={t(lang, 'homeStatDest')}
                  accentColor="#F6633F"
                />
                <CircularProgressRing
                  value={EVENTS.length}
                  max={30}
                  centerText={EVENTS.length}
                  label={t(lang, 'homeStatEvents')}
                  accentColor="#FFC93C"
                />
                <CircularProgressRing
                  value={REGIONS.length}
                  max={REGIONS.length}
                  centerText={REGIONS.length}
                  label={t(lang, 'homeStatRegions')}
                  accentColor="#17A67C"
                />
              </div>
            </div>
          )}

          <div className="chip-row hero-cta-row" style={{ marginTop: '0.75rem' }}>
            <Link to="/explore" className="btn btn-primary btn-sm">
              <Globe size={16} aria-hidden="true" />
              {t(lang, 'exploreNowCta')}
            </Link>
            <Link to="/qr" className="btn btn-gold btn-sm">
              <QrCode size={16} aria-hidden="true" />
              {t(lang, 'qrHubCta')}
            </Link>
          </div>
        </div>
      </section>

      {/* 2-Column Alternating Dark & White Feature Cards */}
      <section aria-labelledby="categories-heading">
        <div className="saas-section-heading-row">
          <div className="saas-section-label">
            <span id="categories-heading">{t(lang, 'homeFeaturesHeading')}</span>
            <span className="saas-count-pill">4</span>
          </div>
          <Link to="/destinasi" style={{ fontSize: '0.78rem', fontWeight: 800, textDecoration: 'none' }}>
            {t(lang, 'homeViewAll')}
          </Link>
        </div>

        <div className="saas-categories-grid">
          <Link to="/explore" className="saas-category-card is-dark">
            <span className="saas-icon-circle" aria-hidden="true">
              <Globe size={19} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>
                {t(lang, 'homeFeatGlobeTitle')}
              </div>
              <span className="saas-category-tag">{t(lang, 'homeFeatGlobeTag')}</span>
            </div>
            <div className="stack-sm" style={{ gap: '0.3rem' }}>
              <div className="saas-category-bar">
                <div
                  className="saas-category-bar-fill"
                  style={{
                    width: `${Math.max(12, Math.round((exploredSlugs.length / DESTINATIONS.length) * 100))}%`,
                  }}
                />
              </div>
              <span className="saas-category-meta">
                {t(lang, 'homeFeatOpened', {
                  n: exploredSlugs.length,
                  total: DESTINATIONS.length,
                })}
              </span>
            </div>
          </Link>

          <Link to="/destinasi" className="saas-category-card is-light">
            <span className="saas-icon-circle" aria-hidden="true">
              <Compass size={19} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>
                {t(lang, 'homeFeatDestTitle')}
              </div>
              <span className="saas-category-tag">{t(lang, 'homeFeatDestTag')}</span>
            </div>
            <div className="stack-sm" style={{ gap: '0.3rem' }}>
              <div className="saas-category-bar">
                <div className="saas-category-bar-fill" style={{ width: '100%' }} />
              </div>
              <span className="saas-category-meta">{t(lang, 'homeFeatDestMeta')}</span>
            </div>
          </Link>

          <Link to="/quest" className="saas-category-card is-dark">
            <span className="saas-icon-circle" aria-hidden="true">
              <Trophy size={19} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>
                {t(lang, 'homeFeatQuestTitle')}
              </div>
              <span className="saas-category-tag">{t(lang, 'homeFeatQuestTag')}</span>
            </div>
            <div className="stack-sm" style={{ gap: '0.3rem' }}>
              <div className="saas-category-bar">
                <div
                  className="saas-category-bar-fill"
                  style={{
                    width: `${Math.max(14, Math.round((completedQuestsCount / QUESTS.length) * 100))}%`,
                  }}
                />
              </div>
              <span className="saas-category-meta">
                {t(lang, 'homeFeatQuestMeta', {
                  n: completedQuestsCount,
                  total: QUESTS.length,
                })}
              </span>
            </div>
          </Link>

          <Link to="/events" className="saas-category-card is-light">
            <span className="saas-icon-circle" aria-hidden="true">
              <Calendar size={19} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>
                {t(lang, 'homeFeatEventsTitle')}
              </div>
              <span className="saas-category-tag">{t(lang, 'homeFeatEventsTag')}</span>
            </div>
            <div className="stack-sm" style={{ gap: '0.3rem' }}>
              <div className="saas-category-bar">
                <div className="saas-category-bar-fill" style={{ width: '78%' }} />
              </div>
              <span className="saas-category-meta">
                {t(lang, 'homeFeatEventsMeta', { n: EVENTS.length })}
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Recent Activity White Grouped Card */}
      <section aria-labelledby="recent-activity-heading">
        <div className="saas-section-heading-row">
          <div className="saas-section-label">
            <span id="recent-activity-heading">{t(lang, 'homeActivityHeading')}</span>
            <span className="saas-count-pill">{recentActivityItems.length}</span>
          </div>
          <Link to="/quest" style={{ fontSize: '0.78rem', fontWeight: 800, textDecoration: 'none' }}>
            {t(lang, 'homeViewAllQuests')}
          </Link>
        </div>

        <div className="saas-recent-card">
          {recentActivityItems.map((item) => (
            <Link key={item.id} to={item.to} className="saas-recent-row">
              <span className="saas-recent-icon" aria-hidden="true">
                <Compass size={17} />
              </span>
              <div className="saas-recent-info">
                <div className="saas-recent-title">{item.title}</div>
                <div className="saas-recent-desc">{item.desc}</div>
              </div>
              <div className="saas-recent-right">
                <span
                  className={`badge ${item.statusVariant}`}
                  style={{ fontSize: '0.68rem', padding: '0.12rem 0.48rem' }}
                >
                  {item.statusLabel}
                </span>
                <span style={{ fontWeight: 800, fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                  {item.metricText}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Six Archipelago Regions */}
      <section aria-labelledby="regions-heading" className="regions-showcase-section">
        <div className="section-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <PixelFaunaIcon species="penyu" size={30} />
            <h2 id="regions-heading" className="section-title">
              {t(lang, 'homeSixRegionsTitle')}
            </h2>
          </div>
          <Link to="/destinasi" className="btn btn-ghost btn-sm">
            {t(lang, 'homeSeeAllArrow')}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="regions-archipelago-grid">
          {REGIONS.map((region) => (
            <IslandRegionCard
              key={region.id}
              region={region}
              destinations={getDestinationsByRegion(region.id)}
            />
          ))}
        </div>
      </section>

      {/* Featured Events */}
      <section aria-labelledby="events-heading">
        <div className="section-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <PixelFaunaIcon species="jalak" size={30} />
            <div>
              <h2 id="events-heading" className="section-title">
                {t(lang, 'homeFeaturedEventsTitle')}
              </h2>
              <p className="section-subtitle">{t(lang, 'demoEventBanner')}.</p>
            </div>
          </div>
          <Link to="/events" className="btn btn-ghost btn-sm">
            {t(lang, 'homeAllEventsBtn')}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid events-featured-grid">
          {featuredEvents.map((ev) => (
            <article key={ev.id} className="card event-visual-card">
              <div className="card-body stack-sm" style={{ flex: 1 }}>
                <div className="row-between" style={{ gap: '0.4rem', alignItems: 'center' }}>
                  <span className="retro-mono-kicker" style={{ color: 'var(--coral)' }}>
                    {translateEventCategory(lang, ev.category)}
                  </span>
                  <span className="retro-mono-kicker">{ev.region}</span>
                </div>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                  <button
                    type="button"
                    className="event-title-trigger"
                    onClick={() => setSelectedEvent(ev)}
                  >
                    {ev.title}
                  </button>
                </h3>
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.48,
                  }}
                >
                  {ev.description}
                </p>
                <div className="event-compact-meta">
                  <span className="event-meta-row">
                    <Calendar size={14} color="var(--text-primary)" aria-hidden="true" />
                    <span>
                      <strong>{t(lang, 'homeScheduleLabel')}:</strong> {ev.event_date}
                    </span>
                  </span>
                  <span className="event-meta-row">
                    <MapPin size={14} color="var(--text-primary)" aria-hidden="true" />
                    <span>
                      <strong>{t(lang, 'homeLocationLabel')}:</strong> {ev.province}
                    </span>
                  </span>
                </div>
                <div style={{ marginTop: 'auto', paddingTop: '0.35rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelectedEvent(ev)}
                  >
                    {t(lang, 'homeEventDetailBtn')}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Modal: 4 Core Pillars */}
      {pillarsModalOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPillarsModalOpen(false);
          }}
        >
          <div
            className="modal-card stack-md"
            style={{ maxWidth: '820px' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pillars-heading"
          >
            <div className="row-between">
              <h2 id="pillars-heading" style={{ margin: 0, fontSize: '1.15rem' }}>
                {t(lang, 'homePillarsModalTitle')}
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label={t(lang, 'homeClosePillarsAria')}
                onClick={() => setPillarsModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-2">
              {pillarsCards.map((p) => (
                <Link
                  key={p.variant}
                  to={p.to}
                  className="card pillar-visual-card"
                  style={{ textDecoration: 'none' }}
                  onClick={() => setPillarsModalOpen(false)}
                >
                  <div className="pillar-visual-header">
                    <PillarIllustration variant={p.variant} />
                  </div>
                  <div className="card-body stack-sm">
                    <div className="row-between">
                      <span className={p.badgeCls}>{p.badge}</span>
                      {p.icon}
                    </div>
                    <h3 style={{ margin: 0, fontSize: '0.96rem' }}>{p.title}</h3>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {p.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
};
