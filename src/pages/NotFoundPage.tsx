import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Globe } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../services/i18n';

export const NotFoundPage: React.FC = () => {
  const { state } = useApp();
  const lang = state.user.preferences.language;

  return (
    <div className="card" style={{ maxWidth: '580px', margin: '2rem auto' }}>
      <div className="card-body stack-md" style={{ textAlign: 'center', padding: '2.25rem' }}>
        <Compass
          size={40}
          style={{ margin: '0 auto', color: 'var(--brand-primary)' }}
          aria-hidden="true"
        />
        <h1 style={{ margin: 0 }}>{t(lang, 'notFoundTitle')}</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          {t(lang, 'notFoundDesc')}
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Link to="/explore" className="btn btn-primary">
            <Globe size={16} aria-hidden="true" />
            {t(lang, 'detailBackExplore')}
          </Link>
          <Link to="/" className="btn btn-secondary">
            {t(lang, 'notFoundHome')}
          </Link>
        </div>
      </div>
    </div>
  );
};
