import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Accessibility,
  Calendar,
  ChevronLeft,
  Compass,
  Globe,
  HelpCircle,
  Home,
  Menu,
  QrCode,
  Trophy,
  User,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QUESTS } from '../services/dataService';
import { t } from '../services/i18n';
import { BadgeIcon } from './BadgeIcon';
import { NusaMascot } from './NusaMascot';
import { QuickActionSheet } from './SaasDashboardWidgets';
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

function getHeaderMeta(pathname: string): { title: string; subtitle: string; isSubPage: boolean } {
  if (pathname === '/') {
    return { title: 'Beranda', subtitle: 'Pindai Cerita, Jelajahi Pesona', isSubPage: false };
  }
  if (pathname.startsWith('/explore')) {
    return { title: 'Explore Globe', subtitle: '30 Destinasi dalam Peta 3D', isSubPage: false };
  }
  if (pathname === '/destinasi') {
    return { title: 'Destinasi', subtitle: 'Katalog 6 Wilayah Kepulauan', isSubPage: false };
  }
  if (pathname.startsWith('/destinasi/')) {
    return { title: 'Detail Destinasi', subtitle: 'Animasi Edukasi & Kuis QR', isSubPage: true };
  }
  if (pathname.startsWith('/quest') || pathname.startsWith('/misi')) {
    return { title: 'Quest & Medali', subtitle: 'Tantangan Kuis & Peringkat', isSubPage: false };
  }
  if (pathname === '/events' || pathname === '/event') {
    return { title: 'Events', subtitle: 'Kalender Budaya Nusantara', isSubPage: false };
  }
  if (pathname.startsWith('/events/')) {
    return { title: 'Detail Event', subtitle: 'Jadwal & Informasi Agenda', isSubPage: true };
  }
  if (pathname.startsWith('/qr') || pathname.startsWith('/scan')) {
    return { title: 'QR Code', subtitle: 'Pemindai & Katalog QR Lokasi', isSubPage: true };
  }
  if (pathname.startsWith('/profile') || pathname.startsWith('/profil')) {
    return { title: 'Profile', subtitle: 'Paspor & Karakter Penjelajah', isSubPage: false };
  }
  if (pathname.startsWith('/pengaturan')) {
    return { title: 'Pengaturan', subtitle: 'Bahasa & Aksesibilitas', isSubPage: true };
  }
  if (pathname.startsWith('/bantuan')) {
    return { title: 'Bantuan & FAQ', subtitle: 'Panduan Level & Platform', isSubPage: true };
  }
  return { title: 'NUSANIMATOUR', subtitle: 'Pindai Cerita, Jelajahi Pesona', isSubPage: true };
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, levelInfo, toasts, dismissToast } = useApp();
  const lang = state.user.preferences.language;
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [quickActionOpen, setQuickActionOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const scrollViewportRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const pageRouteKey = getPageRouteKey(location.pathname);
  const headerMeta = getHeaderMeta(location.pathname);
  const activeChar = resolveExplorerCharacter(state.user.avatar);

  const completedQuestsCount = Object.values(state.userQuests).filter((uq) =>
    Boolean(uq.completed_at),
  ).length;
  const hasNotifications =
    completedQuestsCount < QUESTS.length || state.reminders.length > 0;

  useEffect(() => {
    setMenuOpen(false);
    setMobileDrawerOpen(false);
    setQuickActionOpen(false);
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
        setQuickActionOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        {t(lang, 'skipToContent')}
      </a>

      {/* Desktop Left Sidebar Navigation (min-width: 1024px) */}
      <aside className="desktop-sidebar" aria-label="Sidebar Navigasi NUSANIMATOUR">
        <Link to="/" className="sidebar-brand" aria-label="Beranda NUSANIMATOUR">
          <img src="/logo.png" alt="Logo NUSANIMATOUR" className="brand-logo" />
          <div className="brand-text">
            <span className="brand-name">NUSANIMATOUR</span>
            <span className="brand-tagline">{t(lang, 'brandTagline')}</span>
          </div>
        </Link>

        <div className="sidebar-section-label">Menu Utama</div>
        <nav className="desktop-nav" aria-label="Navigasi Utama">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            <Home size={17} aria-hidden="true" />
            {t(lang, 'navHome')}
          </NavLink>
          <NavLink
            to="/explore"
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            <Globe size={17} aria-hidden="true" />
            {t(lang, 'navExplore')}
          </NavLink>
          <NavLink
            to="/destinasi"
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            <Compass size={17} aria-hidden="true" />
            {t(lang, 'navDestinations')}
          </NavLink>
          <NavLink
            to="/quest"
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            <Trophy size={17} aria-hidden="true" />
            {t(lang, 'navQuest')}
          </NavLink>
          <NavLink
            to="/events"
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            <Calendar size={17} aria-hidden="true" />
            {t(lang, 'navEvents')}
          </NavLink>
          <NavLink
            to="/qr"
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            <QrCode size={17} aria-hidden="true" />
            {t(lang, 'navQr')}
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            <User size={17} aria-hidden="true" />
            {t(lang, 'navProfile')}
          </NavLink>
        </nav>

        <div className="sidebar-section-label">Lainnya</div>
        <div className="desktop-nav">
          <NavLink
            to="/pengaturan"
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            <Accessibility size={17} aria-hidden="true" />
            {t(lang, 'navSettings')}
          </NavLink>
          <NavLink
            to="/bantuan"
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            <HelpCircle size={17} aria-hidden="true" />
            {t(lang, 'navHelp')}
          </NavLink>
        </div>

        <div className="sidebar-xp-card">
          <div className="row-between">
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#FFD95A' }}>
              Lv.{levelInfo.level} • {levelInfo.title}
            </span>
            <span style={{ fontSize: '0.74rem', fontWeight: 800 }}>
              {state.user.total_xp} XP
            </span>
          </div>
          <div style={{ fontSize: '0.78rem', color: '#D4D4D4' }}>
            {completedQuestsCount}/{QUESTS.length} Misi Quest Tuntas
          </div>
          <button
            type="button"
            className="btn btn-gold sidebar-quick-btn"
            onClick={() => setQuickActionOpen(true)}
          >
            <Zap size={16} aria-hidden="true" />
            Quick Action
          </button>
        </div>
      </aside>

      {/* Main Content Column (Right on Desktop, Full Column on Mobile/Tablet) */}
      <div className="app-workspace">
        <header className="site-header is-yellow-header">
          <div className="container header-inner">
            {/* Mobile Left Control: Back on sub-pages or Hamburger Menu on main tabs */}
            <div className="header-left-group">
              {headerMeta.isSubPage ? (
                <button
                  type="button"
                  className="header-circle-btn mobile-only-header-back"
                  aria-label="Kembali ke halaman sebelumnya"
                  onClick={() => navigate(-1)}
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  className="header-circle-btn mobile-menu-btn"
                  aria-expanded={mobileDrawerOpen}
                  aria-label="Buka menu navigasi mobile"
                  onClick={() => setMobileDrawerOpen(true)}
                >
                  <Menu size={19} aria-hidden="true" />
                </button>
              )}

              {/* Desktop Top Header Context Title */}
              <div className="desktop-header-context">
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.15 }}>
                    {headerMeta.title}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {headerMeta.subtitle}
                  </div>
                </div>
              </div>
            </div>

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

            {/* Right Actions: QR shortcut (tablet/desktop), Explorer Avatar with Notification Dot */}
            <div className="header-actions">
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
                  aria-label="Menu Explorer, Pengaturan, dan Bantuan"
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  <span className="header-avatar-circle" aria-hidden="true">
                    <ExplorerCharacterArtwork characterId={activeChar.id} className="header-avatar-svg" />
                  </span>
                  <span className="desktop-only-label" style={{ paddingRight: '0.45rem' }}>
                    Lv.{levelInfo.level} • {state.user.total_xp} XP
                  </span>
                  {hasNotifications && (
                    <span className="header-notif-dot" aria-hidden="true" />
                  )}
                </button>

                {menuOpen && (
                  <div className="profile-dropdown" role="menu" aria-label="Menu Explorer">
                    <div className="dropdown-header">
                      <div style={{ fontWeight: 800 }}>{state.user.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Lv.{levelInfo.level} • {levelInfo.title} ({state.user.total_xp} XP)
                      </div>
                    </div>
                    <Link to="/profile" className="dropdown-item" role="menuitem">
                      <User size={16} aria-hidden="true" />
                      {t(lang, 'navProfile')} Explorer
                    </Link>
                    <Link to="/qr" className="dropdown-item" role="menuitem">
                      <QrCode size={16} aria-hidden="true" />
                      Pusat QR Code &amp; Pindai
                    </Link>
                    <Link to="/pengaturan" className="dropdown-item" role="menuitem">
                      <Accessibility size={16} aria-hidden="true" />
                      {t(lang, 'navSettings')} &amp; Aksesibilitas
                    </Link>
                    <Link to="/bantuan" className="dropdown-item" role="menuitem">
                      <HelpCircle size={16} aria-hidden="true" />
                      {t(lang, 'navHelp')} &amp; Panduan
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

          <footer className="site-footer">
            <div className="container footer-inner">
              <p style={{ margin: 0 }}>{t(lang, 'footerNote')}</p>
              <div className="footer-links">
                <Link to="/explore">{t(lang, 'navExplore')}</Link>
                <Link to="/destinasi">{t(lang, 'navDestinations')}</Link>
                <Link to="/qr">{t(lang, 'navQr')}</Link>
                <Link to="/quest">{t(lang, 'navQuest')}</Link>
                <Link to="/events">{t(lang, 'navEvents')}</Link>
                <Link to="/pengaturan">{t(lang, 'accessibilityQuick')}</Link>
                <Link to="/bantuan">{t(lang, 'navHelp')}</Link>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Achievement Badge Toast Notifications */}
      {toasts.length > 0 && (
        <div className="toast-stack" role="status" aria-live="polite">
          {toasts.map((toast) => (
            <div key={toast.id} className="toast-card">
              <BadgeIcon image={toast.badge.image} size={24} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.75rem', color: '#FFC928', fontWeight: 700 }}>
                  BADGE BARU TERBUKA!
                </div>
                <div style={{ fontWeight: 800 }}>{toast.badge.name}</div>
                <div style={{ fontSize: '0.82rem', opacity: 0.9 }}>
                  {toast.badge.description}
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup notifikasi badge"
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
          ))}
        </div>
      )}

      <NusaMascot />

      {/* Mobile Fixed Bottom Navigation: Existing Features + Floating Yellow Quick Action Center */}
      <nav className="mobile-bottom-nav" aria-label="Navigasi Bawah Mobile">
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
            className="mobile-quick-action-btn"
            aria-label="Buka Quick Action"
            aria-expanded={quickActionOpen}
            onClick={() => setQuickActionOpen(true)}
          >
            <Zap size={22} strokeWidth={2.4} aria-hidden="true" />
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

      {/* Center Floating Quick Action Modal Sheet */}
      <QuickActionSheet
        open={quickActionOpen}
        onClose={() => setQuickActionOpen(false)}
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
            aria-label="Menu Navigasi Lengkap"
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
                    {state.user.name} • Lv.{levelInfo.level} ({state.user.total_xp} XP)
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Tutup menu navigasi"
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
                {t(lang, 'navExplore')} Peta 3D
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
                {t(lang, 'navQuest')} &amp; Medali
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
                {t(lang, 'navProfile')} Penjelajah
              </NavLink>
              <NavLink
                to="/qr"
                className={({ isActive }) => `mobile-drawer-link ${isActive ? 'active' : ''}`}
              >
                <QrCode size={18} aria-hidden="true" />
                {t(lang, 'navQr')} &amp; Pemindai
              </NavLink>
              <NavLink
                to="/pengaturan"
                className={({ isActive }) => `mobile-drawer-link ${isActive ? 'active' : ''}`}
              >
                <Accessibility size={18} aria-hidden="true" />
                {t(lang, 'navSettings')} &amp; Aksesibilitas
              </NavLink>
              <NavLink
                to="/bantuan"
                className={({ isActive }) => `mobile-drawer-link ${isActive ? 'active' : ''}`}
              >
                <HelpCircle size={18} aria-hidden="true" />
                {t(lang, 'navHelp')} &amp; FAQ
              </NavLink>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
};
