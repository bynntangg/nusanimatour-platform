import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  Database,
  QrCode,
  Search,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import type { RegionId } from '../types/models';
import { useApp } from '../context/AppContext';
import { DESTINATIONS, REGIONS } from '../services/dataService';
import { localizeDestination, localizeRegion } from '../services/contentI18n';
import { t, tr } from '../services/i18n';
import { QRCodeGenerator } from '../components/QRCodeGenerator';
import { PageHeroBanner } from '../components/PageVisuals';

function extractSlugFromQrInput(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';
  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const url = new URL(trimmed);
      const parts = url.pathname.split('/').filter(Boolean);
      const destIdx = parts.indexOf('destinasi');
      if (destIdx >= 0 && parts[destIdx + 1]) {
        return parts[destIdx + 1];
      }
      return parts[parts.length - 1] ?? '';
    }
  } catch {
    // Fallback to raw slug extraction
  }
  const clean = trimmed.replace(/^\/+|\/+$/g, '');
  const segs = clean.split('/');
  return segs[segs.length - 1] ?? '';
}

export const QrHubPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, requestScanIntro } = useApp();
  const lang = state.user.preferences.language;
  const [regionFilter, setRegionFilter] = useState<RegionId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [qrInput, setQrInput] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);

  const localizedRegions = useMemo(
    () => REGIONS.map((r) => localizeRegion(r, lang)),
    [lang],
  );

  const stopCamera = () => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => () => stopCamera(), []);

  const handleOpenScannedSlug = (raw: string) => {
    const slug = extractSlugFromQrInput(raw);
    if (!slug) return;
    stopCamera();
    requestScanIntro();
    navigate(`/destinasi/${encodeURIComponent(slug)}?source=qr`);
  };

  const handleRequestCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        tr(lang, {
          id: 'Browser ini tidak mendukung akses kamera langsung. Gunakan simulasi pindai QR atau tempel URL QR di bawah.',
          en: 'This browser does not support direct camera access. Use the QR scan simulator or paste a QR URL below.',
          ja: 'このブラウザはカメラ直接アクセスに対応していません。下のQRシミュレーターやURL入力をご利用ください。',
          zh: '当前浏览器不支持直接调用摄像头，请使用下方扫码模拟或输入二维码链接。',
          ko: '이 브라우저는 직접 카메라 접근을 지원하지 않습니다. 아래 QR 시뮬레이터 또는 URL 입력을 이용하세요.',
          fr: 'Ce navigateur ne prend pas en charge l’accès caméra direct. Utilisez le simulateur ou collez l’URL QR ci-dessous.',
        }),
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
        const DetectorCtor = (window as unknown as {
          BarcodeDetector?: new (opts?: { formats?: string[] }) => {
            detect: (src: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
          };
        }).BarcodeDetector;
        if (DetectorCtor && videoRef.current) {
          const detector = new DetectorCtor({ formats: ['qr_code'] });
          scanTimerRef.current = window.setInterval(() => {
            const vid = videoRef.current;
            if (!vid || vid.readyState < 2) return;
            detector
              .detect(vid)
              .then((codes) => {
                const raw = codes?.[0]?.rawValue;
                if (raw) {
                  handleOpenScannedSlug(raw);
                }
              })
              .catch(() => {});
          }, 400);
        }
      }, 60);
    } catch {
      setCameraError(
        tr(lang, {
          id: 'Izin kamera ditolak atau tidak tersedia. Anda dapat menguji pemindaian QR melalui tombol simulasi atau input URL QR.',
          en: 'Camera permission denied or unavailable. Test scanning via the simulator buttons or QR URL input below.',
          ja: 'カメラ権限が拒否されたか利用できません。下のシミュレーターまたはQR URL入力でお試しください。',
          zh: '未授予相机权限或设备不可用。您可以通过下方模拟按钮或输入框体验扫码功能。',
          ko: '카메라 권한이 거부되었거나 사용할 수 없습니다. 아래 시뮬레이션 버튼이나 QR URL 입력으로 체험해 보세요.',
          fr: 'Accès caméra refusé ou indisponible. Utilisez les boutons de simulation ou le champ URL ci-dessous.',
        }),
      );
    }
  };

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DESTINATIONS.filter((d) => {
      if (regionFilter !== 'all' && d.regionId !== regionFilter) return false;
      if (!q) return true;
      const loc = localizeDestination(d, lang);
      return [d.name, d.slug, d.province, loc.name, loc.province, loc.region]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [searchQuery, regionFilter, lang]);

  return (
    <div className="stack-lg">
      <PageHeroBanner
        variant="qr"
        showArt={false}
        badgeText={t(lang, 'qrHeroBadge')}
        title={t(lang, 'qrHeroTitle')}
        description={t(lang, 'qrHeroDesc')}
      />

      {/* Why Location QR */}
      <section className="card" aria-labelledby="qr-concept-revision-heading">
        <div className="card-body stack-sm">
          <div className="row-between">
            <h2 id="qr-concept-revision-heading" style={{ margin: 0, fontSize: '1.08rem' }}>
              {t(lang, 'qrWhyTitle')}
            </h2>
            <span className="badge badge-brand">{t(lang, 'qrWhyTag')}</span>
          </div>
          <div className="grid grid-2">
            <div className="edu-digest-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
                <WifiOff size={16} color="var(--brand-primary)" aria-hidden="true" />
                {t(lang, 'qrWhy1Title')}
              </div>
              <p style={{ margin: '0.3rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {t(lang, 'qrWhy1Desc')}
              </p>
            </div>
            <div className="edu-digest-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
                <Database size={16} color="var(--brand-primary)" aria-hidden="true" />
                {t(lang, 'qrWhy2Title')}
              </div>
              <p style={{ margin: '0.3rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {t(lang, 'qrWhy2Desc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* QR Scanner & URL Simulator */}
      <section className="card" aria-label={t(lang, 'qrScannerTitle')}>
        <div className="card-body stack-md">
          <div className="row-between">
            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{t(lang, 'qrScannerTitle')}</h2>
            <span className="badge badge-brand">
              <QrCode size={14} aria-hidden="true" />
              {t(lang, 'qrOneDestTag')}
            </span>
          </div>

          <div className="grid grid-2" style={{ alignItems: 'start' }}>
            <div className="stack-sm">
              <div className="chip-row">
                {!cameraActive ? (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={handleRequestCamera}
                  >
                    <Camera size={16} aria-hidden="true" />
                    {t(lang, 'qrOpenCamBtn')}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={stopCamera}
                  >
                    {t(lang, 'qrCloseCamBtn')}
                  </button>
                )}
              </div>

              {cameraError && (
                <div className="notice-banner notice-error" role="alert">
                  <AlertTriangle size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
                  <span>{cameraError}</span>
                </div>
              )}

              {cameraActive && (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{
                    width: '100%',
                    maxHeight: '220px',
                    borderRadius: 'var(--radius-sm)',
                    background: '#000',
                  }}
                />
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleOpenScannedSlug(qrInput);
                }}
                className="stack-sm"
              >
                <label htmlFor="qr-url-input" style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                  {t(lang, 'qrUrlInputLabel')}
                </label>
                <div className="qr-scan-form-row">
                  <input
                    id="qr-url-input"
                    type="text"
                    className="input"
                    style={{ minWidth: 0, flex: 1 }}
                    placeholder="https://nusanimatour.vercel.app/destinasi/raja-ampat"
                    value={qrInput}
                    onChange={(e) => setQrInput(e.target.value)}
                  />
                  <button type="submit" className="btn btn-gold btn-sm">
                    {t(lang, 'qrOpenSlugBtn')}
                  </button>
                </div>
              </form>
            </div>

            <div className="stack-sm">
              <strong style={{ fontSize: '0.92rem' }}>{t(lang, 'qrSimShortcuts')}</strong>
              <div className="chip-row">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleOpenScannedSlug('raja-ampat')}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  {t(lang, 'qrSimulateScanBtn')} •{' '}
                  {localizeDestination(DESTINATIONS.find((d) => d.slug === 'raja-ampat') ?? DESTINATIONS[0], lang).name}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleOpenScannedSlug('danau-toba')}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  {t(lang, 'qrSimulateScanBtn')} •{' '}
                  {localizeDestination(DESTINATIONS.find((d) => d.slug === 'danau-toba') ?? DESTINATIONS[0], lang).name}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleOpenScannedSlug('candi-borobudur')}
                >
                  {t(lang, 'qrSimulateScanBtn')} •{' '}
                  {localizeDestination(DESTINATIONS.find((d) => d.slug === 'candi-borobudur') ?? DESTINATIONS[0], lang).name}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleOpenScannedSlug('bromo')}
                >
                  {t(lang, 'qrSimulateScanBtn')} •{' '}
                  {localizeDestination(DESTINATIONS.find((d) => d.slug === 'bromo') ?? DESTINATIONS[0], lang).name}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleOpenScannedSlug('slug-tidak-dikenal')}
                >
                  {tr(lang, {
                    id: 'Uji QR Tidak Dikenal',
                    en: 'Test Unknown QR Slug',
                    ja: '不明なQRをテスト',
                    zh: '测试未知二维码',
                    ko: '알 수 없는 QR 테스트',
                    fr: 'Tester QR Inconnu',
                  })}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog of All 30 Unique QR Codes */}
      <section className="stack-md" aria-labelledby="qr-catalog-heading">
        <div className="row-between">
          <h2 id="qr-catalog-heading" style={{ margin: 0, fontSize: '1.3rem' }}>
            {t(lang, 'qrCatalogTitle', {
              shown: filteredDestinations.length,
              total: DESTINATIONS.length,
            })}
          </h2>
        </div>

        <div className="card">
          <div className="card-body grid grid-2">
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                type="search"
                aria-label={t(lang, 'exploreSearchPlaceholder')}
                className="input"
                style={{ paddingLeft: '2.25rem' }}
                placeholder={t(lang, 'exploreSearchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              aria-label={t(lang, 'destChooseRegion')}
              className="select"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value as RegionId | 'all')}
            >
              <option value="all">
                {t(lang, 'exploreAllCount', { n: DESTINATIONS.length })}
              </option>
              {localizedRegions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid qr-catalog-grid">
          {filteredDestinations.map((dest) => (
            <QRCodeGenerator key={dest.slug} destination={dest} />
          ))}
        </div>
      </section>
    </div>
  );
};
