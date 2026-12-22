import React, { useEffect } from 'react';
import { Check, Languages, Subtitles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS, t, tr } from '../services/i18n';
import type { LanguageCode } from '../types/models';

interface LanguageSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LanguageSwitcherModal: React.FC<LanguageSwitcherModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { state, updatePreferences } = useApp();
  const lang = state.user.preferences.language;
  const subLang = state.user.preferences.subtitleLanguage ?? lang;
  const captionsOn = state.user.preferences.captionsEnabled;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectLanguage = (nextLang: LanguageCode) => {
    updatePreferences({
      language: nextLang,
      subtitleLanguage: nextLang,
      captionsEnabled: nextLang !== 'id',
    });
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lang-switcher-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-card modal-card-lang stack-md">
        <div
          className="row-between"
          style={{ alignItems: 'flex-start', flexWrap: 'nowrap', gap: '0.75rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0, flex: 1 }}>
            <span className="lang-modal-icon-badge" aria-hidden="true">
              <Languages size={18} strokeWidth={2.5} />
            </span>
            <div style={{ minWidth: 0 }}>
              <h2
                id="lang-switcher-modal-title"
                className="modal-title"
                style={{ fontSize: '1.12rem', margin: 0 }}
              >
                {t(lang, 'langModalTitle')}
              </h2>
              <p className="muted-copy" style={{ fontSize: '0.82rem', margin: '0.15rem 0 0' }}>
                {t(lang, 'langModalDesc')}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            style={{ flexShrink: 0 }}
            aria-label={t(lang, 'langCloseBtn')}
            onClick={onClose}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div
          className="lang-switcher-grid"
          role="radiogroup"
          aria-label={t(lang, 'langModalTitle')}
        >
          {LANGUAGE_OPTIONS.map((option) => {
            const isSelected = lang === option.code;
            return (
              <button
                key={option.code}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`lang-option-card ${isSelected ? 'active' : ''}`}
                onClick={() => handleSelectLanguage(option.code)}
              >
                <div className="lang-option-top">
                  <span className="lang-iso-badge">{option.shortCode}</span>
                  {isSelected && (
                    <span className="lang-selected-pill">
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                      {t(lang, 'langCurrentActive')}
                    </span>
                  )}
                </div>

                <div className="lang-native-name">{option.nativeName}</div>
                <div className="lang-sub-label">
                  {option.englishName} • {option.subtitleBadge}
                </div>
              </button>
            );
          })}
        </div>

        <div className="lang-subtitle-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <Subtitles size={18} aria-hidden="true" />
            <div>
              <strong>
                {tr(lang, {
                  id: 'Status Subtitle (CC) Video',
                  en: 'Video Subtitle (CC) Status',
                  ja: '動画字幕 (CC) ステータス',
                  zh: '视频字幕 (CC) 状态',
                  ko: '동영상 자막 (CC) 상태',
                  fr: 'Statut des Sous-titres (CC)',
                })}
              </strong>
              <div style={{ fontSize: '0.8rem', opacity: 0.92 }}>
                {captionsOn
                  ? `${tr(lang, {
                      id: 'Aktif:',
                      en: 'Enabled:',
                      ja: '有効:',
                      zh: '已启用:',
                      ko: '켜짐:',
                      fr: 'Activé :',
                    })} ${
                      LANGUAGE_OPTIONS.find((item) => item.code === subLang)?.nativeName ?? 'English'
                    }`
                  : t(lang, 'langModalAutoSubNote')}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              updatePreferences({
                captionsEnabled: !captionsOn,
              })
            }
          >
            {captionsOn
              ? tr(lang, {
                  id: 'CC: Aktif',
                  en: 'CC: ON',
                  ja: 'CC: オン',
                  zh: '字幕: 开',
                  ko: 'CC: 켜짐',
                  fr: 'CC : ON',
                })
              : tr(lang, {
                  id: 'CC: Nonaktif',
                  en: 'CC: OFF',
                  ja: 'CC: オフ',
                  zh: '字幕: 关',
                  ko: 'CC: 꺼짐',
                  fr: 'CC : OFF',
                })}
          </button>
        </div>
      </div>
    </div>
  );
};
