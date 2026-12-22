import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Download, QrCode, ExternalLink } from 'lucide-react';
import type { Destination } from '../types/models';
import { useApp } from '../context/AppContext';
import {
  generateQrJpgBlob,
  generateQrJpgDataUrl,
  generateQrSvgString,
} from '../utils/qrMatrix';
import { localizeDestination } from '../services/contentI18n';
import { t, tr } from '../services/i18n';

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
  const { state, requestScanIntro } = useApp();
  const lang = state.user.preferences.language;
  const locDest = useMemo(
    () => localizeDestination(destination, lang),
    [destination, lang],
  );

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

  const handleDownloadJpg = async () => {
    const filename = `qr-${destination.slug}.jpg`;
    const blob = await generateQrJpgBlob(destination.qr_url, 4, 24);
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }

    const dataUrl = generateQrJpgDataUrl(destination.qr_url, 4, 24);
    if (dataUrl) {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };

  return (
    <div
      className="card qr-card-item"
      aria-label={`QR Code ${locDest.name}`}
    >
      <div className="card-body stack-sm">
        <div className="row-between" style={{ gap: '0.35rem', flexWrap: 'wrap' }}>
          <span className="badge badge-gold badge-singleline">
            <QrCode size={12} aria-hidden="true" />
            {tr(lang, {
              id: 'QR Unik (ECC M)',
              en: 'Unique QR (ECC M)',
              ja: '専用QR (ECC M)',
              zh: '专属二维码 (ECC M)',
              ko: '고유 QR (ECC M)',
              fr: 'QR Unique (ECC M)',
            })}
          </span>
          <span className="qr-slug-label">/{destination.slug}</span>
        </div>

        <div className="qr-generator-layout">
          <img
            src={svgDataUri}
            alt={`QR ${locDest.name} (${destination.qr_url})`}
            width={compact ? 104 : 124}
            height={compact ? 104 : 124}
            className="qr-code-thumb"
          />

          <div className="stack-sm qr-generator-meta">
            <div>
              <strong className="qr-dest-title">{locDest.name}</strong>
              <div className="qr-dest-province">{locDest.province}</div>
            </div>

            <div className="qr-url-pill">{destination.qr_url}</div>

            <div className="qr-actions-row">
              <Link
                to={`/destinasi/${destination.slug}?source=qr`}
                className="btn btn-primary btn-sm qr-action-btn"
                onClick={() => {
                  onScanTrigger?.();
                  requestScanIntro();
                }}
              >
                <ExternalLink size={13} aria-hidden="true" />
                {t(lang, 'qrSimulateScanBtn')}
              </Link>
              {!compact && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm qr-action-btn"
                  onClick={() => void handleDownloadJpg()}
                >
                  <Download size={13} aria-hidden="true" />
                  {t(lang, 'qrDownloadJpgBtn')}
                </button>
              )}
            </div>
            {!compact && (
              <span className="qr-local-test-hint">
                {tr(lang, {
                  id: 'Tautan uji lokal:',
                  en: 'Local test link:',
                  ja: 'ローカルテストリンク:',
                  zh: '本地测试链接:',
                  ko: '로컬 테스트 링크:',
                  fr: 'Lien test local :',
                })}{' '}
                {originUrl}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const QRCodeGenerator = React.memo(QRCodeGeneratorComponent);
