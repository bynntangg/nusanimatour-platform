import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Accessibility,
  ArrowUp,
  Calendar,
  ChevronLeft,
  Compass,
  Globe,
  HelpCircle,
  Home,
  Languages,
  Menu,
  QrCode,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QUESTS } from '../services/dataService';
import { getLanguageOption, LANGUAGE_OPTIONS, t, tr } from '../services/i18n';
import { localizeBadge, localizeLevelInfo } from '../services/contentI18n';
import type { LanguageCode } from '../types/models';
import { BadgeIcon } from './BadgeIcon';
import { NusaMascot } from './NusaMascot';
import { LanguageSwitcherModal } from './LanguageSwitcherModal';
import { ExplorerCharacterArtwork, resolveExplorerCharacter } from './ExplorerCharacter';
import { stopNarration } from '../services/narrationService';

function getPageRouteKey(pathname: string): string {
  if (pathname === '/') return 'home';
  if (pathname.startsWith('/explore')) return 'explore';
  if (pathname.startsWith('/destinasi')) return 'destinasi';
  if (pathname.startsWith('/quest') || pathname.startsWith('/misi')) return 'quest';
  if (pathname.startsWith('/events') || pathname.startsWith('/event')) return 'events';
  if (pathname.startsWith('/profile') || pathname.startsWith('/profil')) return 'profile';
  return 'default';
}

