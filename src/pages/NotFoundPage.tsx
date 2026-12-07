import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Globe } from 'lucide-react';

export const NotFoundPage: React.FC = () => (
  <div className="card" style={{ maxWidth: '580px', margin: '2rem auto' }}>
    <div className="card-body stack-md" style={{ textAlign: 'center', padding: '2.25rem' }}>
      <Compass
        size={40}
        style={{ margin: '0 auto', color: 'var(--brand-primary)' }}
        aria-hidden="true"
      />
      <h1 style={{ margin: 0 }}>Halaman Tidak Ditemukan</h1>
      <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
        Tautan yang Anda buka tidak tersedia di prototipe NUSANIMATOUR v2.0.
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
        <Link to="/explore" className="btn btn-primary">
          <Globe size={16} aria-hidden="true" />
          Kembali ke Explore
        </Link>
        <Link to="/" className="btn btn-secondary">
          Kembali ke Home
        </Link>
      </div>
    </div>
  </div>
);
