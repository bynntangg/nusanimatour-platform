import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Accessibility,
  Calendar,
  Compass,
  Globe,
  HelpCircle,
  Home,
  QrCode,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../services/i18n';
import { BadgeIcon } from './BadgeIcon';
import { NusaMascot } from './NusaMascot';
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

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, levelInfo, toasts, dismissToast } = useApp();
  const lang = state.user.preferences.language;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const scrollViewportRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const pageRouteKey = getPageRouteKey(location.pathname);

  useEffect(() => {
    setMenuOpen(false);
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
      if (ev.key === 'Escape') setMenuOpen(false);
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

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-link" aria-label="Beranda NUSANIMATOUR">
            <img src="/favicon.svg" alt="" className="brand-logo" aria-hidden="true" />
            <div className="brand-text">
              <span className="brand-name">NUSANIMATOUR</span>
              <span className="brand-tagline">{t(lang, 'brandTagline')}</span>
            </div>
          </Link>

          {/* 6 Main Navigation Menus per PRD v2.0 Section 6 */}
          <nav className="desktop-nav" aria-label="Navigasi Utama">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <Home size={16} aria-hidden="true" />
              {t(lang, 'navHome')}
            </NavLink>
            <NavLink
              to="/explore"
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <Globe size={16} aria-hidden="true" />
              {t(lang, 'navExplore')}
            </NavLink>
            <NavLink
              to="/destinasi"
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <Compass size={16} aria-hidden="true" />
              {t(lang, 'navDestinations')}
            </NavLink>
            <NavLink
              to="/quest"
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <Trophy size={16} aria-hidden="true" />
              {t(lang, 'navQuest')}
            </NavLink>
            <NavLink
              to="/events"
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <Calendar size={16} aria-hidden="true" />
              {t(lang, 'navEvents')}
            </NavLink>
            <NavLink
              to="/profile"
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <User size={16} aria-hidden="true" />
              {t(lang, 'navProfile')}
            </NavLink>
          </nav>

          <div className="header-actions">
            <Link
              to="/qr"
              className="icon-btn"
              aria-label={t(lang, 'navQr')}
              title={t(lang, 'navQr')}
            >
              <QrCode size={17} aria-hidden="true" />
              <span className="desktop-only-label">{t(lang, 'navQr')}</span>
            </Link>

            <div className="profile-menu-wrapper" ref={menuRef}>
              <button
                type="button"
                className="profile-chip"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Menu Explorer, Pengaturan, dan Bantuan"
                onClick={() => setMenuOpen((v) => !v)}
              >
                <User size={16} aria-hidden="true" />
                <span>Lv.{levelInfo.level}</span>
                <span className="desktop-only-label">• {state.user.total_xp} XP</span>
              </button>

              {menuOpen && (
                <div className="profile-dropdown" role="menu" aria-label="Menu Explorer">
                  <div className="dropdown-header">
                    <div style={{ fontWeight: 800 }}>{state.user.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Lv.{levelInfo.level} • {levelInfo.title}
                    </div>
                  </div>
                  <Link to="/profile" className="dropdown-item" role="menuitem">
                    <User size={16} aria-hidden="true" />
                    {t(lang, 'navProfile')} Explorer
                  </Link>
                  <Link to="/qr" className="dropdown-item" role="menuitem">
                    <QrCode size={16} aria-hidden="true" />
                    Pusat QR Code & Pindai
                  </Link>
                  <Link to="/pengaturan" className="dropdown-item" role="menuitem">
                    <Accessibility size={16} aria-hidden="true" />
                    {t(lang, 'navSettings')} & Aksesibilitas
                  </Link>
                  <Link to="/bantuan" className="dropdown-item" role="menuitem">
                    <HelpCircle size={16} aria-hidden="true" />
                    {t(lang, 'navHelp')} & Panduan
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Achievement Badge Toast Notifications */}
      {toasts.length > 0 && (
        <div className="toast-stack" role="status" aria-live="polite">
          {toasts.map((toast) => (
            <div key={toast.id} className="toast-card">
              <BadgeIcon image={toast.badge.image} size={24} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.75rem', color: '#fde68a', fontWeight: 700 }}>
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

      <NusaMascot />

      <nav className="mobile-bottom-nav" aria-label="Navigasi Bawah Mobile">
        <NavLink
          to="/explore"
          className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        >
          <Globe size={19} aria-hidden="true" />
          <span>{t(lang, 'navExplore')}</span>
        </NavLink>
        <NavLink
          to="/destinasi"
          className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        >
          <Compass size={19} aria-hidden="true" />
          <span>{t(lang, 'navDestinations')}</span>
        </NavLink>
        <NavLink
          to="/quest"
          className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        >
          <Trophy size={19} aria-hidden="true" />
          <span>{t(lang, 'navQuest')}</span>
        </NavLink>
        <NavLink
          to="/events"
          className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        >
          <Calendar size={19} aria-hidden="true" />
          <span>{t(lang, 'navEvents')}</span>
        </NavLink>
      </nav>
    </div>
  );
};
