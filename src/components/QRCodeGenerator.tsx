import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Download, QrCode, ExternalLink } from 'lucide-react';
import type { Destination } from '../types/models';
import { generateQrSvgString } from '../utils/qrMatrix';

interface QRCodeGeneratorProps {
  destination: Destination;
  compact?: boolean;
}

const QRCodeGeneratorComponent: React.FC<QRCodeGeneratorProps> = ({
  destination,
  compact = false,
}) => {
  const originUrl =
    typeof window !== 'undefined' && window.location.origin
      ? `${window.location.origin}/destinasi/${destination.slug}?source=qr`
      : destination.qr_url;

  const svgString = useMemo(
    () => generateQrSvgString(destination.qr_url, 4),
    [destination.qr_url],
  );

  const svgDataUri = useMemo(
    () => `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`,
    [svgString],
  );

  const handleDownloadSvg = () => {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-${destination.slug}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="card"
      style={{ borderColor: 'var(--brand-gold)' }}
      aria-label={`QR Code untuk ${destination.name}`}
    >
      <div className="card-body stack-sm">
        <div className="row-between">
          <span className="badge badge-gold">
            <QrCode size={13} aria-hidden="true" />
            QR Code Unik (ECC M)
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            /{destination.slug}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '1rem',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <img
            src={svgDataUri}
            alt={`QR Code menuju halaman destinasi ${destination.name} (${destination.qr_url})`}
            width={compact ? 104 : 136}
            height={compact ? 104 : 136}
            style={{
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              background: '#ffffff',
              flexShrink: 0,
            }}
          />

          <div className="stack-sm" style={{ flex: 1, minWidth: '180px' }}>
            <div>
              <strong style={{ fontSize: '1rem' }}>{destination.name}</strong>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {destination.province}
              </div>
            </div>

            <div
              style={{
                fontSize: '0.78rem',
                fontFamily: 'monospace',
                background: 'var(--bg-subtle)',
                padding: '0.35rem 0.55rem',
                borderRadius: '6px',
                wordBreak: 'break-all',
              }}
            >
              {destination.qr_url}
            </div>

            <div className="chip-row">
              <Link
                to={`/destinasi/${destination.slug}?source=qr`}
                className="btn btn-primary btn-sm"
              >
                <ExternalLink size={14} aria-hidden="true" />
                Simulasi Pindai QR
              </Link>
              {!compact && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleDownloadSvg}
                >
                  <Download size={14} aria-hidden="true" />
                  Unduh SVG
                </button>
              )}
            </div>
            {!compact && (
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Tautan uji lokal: {originUrl}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const QRCodeGenerator = React.memo(QRCodeGeneratorComponent);
