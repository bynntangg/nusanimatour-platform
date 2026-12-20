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
import {
  DESTINATIONS,
  REGIONS,
  filterDestinations,
} from '../services/dataService';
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
  const { requestScanIntro } = useApp();
  const [regionFilter, setRegionFilter] = useState<RegionId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [qrInput, setQrInput] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);

  const stopCamera = () => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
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
        'Browser ini tidak mendukung akses kamera langsung. Gunakan simulasi pindai QR atau tempel URL QR di bawah.',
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
        'Izin kamera ditolak atau tidak tersedia. Anda dapat menguji pemindaian QR melalui tombol simulasi atau input URL QR.',
      );
    }
  };

  const filteredDestinations = useMemo(
    () => filterDestinations(searchQuery, regionFilter, 'all'),
    [searchQuery, regionFilter],
  );

  return (
    <div className="stack-lg">
      <PageHeroBanner
        variant="qr"
        showArt={false}
        badgeText="QR Code Destinasi"
        title="Sistem QR Code & Pemindai Destinasi"
        description="Pindai kode QR di titik wisata untuk menonton animasi edukasi seputar sejarah, demografi, dan informasi lokasi."
      />

      {/* Mengapa Scan QR di Lokasi (Bukan Scan Objek/Bangunan) */}
      <section className="card" aria-labelledby="qr-concept-revision-heading">
        <div className="card-body stack-sm">
          <div className="row-between">
            <h2 id="qr-concept-revision-heading" style={{ margin: 0, fontSize: '1.08rem' }}>
              Mengapa Scan QR di Lokasi (Bukan Scan Objek/Bangunan)?
            </h2>
            <span className="badge badge-brand">Info Sistem</span>
          </div>
          <div className="grid grid-2">
            <div className="edu-digest-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
                <WifiOff size={16} color="var(--brand-primary)" aria-hidden="true" />
                1. Keterbatasan Sinyal Internet Wisata
              </div>
              <p style={{ margin: '0.3rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Scan objek butuh koneksi stabil untuk sinkronisasi Google Maps, sedangkan lokasi wisata sering minim sinyal.
              </p>
            </div>
            <div className="edu-digest-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
                <Database size={16} color="var(--brand-primary)" aria-hidden="true" />
                2. Kompleksitas Database &amp; Objek Mirip
              </div>
              <p style={{ margin: '0.3rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Pengenalan visual butuh database sangat besar agar tidak keliru membedakan objek serupa seperti antar-candi.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* QR Scanner & URL Simulator */}
      <section className="card" aria-label="Pemindai & Simulator QR Code">
        <div className="card-body stack-md">
          <div className="row-between">
            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
              Pindai QR Code Destinasi
            </h2>
            <span className="badge badge-brand">
              <QrCode size={14} aria-hidden="true" />
              Satu QR = Satu Destinasi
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
                    Buka Kamera Pemindai
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={stopCamera}
                  >
                    Tutup Kamera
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
                  Uji Buka URL atau Slug Hasil Pindai QR
                </label>
                <div className="qr-scan-form-row">
                  <input
                    id="qr-url-input"
                    type="text"
                    className="input"
                    style={{ minWidth: 0, flex: 1 }}
                    placeholder="Contoh: https://nusanimatour.vercel.app/destinasi/raja-ampat"
                    value={qrInput}
                    onChange={(e) => setQrInput(e.target.value)}
                  />
                  <button type="submit" className="btn btn-gold btn-sm">
                    Buka
                  </button>
                </div>
              </form>
            </div>

            <div className="stack-sm">
              <strong style={{ fontSize: '0.92rem' }}>
                Pintasan Simulasi Pindai QR:
              </strong>
              <div className="chip-row">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleOpenScannedSlug('raja-ampat')}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  Pindai QR Raja Ampat
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleOpenScannedSlug('danau-toba')}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  Pindai QR Danau Toba
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleOpenScannedSlug('candi-borobudur')}
                >
                  Pindai QR Candi Borobudur
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleOpenScannedSlug('bromo')}
                >
                  Pindai QR Gunung Bromo
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleOpenScannedSlug('slug-tidak-dikenal')}
                >
                  Uji QR Tidak Dikenal
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog of All 30 Unique QR Codes (FR-15, AT-19) */}
      <section className="stack-md" aria-labelledby="qr-catalog-heading">
        <div className="row-between">
          <h2 id="qr-catalog-heading" style={{ margin: 0, fontSize: '1.3rem' }}>
            Katalog QR Code Unik ({filteredDestinations.length} dari{' '}
            {DESTINATIONS.length} Destinasi)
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
                aria-label="Cari QR Code destinasi"
                className="input"
                style={{ paddingLeft: '2.25rem' }}
                placeholder="Cari nama atau slug destinasi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              aria-label="Filter wilayah QR Code"
              className="select"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value as RegionId | 'all')}
            >
              <option value="all">Semua Wilayah (30 Destinasi)</option>
              {REGIONS.map((r) => (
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
