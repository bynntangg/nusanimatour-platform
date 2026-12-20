import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  MapPin,
  QrCode,
  ScanLine,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { RegionId } from '../types/models';
import { useApp } from '../context/AppContext';
import { DESTINATIONS, REGIONS, getDestinationBySlug } from '../services/dataService';
import { REGION_COASTS, buildOrganicIslandPath } from '../utils/indonesiaGeo';
import { generateQrSvgString } from '../utils/qrMatrix';
import { NusaFullBodyFigure, type MascotPose } from './NusaMascot';
import {
  EXPLORER_CHARACTERS,
  ExplorerCharacterArtwork,
  resolveExplorerCharacter,
} from './ExplorerCharacter';

interface OnboardingFlowProps {
  onFinish: () => void;
}

interface SpotlightPreset {
  regionId: RegionId;
  shortLabel: string;
  destSlug: string;
  pose: MascotPose;
  greeting: string;
}

const SPOTLIGHTS: SpotlightPreset[] = [
  {
    regionId: 'sumatera',
    shortLabel: 'Sumatera',
    destSlug: 'danau-toba',
    pose: 'welcome',
    greeting: 'Kaldera vulkanik terbesar dunia di Sumatera Utara!',
  },
  {
    regionId: 'jawa',
    shortLabel: 'Jawa',
    destSlug: 'candi-borobudur',
    pose: 'reading',
    greeting: 'Telusuri kisah relief agung Candi Borobudur!',
  },
  {
    regionId: 'kalimantan',
    shortLabel: 'Kalimantan',
    destSlug: 'kepulauan-derawan',
    pose: 'camera',
    greeting: 'Jelajahi terumbu karang & penyu Kepulauan Derawan!',
  },
  {
    regionId: 'sulawesi',
    shortLabel: 'Sulawesi',
    destSlug: 'tana-toraja',
    pose: 'pointing',
    greeting: 'Lihat Tongkonan ikonik & kearifan adat Tana Toraja!',
  },
  {
    regionId: 'bali-nusa-tenggara',
    shortLabel: 'Bali & Nusra',
    destSlug: 'taman-nasional-komodo',
    pose: 'magnifying',
    greeting: 'Temui habitat purba Komodo di Nusa Tenggara Timur!',
  },
  {
    regionId: 'maluku-papua',
    shortLabel: 'Maluku & Papua',
    destSlug: 'raja-ampat',
    pose: 'celebrate',
    greeting: 'Gugus karst zamrud Raja Ampat di Papua Barat Daya!',
  },
];

const SLIDE_META = [
  {
    id: 'map',
    badge: 'Langkah 1 • Peta 3D & 6 Pulau',
    title: 'Jelajahi 30 Destinasi di Peta Interaktif',
    pose: 'pointing' as MascotPose,
    speech: 'Coba ketuk salah satu pulau di bawah untuk mengintip pesona daerahnya!',
  },
  {
    id: 'qr',
    badge: 'Langkah 2 • Animasi Edukasi via QR',
    title: 'Pindai QR di Lokasi Wisata',
    pose: 'camera' as MascotPose,
    speech: 'Tanpa instal aplikasi! Tekan tombol uji di bawah untuk mencoba simulasi pindai QR.',
  },
  {
    id: 'quest',
    badge: 'Langkah 3 • Karakter & Misi Kuis',
    title: 'Pilih Karakter & Mulai Petualangan',
    pose: 'celebrate' as MascotPose,
    speech: 'Pilih avatar penjelajahmu sekarang — kuis 10 soal & 7 medali menantimu!',
  },
];

const MAP_W = 540;
const MAP_H = 175;

