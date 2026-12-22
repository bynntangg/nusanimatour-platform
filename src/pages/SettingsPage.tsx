import React, { useState } from 'react';
import {
  Accessibility,
  CheckCircle2,
  Languages,
  RotateCcw,
  ShieldCheck,
  Volume2,
  WifiOff,
} from 'lucide-react';
import type {
  ContrastSetting,
  LanguageCode,
  ReducedMotionSetting,
  TextSizeSetting,
} from '../types/models';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS, t, tr } from '../services/i18n';
import { PageHeroBanner } from '../components/PageVisuals';

export const SettingsPage: React.FC = () => {
  const { state, exploredSlugs, updatePreferences, resetDemoProgress } = useApp();
  const prefs = state.user.preferences;
  const lang = prefs.language;
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const applyChange = (patch: Partial<typeof prefs>) => {
    updatePreferences(patch);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div className="stack-lg">
      <PageHeroBanner
        variant="settings"
        showArt={false}
        badgeText={t(lang, 'setHeroBadge')}
        title={t(lang, 'setHeroTitle')}
        description={t(lang, 'setHeroDesc')}
      >
        {savedNotice && (
          <span className="badge badge-success" role="status">
            <CheckCircle2 size={14} aria-hidden="true" />
            {t(lang, 'setSavedToast')}
          </span>
        )}
      </PageHeroBanner>

      {/* Visual & Reading Accessibility */}
      <section className="card" aria-labelledby="acc-visual-heading">
        <div className="card-body stack-md">
          <h2
            id="acc-visual-heading"
            style={{
              margin: 0,
              fontSize: '1.2rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <Accessibility size={20} aria-hidden="true" />
            {t(lang, 'setVisualHeading')}
          </h2>

          <div className="grid grid-3">
            <div>
              <label
                htmlFor="pref-text-size"
                style={{ display: 'block', fontWeight: 700, marginBottom: '0.35rem' }}
              >
                {t(lang, 'setTextSizeLabel')}
              </label>
              <select
                id="pref-text-size"
                className="select"
                value={prefs.textSize}
                onChange={(e) =>
                  applyChange({ textSize: e.target.value as TextSizeSetting })
                }
              >
                <option value="normal">
                  {tr(lang, {
                    id: 'Normal (16px)',
                    en: 'Normal (16px)',
                    ja: '標準 (16px)',
                    zh: '正常 (16px)',
                    ko: '보통 (16px)',
                    fr: 'Normal (16px)',
                  })}
                </option>
                <option value="large">
                  {tr(lang, {
                    id: 'Besar (18px)',
                    en: 'Large (18px)',
                    ja: '大 (18px)',
                    zh: '大号 (18px)',
                    ko: '크게 (18px)',
                    fr: 'Grand (18px)',
                  })}
                </option>
                <option value="xlarge">
                  {tr(lang, {
                    id: 'Ekstra Besar (20px)',
                    en: 'Extra Large (20px)',
                    ja: '特大 (20px)',
                    zh: '特大 (20px)',
                    ko: '아주 크게 (20px)',
                    fr: 'Très grand (20px)',
                  })}
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pref-contrast"
                style={{ display: 'block', fontWeight: 700, marginBottom: '0.35rem' }}
              >
                {t(lang, 'setContrastLabel')}
              </label>
              <select
                id="pref-contrast"
                className="select"
                value={prefs.contrast}
                onChange={(e) =>
                  applyChange({ contrast: e.target.value as ContrastSetting })
                }
              >
                <option value="standard">
                  {tr(lang, {
                    id: 'Standar (Palet NUSANIMATOUR)',
                    en: 'Standard (NUSANIMATOUR Palette)',
                    ja: '標準（NUSANIMATOUR パレット）',
                    zh: '标准（NUSANIMATOUR 默认配色）',
                    ko: '표준 (NUSANIMATOUR 기본)',
                    fr: 'Standard (Palette NUSANIMATOUR)',
                  })}
                </option>
                <option value="high">
                  {tr(lang, {
                    id: 'Kontras Tinggi (High Contrast)',
                    en: 'High Contrast Mode',
                    ja: 'ハイコントラスト表示',
                    zh: '高对比度模式',
                    ko: '고대비 모드',
                    fr: 'Contraste élevé',
                  })}
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pref-motion"
                style={{ display: 'block', fontWeight: 700, marginBottom: '0.35rem' }}
              >
                {t(lang, 'setMotionLabel')}
              </label>
              <select
                id="pref-motion"
                className="select"
                value={prefs.reducedMotion}
                onChange={(e) =>
                  applyChange({
                    reducedMotion: e.target.value as ReducedMotionSetting,
                  })
                }
              >
                <option value="system">
                  {tr(lang, {
                    id: 'Ikuti Pengaturan Sistem',
                    en: 'Follow System Setting',
                    ja: 'システム設定に従う',
                    zh: '跟随系统设置',
                    ko: '시스템 설정 따르기',
                    fr: 'Suivre le système',
                  })}
                </option>
                <option value="reduce">
                  {tr(lang, {
                    id: 'Aktifkan Pengurangan Gerakan',
                    en: 'Reduce Motion Enabled',
                    ja: '視差効果・モーションを減らす',
                    zh: '开启减弱动态效果',
                    ko: '동작 줄이기 켜짐',
                    fr: 'Réduire les animations',
                  })}
                </option>
                <option value="no-preference">
                  {tr(lang, {
                    id: 'Animasi Standar',
                    en: 'Standard Animations',
                    ja: '標準アニメーション',
                    zh: '标准动画效果',
                    ko: '표준 애니메이션',
                    fr: 'Animations standard',
                  })}
                </option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Media, Language & Fallback Simulation */}
      <div className="grid grid-2">
        <section className="card" aria-labelledby="acc-media-heading">
          <div className="card-body stack-md">
            <h2
              id="acc-media-heading"
              style={{
                margin: 0,
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <Volume2 size={19} aria-hidden="true" />
              {t(lang, 'setMediaHeading')}
            </h2>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={prefs.audioNarration}
                onChange={(e) => applyChange({ audioNarration: e.target.checked })}
              />
              <span>{t(lang, 'setAudioNarrLabel')}</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={prefs.captionsEnabled}
                onChange={(e) => applyChange({ captionsEnabled: e.target.checked })}
              />
              <span>{t(lang, 'setCaptionsLabel')}</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={prefs.simulateOfflineMedia}
                onChange={(e) =>
                  applyChange({ simulateOfflineMedia: e.target.checked })
                }
              />
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <WifiOff size={15} aria-hidden="true" />
                {t(lang, 'setSimOfflineLabel')}
              </span>
            </label>
          </div>
        </section>

        <section className="card" aria-labelledby="acc-lang-heading">
          <div className="card-body stack-md">
            <h2
              id="acc-lang-heading"
              style={{
                margin: 0,
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <Languages size={19} aria-hidden="true" />
              {t(lang, 'setLangHeading')}
            </h2>

            <div>
              <label
                htmlFor="pref-language"
                style={{ display: 'block', fontWeight: 700, marginBottom: '0.35rem' }}
              >
                {t(lang, 'setMainLangLabel')}
              </label>
              <select
                id="pref-language"
                className="select"
                value={prefs.language}
                onChange={(e) => {
                  const nextLang = e.target.value as LanguageCode;
                  applyChange({
                    language: nextLang,
                    subtitleLanguage: nextLang,
                    captionsEnabled: nextLang !== 'id',
                  });
                }}
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.shortCode} • {opt.nativeName} ({opt.englishName})
                  </option>
                ))}
              </select>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={prefs.notificationsEnabled}
                onChange={(e) =>
                  applyChange({ notificationsEnabled: e.target.checked })
                }
              />
              <span>{t(lang, 'setNotifLabel')}</span>
            </label>
          </div>
        </section>
      </div>

      {/* Privacy & Reset */}
      <section className="card" aria-labelledby="privacy-heading">
        <div className="card-body stack-md">
          <h2
            id="privacy-heading"
            style={{
              margin: 0,
              fontSize: '1.15rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <ShieldCheck size={19} aria-hidden="true" />
            {t(lang, 'setPrivacyHeading')}
          </h2>

          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            {t(lang, 'setPrivacyDesc')}
          </p>

          <div className="row-between">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {exploredSlugs.length} {t(lang, 'questDestCell').toLowerCase()} •{' '}
              {state.unlockedBadges.length} badge • {state.savedItems.length}{' '}
              {t(lang, 'profileSavedTitle').toLowerCase()}
            </span>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setConfirmResetOpen(true)}
            >
              <RotateCcw size={15} aria-hidden="true" />
              {t(lang, 'setResetBtn')}
            </button>
          </div>
        </div>
      </section>

      {confirmResetOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="modal-card stack-md">
            <h2 id="reset-dialog-title" style={{ margin: 0 }}>
              {t(lang, 'setResetModalTitle')}
            </h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              {t(lang, 'setResetModalDesc')}
            </p>
            <div className="row-between">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmResetOpen(false)}
              >
                {t(lang, 'setCancelBtn')}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  resetDemoProgress();
                  setConfirmResetOpen(false);
                }}
              >
                {t(lang, 'setConfirmResetBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
