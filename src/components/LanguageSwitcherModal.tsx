import React, { useEffect } from 'react';
import { Check, Languages, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS, t } from '../services/i18n';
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
                {option.nativeName !== option.englishName && (
                  <div className="lang-sub-label">{option.englishName}</div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