function projectIndonesia(lat: number, lon: number): [number, number] {
  const minLon = 94.5;
  const maxLon = 141.5;
  const maxLat = 6.4;
  const minLat = -11.4;
  const padX = 18;
  const padY = 14;
  const x = padX + ((lon - minLon) / (maxLon - minLon)) * (MAP_W - padX * 2);
  const y = padY + ((maxLat - lat) / (maxLat - minLat)) * (MAP_H - padY * 2);
  return [x, y];
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onFinish }) => {
  const { state, updateProfile } = useApp();
  const [step, setStep] = useState(0);
  const [selectedIslandIdx, setSelectedIslandIdx] = useState(5);
  const [qrScanned, setQrScanned] = useState(false);
  const [qrScanning, setQrScanning] = useState(false);
  const [closing, setClosing] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const activeChar = useMemo(
    () => resolveExplorerCharacter(state.user.avatar),
    [state.user.avatar],
  );

  const regionPaths = useMemo(
    () =>
      REGIONS.map((region) => {
        const cfg = REGION_COASTS[region.id];
        const paths = cfg.polys.map((poly) =>
          buildOrganicIslandPath(poly.map(([lat, lon]) => projectIndonesia(lat, lon))),
        );
        return { region, paths };
      }),
    [],
  );

  const sampleQrUri = useMemo(() => {
    const svg = generateQrSvgString('https://nusanimatour.vercel.app/destinasi/raja-ampat', 3);
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }, []);

  const activeSpotlight = SPOTLIGHTS[selectedIslandIdx] ?? SPOTLIGHTS[0];
  const activeDest = useMemo(
    () => getDestinationBySlug(activeSpotlight.destSlug) ?? DESTINATIONS[0],
    [activeSpotlight.destSlug],
  );
  const activeRegion = useMemo(
    () => REGIONS.find((r) => r.id === activeSpotlight.regionId) ?? REGIONS[0],
    [activeSpotlight.regionId],
  );
  const [pinX, pinY] = useMemo(
    () => projectIndonesia(activeDest.latitude, activeDest.longitude),
    [activeDest.latitude, activeDest.longitude],
  );

  const handleClose = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      onFinish();
    }, 260);
  };

  const handleSimulatedQrScan = () => {
    if (qrScanning) return;
    setQrScanned(false);
    setQrScanning(true);
    window.setTimeout(() => {
      setQrScanning(false);
      setQrScanned(true);
    }, 520);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowRight' && step < SLIDE_META.length - 1) {
        setStep((s) => s + 1);
      } else if (e.key === 'ArrowLeft' && step > 0) {
        setStep((s) => s - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const currentMeta = SLIDE_META[step];

  return (
    <div
      className={`onboarding-overlay ${closing ? 'is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Onboarding Pengenalan NUSANIMATOUR"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        touchStartX.current = null;
        if (delta < -50 && step < SLIDE_META.length - 1) {
          setStep((s) => s + 1);
        } else if (delta > 50 && step > 0) {
          setStep((s) => s - 1);
        }
      }}
    >
      <div className="splash-bg-rings" aria-hidden="true" />

      <div className="onboarding-shell">
        <header className="splash-header">
          <div className="splash-brand-pill">
            <img
              src="/logo.png"
              alt=""
              width={28}
              height={28}
              style={{ borderRadius: '999px', objectFit: 'cover', flexShrink: 0 }}
              aria-hidden="true"
            />
            <div>
              <div className="splash-brand-name">NUSANIMATOUR</div>
              <div className="splash-brand-tagline">
                Pengenalan • {step + 1} / {SLIDE_META.length}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-hero-glass btn-sm splash-skip-btn"
            onClick={handleClose}
          >
            Lewati
            <X size={14} aria-hidden="true" />
          </button>
        </header>

        <main className="onboarding-card">
          {/* Mascot & Dynamic Greeting Header */}
          <div className="splash-stage-top">
            <div className="splash-mascot-col">
              <div className="splash-mascot-glow">
                <NusaFullBodyFigure pose={currentMeta.pose} className="splash-mascot-svg" />
              </div>
            </div>

            <div className="splash-headline-col">
              <span
                className="badge badge-gold badge-singleline"
                style={{ alignSelf: 'flex-start', fontSize: '0.66rem', padding: '0.16rem 0.52rem' }}
              >
                <Sparkles size={11} aria-hidden="true" />
                {currentMeta.badge}
              </span>
              <h1 className="splash-title">{currentMeta.title}</h1>
              <p className="splash-speech-bubble" aria-live="polite">
                “{step === 0 ? activeSpotlight.greeting : currentMeta.speech}”
              </p>
            </div>
          </div>

          {/* Interactive Slide Stage */}
          {step === 0 && (
            <div className="splash-map-wrap">
              <div className="splash-map-label">
                <span>Sentuh pulau pratinjau</span>
                <span className="badge badge-brand badge-singleline">{activeRegion.name}</span>
              </div>

              <svg
                viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                className="splash-map-svg"
                role="img"
                aria-label={`Peta Nusantara menyoroti ${activeDest.name}`}
              >
                <defs>
                  <radialGradient id="onbMapBg" cx="50%" cy="50%" r="70%">
                    <stop offset="0%" stopColor="#2c2c2c" />
                    <stop offset="100%" stopColor="#161616" />
                  </radialGradient>
                </defs>
                <rect width={MAP_W} height={MAP_H} rx="12" fill="url(#onbMapBg)" />
                {regionPaths.map(({ region, paths }, rIdx) => {
                  const isSelected = region.id === activeSpotlight.regionId;
                  return (
                    <g
                      key={region.id}
                      className={`splash-island-group ${isSelected ? 'active' : ''}`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Pilih pulau ${region.name}`}
                      onClick={() => setSelectedIslandIdx(rIdx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedIslandIdx(rIdx);
                        }
                      }}
                    >
                      {paths.map((d, pIdx) => (
                        <path
                          key={`onb-${region.id}-${pIdx}`}
                          d={d}
                          fill={isSelected ? '#FFC928' : '#3d4542'}
                          stroke={isSelected ? '#FFF4C2' : '#5e6662'}
                          strokeWidth={isSelected ? '1.8' : '0.9'}
                          strokeLinejoin="round"
                        />
                      ))}
                    </g>
                  );
                })}
                <g transform={`translate(${pinX}, ${pinY})`} style={{ pointerEvents: 'none' }}>
                  <circle r="13" fill="rgba(255, 201, 40, 0.35)" className="splash-pin-pulse" />
                  <circle r="5.5" fill="#FFFFFF" stroke="#202020" strokeWidth="2.2" />
                </g>
              </svg>

              <div className="splash-region-chips" role="tablist" aria-label="Pilih wilayah pratinjau">
                {SPOTLIGHTS.map((item, idx) => (
                  <button
                    key={item.regionId}
                    type="button"
                    role="tab"
                    aria-selected={idx === selectedIslandIdx}
                    className={`splash-chip ${idx === selectedIslandIdx ? 'active' : ''}`}
                    onClick={() => setSelectedIslandIdx(idx)}
                  >
                    {item.shortLabel}
                  </button>
                ))}
              </div>

              <div className="onb-spotlight-mini">
                <MapPin size={14} color="#FFC928" aria-hidden="true" />
                <span>
                  <strong>{activeDest.name}</strong> • {activeDest.province}
                </span>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="onb-qr-stage">
              <div className="onb-qr-scanner-box">
                <div className={`onb-qr-frame ${qrScanning ? 'is-scanning' : ''} ${qrScanned ? 'is-done' : ''}`}>
                  <img
                    src={sampleQrUri}
                    alt="Contoh QR Code Destinasi Raja Ampat"
                    width={96}
                    height={96}
                    className="onb-qr-img"
                  />
                  {qrScanning && <div className="onb-laser-line" aria-hidden="true" />}
                </div>

                <div className="onb-qr-demo-info">
                  {qrScanned ? (
                    <div className="stack-sm" style={{ gap: '0.32rem' }}>
                      <span className="badge badge-success badge-singleline" style={{ alignSelf: 'flex-start' }}>
                        <CheckCircle2 size={12} aria-hidden="true" />
                        QR Terpindai • Raja Ampat
                      </span>
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#FFFFFF' }}>
                        Animasi Edukasi Destinasi terbuka!
                      </div>
                      <div className="onb-qr-pills">
                        <span>1. Sejarah</span>
                        <span>2. Demografi</span>
                        <span>3. Info Lokasi</span>
                      </div>
                    </div>
                  ) : (
                    <div className="stack-sm" style={{ gap: '0.32rem' }}>
                      <span className="badge badge-gold badge-singleline" style={{ alignSelf: 'flex-start' }}>
                        <QrCode size={12} aria-hidden="true" />
                        Demo Pemindai QR Lokasi
                      </span>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: 'rgba(255,255,255,0.82)', lineHeight: 1.38 }}>
                        Pindai QR di titik wisata untuk memutar kisah sejarah, demografi &amp; navigasi tanpa sinyal berat.
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    className="btn btn-gold btn-sm hero-compact-btn"
                    onClick={handleSimulatedQrScan}
                    style={{ alignSelf: 'flex-start', marginTop: '0.2rem' }}
                  >
                    <ScanLine size={14} aria-hidden="true" />
                    {qrScanning ? 'Memindai...' : qrScanned ? 'Pindai Lagi' : 'Uji Pindai QR'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="onb-char-stage">
              <div className="onb-char-header">
                <span>Pilih Avatar Penjelajahmu</span>
                <span className="badge badge-gold badge-singleline">
                  Aktif: {activeChar.name}
                </span>
              </div>

              <div className="onb-char-grid" role="group" aria-label="Pilih karakter awal">
                {EXPLORER_CHARACTERS.map((char) => {
                  const selected = activeChar.id === char.id;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      className={`onb-char-tile ${selected ? 'selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => updateProfile(state.user.name, char.id)}
                    >
                      <ExplorerCharacterArtwork
                        characterId={char.id}
                        className="onb-char-svg"
                      />
                      <span className="onb-char-name">{char.name.split(' ')[0]}</span>
                      {selected && <span className="onb-char-check">Dipilih</span>}
                    </button>
                  );
                })}
              </div>

              <div className="onb-quest-highlights">
                <span>
                  <Trophy size={13} aria-hidden="true" /> Kuis 10 Soal (+60 XP)
                </span>
                <span>
                  <Sparkles size={13} aria-hidden="true" /> 7 Medali Digital
                </span>
                <span>
                  <Compass size={13} aria-hidden="true" /> Paspor 6 Pulau
                </span>
              </div>
            </div>
          )}

          {/* Step Dots */}
          <div className="onb-dots-row" role="tablist" aria-label="Langkah onboarding">
            {SLIDE_META.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === step}
                aria-label={`Langkah ${idx + 1}: ${slide.title}`}
                className={`onb-dot ${idx === step ? 'active' : idx < step ? 'passed' : ''}`}
                onClick={() => setStep(idx)}
              />
            ))}
          </div>
        </main>

        <footer className="onb-actions-footer">
          {step > 0 && (
            <button
              type="button"
              className="btn btn-hero-glass onb-prev-btn"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Kembali
            </button>
          )}

          {step < SLIDE_META.length - 1 ? (
            <button
              type="button"
              className="btn btn-primary splash-enter-btn"
              onClick={() => setStep((s) => s + 1)}
            >
              <span>Lanjut</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary splash-enter-btn"
              onClick={handleClose}
            >
              <span>Mulai Menjelajah</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          )}
        </footer>
      </div>
    </div>
  );
};
