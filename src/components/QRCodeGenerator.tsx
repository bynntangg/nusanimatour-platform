import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Download, QrCode, ExternalLink } from 'lucide-react';
import type { Destination } from '../types/models';
import { useApp } from '../context/AppContext';
import { generateQrSvgString } from '../utils/qrMatrix';

interface QRCodeGeneratorProps {
  destination: Destination;
  compact?: boolean;
  onScanTrigger?: () => void;
}

const QRCodeGeneratorComponent: React.FC<QRCodeGeneratorProps> = ({
  destination,
  compact = false,
  onScanTrigger,
}) => {
  const { requestScanIntro } = useApp();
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
        <div className="row-between" style={{ gap: '0.35rem' }}>
          <span className="badge badge-gold badge-singleline">
            <QrCode size={12} aria-hidden="true" />
            QR Unik (ECC M)
          </span>
          <span className="qr-slug-label">
            /{destination.slug}
          </span>
        </div>

        <div className="qr-generator-layout">
          <img
            src={svgDataUri}
            alt={`QR Code menuju halaman destinasi ${destination.name} (${destination.qr_url})`}
            width={compact ? 104 : 132}
            height={compact ? 104 : 132}
            className="qr-code-thumb"
          />

          <div className="stack-sm qr-generator-meta">
            <div>
              <strong className="qr-dest-title">{destination.name}</strong>
              <div className="qr-dest-province">
                {destination.province}
              </div>
            </div>

            <div className="qr-url-pill">
              {destination.qr_url}
            </div>

            <div className="chip-row qr-actions-row">
              <Link
                to={`/destinasi/${destination.slug}?source=qr`}
                className="btn btn-primary btn-sm hero-compact-btn"
                onClick={() => {
                  onScanTrigger?.();
                  requestScanIntro();
                }}
              >
                <ExternalLink size={13} aria-hidden="true" />
                Simulasi Pindai QR
              </Link>
              {!compact && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm hero-compact-btn"
                  onClick={handleDownloadSvg}
                >
                  <Download size={13} aria-hidden="true" />
                  Unduh SVG
                </button>
              )}
            </div>
            {!compact && (
              <span className="qr-local-test-hint">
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