function getHeaderMeta(
  pathname: string,
  lang: LanguageCode,
): { title: string; subtitle: string; isSubPage: boolean } {
  if (pathname === '/') {
    return {
      title: t(lang, 'hdrHomeTitle'),
      subtitle: t(lang, 'brandTagline'),
      isSubPage: false,
    };
  }
  if (pathname.startsWith('/explore')) {
    return {
      title: t(lang, 'hdrExploreTitle'),
      subtitle: t(lang, 'hdrExploreSub'),
      isSubPage: false,
    };
  }
  if (pathname === '/destinasi') {
    return {
      title: t(lang, 'hdrDestTitle'),
      subtitle: t(lang, 'hdrDestSub'),
      isSubPage: false,
    };
  }
  if (pathname.startsWith('/destinasi/')) {
    return {
      title: t(lang, 'hdrDetailTitle'),
      subtitle: t(lang, 'hdrDetailSub'),
      isSubPage: true,
    };
  }
  if (pathname.startsWith('/quest') || pathname.startsWith('/misi')) {
    return {
      title: t(lang, 'hdrQuestTitle'),
      subtitle: t(lang, 'hdrQuestSub'),
      isSubPage: false,
    };
  }
  if (pathname === '/events' || pathname === '/event') {
    return {
      title: t(lang, 'hdrEventsTitle'),
      subtitle: t(lang, 'hdrEventsSub'),
      isSubPage: false,
    };
  }
  if (pathname.startsWith('/events/')) {
    return {
      title: t(lang, 'hdrEventDetailTitle'),
      subtitle: t(lang, 'hdrEventDetailSub'),
      isSubPage: true,
    };
  }
  if (pathname.startsWith('/qr') || pathname.startsWith('/scan')) {
    return {
      title: t(lang, 'hdrQrTitle'),
      subtitle: t(lang, 'hdrQrSub'),
      isSubPage: true,
    };
  }
  if (pathname.startsWith('/profile') || pathname.startsWith('/profil')) {
    return {
      title: t(lang, 'hdrProfileTitle'),
      subtitle: t(lang, 'hdrProfileSub'),
      isSubPage: false,
    };
  }
  if (pathname.startsWith('/pengaturan')) {
    return {
      title: t(lang, 'hdrSettingsTitle'),
      subtitle: t(lang, 'hdrSettingsSub'),
      isSubPage: true,
    };
  }
  if (pathname.startsWith('/bantuan')) {
    return {
      title: t(lang, 'hdrHelpTitle'),
      subtitle: t(lang, 'hdrHelpSub'),
      isSubPage: true,
    };
  }
  return {
    title: 'NUSANIMATOUR',
    subtitle: t(lang, 'brandTagline'),
    isSubPage: true,
  };
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, levelInfo, toasts, dismissToast, updatePreferences } = useApp();
  const lang = state.user.preferences.language;
  const activeLangOpt = useMemo(() => getLanguageOption(lang), [lang]);
  const localizedLevel = useMemo(
    () => localizeLevelInfo(levelInfo, lang),
    [levelInfo, lang],
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [langModalOpen, setLangModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const scrollViewportRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const pageRouteKey = getPageRouteKey(location.pathname);
  const headerMeta = getHeaderMeta(location.pathname, lang);
  const activeChar = resolveExplorerCharacter(state.user.avatar);

  const completedQuestsCount = Object.values(state.userQuests).filter((uq) =>
    Boolean(uq.completed_at),
  ).length;
  const hasNotifications =
    completedQuestsCount < QUESTS.length || state.reminders.length > 0;

  useEffect(() => {
    setMenuOpen(false);
    setMobileDrawerOpen(false);
    setLangModalOpen(false);
    stopNarration();
    if (scrollViewportRef.current) {
      scrollViewportRef.current.scrollTop = 0;
      scrollViewportRef.current.scrollLeft = 0;
    }
  }, [location.pathname]);

  useEffect(() => {
    const onOutside = (ev: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(ev.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onEscape = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setMenuOpen(false);
        setMobileDrawerOpen(false);
        setLangModalOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  const handleFooterQuickLanguage = (nextLang: LanguageCode) => {
    updatePreferences({
      language: nextLang,
    });
  };

  /** Navigates reliably from sub-pages even when opened directly (e.g. first-time QR scan). */
  const handleHeaderBack = () => {
    if (location.pathname.startsWith('/destinasi/')) {
      navigate('/destinasi');
      return;
    }
    const historyIdx = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof historyIdx === 'number' && historyIdx > 0) {
      navigate(-1);
      return;
    }
    navigate(location.pathname.startsWith('/events/') ? '/events' : '/');
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        {t(lang, 'skipToContent')}
      </a>

      <div className="app-workspace">
        <header className="site-header is-yellow-header">
          <div className="container header-inner">
            {/* Left Group: Mobile Back/Hamburger (<1024px) & Desktop Website Brand (>=1024px) */}
            <div className="header-left-group">
              {headerMeta.isSubPage ? (
                <button
                  type="button"
                  className="header-circle-btn mobile-only-header-back"
                  aria-label={t(lang, 'menuMobileBack')}
                  onClick={handleHeaderBack}
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  className="header-circle-btn mobile-menu-btn"
                  aria-expanded={mobileDrawerOpen}
                  aria-label={t(lang, 'menuMobileOpen')}
                  onClick={() => setMobileDrawerOpen(true)}
                >
                  <Menu size={19} aria-hidden="true" />
                </button>
              )}

              <Link to="/" className="header-brand-desktop" aria-label="NUSANIMATOUR">
                <img src="/logo.png" alt="Logo NUSANIMATOUR" className="header-brand-logo" />
                <div className="header-brand-text">
                  <span className="header-brand-name">NUSANIMATOUR</span>
                  <span className="header-brand-tagline">{t(lang, 'brandTagline')}</span>
                </div>
              </Link>
            </div>

            {/* Desktop Top Website Navbar (min-width: 1024px) */}
            <nav
              className="desktop-top-nav"
              aria-label={tr(lang, {
                id: 'Navigasi Utama',
                en: 'Primary Navigation',
                ja: 'メインナビゲーション',
                zh: '主导航栏',
                ko: '주요 탐색 메뉴',
                fr: 'Navigation principale',
              })}
            >
              <NavLink
                to="/"
                end
                className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}
              >
                <Home size={15} aria-hidden="true" />
                <span>{t(lang, 'navHome')}</span>
              </NavLink>
              <NavLink
                to="/explore"
                className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}
              >
                <Globe size={15} aria-hidden="true" />
                <span>{t(lang, 'navExplore')}</span>
              </NavLink>
              <NavLink
                to="/destinasi"
                className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}
              >
                <Compass size={15} aria-hidden="true" />
                <span>{t(lang, 'navDestinations')}</span>
              </NavLink>
              <NavLink
                to="/quest"
                className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}
              >
                <Trophy size={15} aria-hidden="true" />
                <span>{t(lang, 'navQuest')}</span>
              </NavLink>
              <NavLink
                to="/events"
                className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}
              >
                <Calendar size={15} aria-hidden="true" />
                <span>{t(lang, 'navEvents')}</span>
              </NavLink>
              <NavLink
                to="/qr"
                className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}
              >
                <QrCode size={15} aria-hidden="true" />
                <span>{t(lang, 'navQr')}</span>
              </NavLink>
              <NavLink
                to="/profile"
                className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}
              >
                <User size={15} aria-hidden="true" />
                <span>{t(lang, 'navProfile')}</span>
              </NavLink>
            </nav>

            {/* Mobile Centered Page Title */}
            <div className="mobile-header-title-wrap">
              <img
                src="/logo.png"
                alt=""
                width={22}
                height={22}
                className="mobile-header-logo"
                aria-hidden="true"
              />
              <span className="mobile-header-title">{headerMeta.title}</span>
            </div>

            {/* Right Actions: Language Switcher (replaces Quick Action), QR shortcut (tablet), Explorer Avatar */}
            <div className="header-actions">
              <button
                type="button"
                className="header-lang-btn"
                aria-label={`${t(lang, 'changeLangAria')} (${activeLangOpt.nativeName})`}
                aria-expanded={langModalOpen}
                title={`${t(lang, 'changeLangAria')} • ${activeLangOpt.nativeName}`}
                onClick={() => setLangModalOpen(true)}
              >
                <Languages size={16} aria-hidden="true" />
                <span className="header-lang-code">{activeLangOpt.shortCode}</span>
                <span className="header-lang-name">{activeLangOpt.nativeName}</span>
              </button>

              <Link
                to="/qr"
                className="icon-btn header-qr-tablet-up"
                aria-label={t(lang, 'navQr')}
                title={t(lang, 'navQr')}
              >
                <QrCode size={17} aria-hidden="true" />
                <span className="desktop-only-label">{t(lang, 'navQr')}</span>
              </Link>

              <div className="profile-menu-wrapper" ref={menuRef}>
                <button
                  type="button"
                  className="header-avatar-btn"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-label={tr(lang, { id: 'Menu Navigasi Lengkap', en: 'Full Navigation Menu', ja: 'フルナビゲーション', zh: '完整导航菜单', ko: '전체 탐색 메뉴', fr: 'Menu de Navigation Complet' })}
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  <span className="header-avatar-circle" aria-hidden="true">
                    <ExplorerCharacterArtwork
                      characterId={activeChar.id}
                      className="header-avatar-svg"
                    />
                  </span>
                  <span className="desktop-only-label" style={{ paddingRight: '0.45rem' }}>
                    Lv.{localizedLevel.level} • {state.user.total_xp} XP
                  </span>
                  {hasNotifications && (
                    <span className="header-notif-dot" aria-hidden="true" />
                  )}
                </button>

                {menuOpen && (
                  <div
                    className="profile-dropdown"
                    role="menu"
                    aria-label={tr(lang, { id: 'Menu Navigasi Lengkap', en: 'Full Navigation Menu', ja: 'フルナビゲーション', zh: '完整导航菜单', ko: '전체 탐색 메뉴', fr: 'Menu de Navigation Complet' })}
                  >
                    <div className="dropdown-header">
                      <div style={{ fontWeight: 800 }}>{state.user.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Lv.{localizedLevel.level} • {localizedLevel.title} ({state.user.total_xp} XP)
                      </div>
                    </div>
                    <Link to="/profile" className="dropdown-item" role="menuitem">
                      <User size={16} aria-hidden="true" />
                      {t(lang, 'navProfile')} {tr(lang, { id: 'Penjelajah', en: 'Explorer', ja: 'エクスプローラー', zh: '探索者', ko: '탐험가', fr: 'Explorateur' })}
                    </Link>
                    <Link to="/qr" className="dropdown-item" role="menuitem">
                      <QrCode size={16} aria-hidden="true" />
                      {t(lang, 'qrHubCta')}
                    </Link>
                    <Link to="/pengaturan" className="dropdown-item" role="menuitem">
                      <Accessibility size={16} aria-hidden="true" />
                      {t(lang, 'navSettings')} &amp; {t(lang, 'accessibilityQuick')}
                    </Link>
                    <Link to="/bantuan" className="dropdown-item" role="menuitem">
                      <HelpCircle size={16} aria-hidden="true" />
                      {t(lang, 'navHelp')}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <div
          key={location.pathname}
          ref={scrollViewportRef}
          className="page-scroll-viewport"
          data-page-route={pageRouteKey}
        >
          <main id="main-content" className="main-content container">
            {children}
          </main>

          {/* Upgraded Attractive Multi-Column Desktop Atlas Footer (Hidden on Mobile <1024px) */}
          <footer className="site-footer">
            <div className="container footer-atlas-shell">
              <div className="footer-atlas-grid">
                {/* Brand & Stats */}
                <div className="footer-brand-col">
                  <div className="footer-brand-head">
                    <img
                      src="/logo.png"
                      alt="Logo NUSANIMATOUR"
                      className="footer-brand-logo"
                    />
                    <div>
                      <span className="footer-atlas-badge">{t(lang, 'footerBadge')}</span>
                      <div className="footer-brand-title">NUSANIMATOUR</div>
                    </div>
                  </div>
                  <p className="footer-brand-desc">{t(lang, 'footerNote')}</p>
                  <div className="footer-stat-strip">
                    <span className="footer-stat-chip">
                      {t(lang, 'footerStatDestinations')}
                    </span>
                    <span className="footer-stat-chip">{t(lang, 'footerStatRegions')}</span>
                    <span className="footer-stat-chip">{t(lang, 'footerStatBadges')}</span>
                  </div>
                </div>

                {/* Column: Explore */}
                <div className="footer-nav-col">
                  <h3 className="footer-col-heading">{t(lang, 'footerColExplore')}</h3>
                  <div className="footer-links">
                    <Link to="/">{t(lang, 'navHome')}</Link>
                    <Link to="/explore">{t(lang, 'navExplore')}</Link>
                    <Link to="/destinasi">{t(lang, 'navDestinations')}</Link>
                    <Link to="/qr">{t(lang, 'navQr')}</Link>
                    <Link to="/events">{t(lang, 'navEvents')}</Link>
                  </div>
                </div>

                {/* Column: Mission & Info */}
                <div className="footer-nav-col">
                  <h3 className="footer-col-heading">{t(lang, 'footerColMission')}</h3>
                  <div className="footer-links">
                    <Link to="/quest">{t(lang, 'navQuest')}</Link>
                    <Link to="/profile">{t(lang, 'navProfile')}</Link>
                    <Link to="/pengaturan">{t(lang, 'navSettings')}</Link>
                    <Link to="/bantuan">{t(lang, 'navHelp')}</Link>
                  </div>
                </div>

                {/* Column: Multi-Language & Subtitle Selector */}
                <div className="footer-lang-col">
                  <h3 className="footer-col-heading">
                    <Languages size={14} aria-hidden="true" />
                    {t(lang, 'footerColLanguage')}
                  </h3>
                  <div className="footer-lang-pills" role="group" aria-label={t(lang, 'footerColLanguage')}>
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <button
                        key={opt.code}
                        type="button"
                        className={`footer-lang-pill ${lang === opt.code ? 'active' : ''}`}
                        aria-pressed={lang === opt.code}
                        onClick={() => handleFooterQuickLanguage(opt.code)}
                      >
                        <span className="footer-lang-code">{opt.shortCode}</span>
                        <span>{opt.nativeName}</span>
                      </button>
                    ))}
                  </div>
                  <p className="footer-lang-hint">
                    <Globe size={13} aria-hidden="true" style={{ flexShrink: 0 }} />
                    <span>{t(lang, 'footerLangHint')}</span>
                  </p>
                </div>
              </div>

              <div className="footer-bottom-bar">
                <span>
                  © 2025–2026 NUSANIMATOUR • {t(lang, 'brandTagline')}
                </span>
                <button
                  type="button"
                  className="footer-top-btn"
                  onClick={() => {
                    if (scrollViewportRef.current) {
                      scrollViewportRef.current.scrollTo({ top: 0, behavior: 'smooth' });
                    } else {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                >
                  <ArrowUp size={14} aria-hidden="true" />
                  <span>
                    {tr(lang, {
                      id: 'Ke Atas',
                      en: 'Back to Top',
                      ja: 'トップへ戻る',
                      zh: '返回顶部',
                      ko: '맨 위로',
                      fr: 'Haut de page',
                    })}
                  </span>
                </button>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Achievement Badge Toast Notifications */}
      {toasts.length > 0 && (
        <div className="toast-stack" role="status" aria-live="polite">
          {toasts.map((toast) => {
            const locBadge = localizeBadge(toast.badge, lang);
            return (
              <div key={toast.id} className="toast-card">
                <BadgeIcon image={toast.badge.image} size={24} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.75rem', color: '#FFC928', fontWeight: 700 }}>
                    {t(lang, 'toastBadgeUnlocked')}
                  </div>
                  <div style={{ fontWeight: 800 }}>{locBadge.name}</div>
                  <div style={{ fontSize: '0.82rem', opacity: 0.9 }}>
                    {locBadge.description}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={t(lang, 'toastClose')}
                  onClick={() => dismissToast(toast.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#ffffff',
                    cursor: 'pointer',
                    padding: '0.25rem',
                  }}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <NusaMascot />

      {/* Mobile Fixed Bottom Navigation: Center Floating Language Switcher Button */}
      <nav
        className="mobile-bottom-nav"
        aria-label={tr(lang, {
          id: 'Navigasi Bawah Mobile',
          en: 'Mobile Bottom Navigation',
          ja: 'モバイル下部ナビ',
          zh: '移动端底部导航',
          ko: '모바일 하단 내비게이션',
          fr: 'Navigation Mobile',
        })}
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        >
          <Home size={19} aria-hidden="true" />
          <span>{t(lang, 'navHome')}</span>
        </NavLink>

        <NavLink
          to="/destinasi"
          className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        >
          <Compass size={19} aria-hidden="true" />
          <span>{t(lang, 'navDestinations')}</span>
        </NavLink>

        <div className="mobile-quick-action-wrap">
          <button
            type="button"
            className="mobile-quick-action-btn mobile-lang-center-btn"
            aria-label={`${t(lang, 'changeLangAria')} (${activeLangOpt.nativeName})`}
            aria-expanded={langModalOpen}
            onClick={() => setLangModalOpen(true)}
          >
            <Languages size={18} strokeWidth={2.4} aria-hidden="true" />
            <span className="mobile-lang-center-code">{activeLangOpt.shortCode}</span>
          </button>
        </div>

        <NavLink
          to="/quest"
          className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        >
          <Trophy size={19} aria-hidden="true" />
          {hasNotifications && (
            <span className="mobile-nav-badge-dot" aria-hidden="true" />
          )}
          <span>{t(lang, 'navQuest')}</span>
        </NavLink>

        <NavLink
          to="/profile"
          className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        >
          <User size={19} aria-hidden="true" />
          <span>{t(lang, 'navProfile')}</span>
        </NavLink>
      </nav>

      {/* Multi-Language & Subtitle Switcher Modal (replaces Quick Action Sheet) */}
      <LanguageSwitcherModal
        isOpen={langModalOpen}
        onClose={() => setLangModalOpen(false)}
      />

      {/* Mobile App Slide-Over Navigation Drawer */}
      {mobileDrawerOpen && (
        <div
          className="mobile-drawer-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileDrawerOpen(false);
          }}
        >
          <nav
            className="mobile-drawer-panel stack-md"
            role="dialog"
            aria-modal="true"
            aria-label={tr(lang, { id: 'Menu Navigasi Lengkap', en: 'Full Navigation Menu', ja: 'フルナビゲーション', zh: '完整导航菜单', ko: '전체 탐색 메뉴', fr: 'Menu de Navigation Complet' })}
          >
            <div className="row-between">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
                <img
                  src="/logo.png"
                  alt=""
                  width={30}
                  height={30}
                  style={{ borderRadius: '999px', objectFit: 'cover', flexShrink: 0 }}
                  aria-hidden="true"
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.96rem' }}>
                    NUSANIMATOUR
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {state.user.name} • Lv.{localizedLevel.level} ({state.user.total_xp} XP)
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label={t(lang, 'menuCloseDrawer')}
                onClick={() => setMobileDrawerOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="mobile-drawer-links">
              <NavLink
                to="/"
                end
                className={({ isActive }) => `mobile-drawer-link ${isActive ? 'active' : ''}`}
              >
                <Home size={18} aria-hidden="true" />
                {t(lang, 'navHome')}
              </NavLink>
              <NavLink
                to="/explore"
                className={({ isActive }) => `mobile-drawer-link ${isActive ? 'active' : ''}`}
              >
                <Globe size={18} aria-hidden="true" />
                {t(lang, 'hdrExploreTitle')}
              </NavLink>
              <NavLink
                to="/destinasi"
                className={({ isActive }) => `mobile-drawer-link ${isActive ? 'active' : ''}`}
              >
                <Compass size={18} aria-hidden="true" />
                {t(lang, 'navDestinations')}
              </NavLink>
              <NavLink
                to="/quest"
                className={({ isActive }) => `mobile-drawer-link ${isActive ? 'active' : ''}`}
              >
                <Trophy size={18} aria-hidden="true" />
                {t(lang, 'hdrQuestTitle')}
              </NavLink>
              <NavLink
                to="/events"
                className={({ isActive }) => `mobile-drawer-link ${isActive ? 'active' : ''}`}
              >
                <Calendar size={18} aria-hidden="true" />
                {t(lang, 'navEvents')}
              </NavLink>
              <NavLink
                to="/profile"
                className={({ isActive }) => `mobile-drawer-link ${isActive ? 'active' : ''}`}
              >
                <User size={18} aria-hidden="true" />
                {t(lang, 'navProfile')} {tr(lang, { id: 'Penjelajah', en: 'Explorer', ja: 'エクスプローラー', zh: '探索者', ko: '탐험가', fr: 'Explorateur' })}
              </NavLink>
              <NavLink
                to="/qr"
                className={({ isActive }) => `mobile-drawer-link ${isActive ? 'active' : ''}`}
              >
                <QrCode size={18} aria-hidden="true" />
                {t(lang, 'qrHubCta')}
              </NavLink>
              <NavLink
                to="/pengaturan"
                className={({ isActive }) => `mobile-drawer-link ${isActive ? 'active' : ''}`}
              >
                <Accessibility size={18} aria-hidden="true" />
                {t(lang, 'navSettings')} &amp; {t(lang, 'accessibilityQuick')}
              </NavLink>
              <NavLink
                to="/bantuan"
                className={({ isActive }) => `mobile-drawer-link ${isActive ? 'active' : ''}`}
              >
                <HelpCircle size={18} aria-hidden="true" />
                {t(lang, 'navHelp')}
              </NavLink>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
};
