import React from 'react';
import { AlertTriangle, Compass, Loader2, RefreshCw } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div className="card" role="status">
    <div
      className="card-body"
      style={{ textAlign: 'center', padding: '2.25rem 1.25rem' }}
    >
      <Compass
        size={36}
        style={{ margin: '0 auto 0.65rem', color: 'var(--brand-primary)' }}
        aria-hidden="true"
      />
      <h3 style={{ margin: '0 0 0.35rem' }}>{title}</h3>
      <p style={{ margin: '0 auto 1rem', maxWidth: '46ch', color: 'var(--text-secondary)' }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-secondary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  </div>
);

export const LoadingState: React.FC<{ message?: string }> = ({
  message = 'Memuat data eksplorasi...',
}) => (
  <div className="card" role="status" aria-live="polite">
    <div
      className="card-body"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.75rem',
        padding: '2rem',
      }}
    >
      <Loader2 size={22} aria-hidden="true" />
      <span>{message}</span>
    </div>
  </div>
);

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Terjadi gangguan saat memuat konten',
  description,
  onRetry,
}) => (
  <div className="notice-banner notice-error" role="alert">
    <AlertTriangle size={22} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
    <div style={{ flex: 1 }}>
      <strong>{title}</strong>
      <p style={{ margin: '0.25rem 0 0.75rem' }}>{description}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          <RefreshCw size={15} aria-hidden="true" />
          Coba Lagi
        </button>
      )}
    </div>
  </div>
);
