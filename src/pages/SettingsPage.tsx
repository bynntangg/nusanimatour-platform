import React, { useState } from 'react';
import {
  Accessibility,
  CheckCircle2,
  Languages,
  RotateCcw,
  ShieldCheck,
  Volume2,
  WifiOff,
} from 'lucide-react';
import type {
  ContrastSetting,
  LanguageCode,
  ReducedMotionSetting,
  TextSizeSetting,
} from '../types/models';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const { state, exploredSlugs, updatePreferences, resetDemoProgress } = useApp();
  const prefs = state.user.preferences;
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const applyChange = (patch: Partial<typeof prefs>) => {
    updatePreferences(patch);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div className="stack-lg">
      <div className="row-between">
        <div>
          <span className="badge badge-brand">Inklusivitas & Preferensi</span>
          <h1 style={{ margin: '0.35rem 0 0', fontSize: '1.75rem' }}>
            Pengaturan & Aksesibilitas
          </h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)' }}>
            Seluruh preferensi langsung diterapkan dan tersimpan di browser perangkat
            ini (mengacu prinsip kontras dan navigasi keyboard WCAG).
          </p>
        </div>

        {savedNotice && (
          <span className="badge badge-success" role="status">
            <CheckCircle2 size={14} aria-hidden="true" />
            Preferensi tersimpan
          </span>
        )}
      </div>

      {/* Visual & Reading Accessibility */}
      <section className="card" aria-labelledby="acc-visual-heading">
        <div className="card-body stack-md">
          <h2
            id="acc-visual-heading"
            style={{
              margin: 0,
              fontSize: '1.2rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <Accessibility size={20} aria-hidden="true" />
            Tampilan, Ukuran Teks & Gerakan
          </h2>

          <div className="grid grid-3">
            <div>
              <label
                htmlFor="pref-text-size"
                style={{ display: 'block', fontWeight: 700, marginBottom: '0.35rem' }}
              >
                Ukuran Teks
              </label>
              <select
                id="pref-text-size"
                className="select"
                value={prefs.textSize}
                onChange={(e) =>
                  applyChange({ textSize: e.target.value as TextSizeSetting })
                }
              >
                <option value="normal">Normal (16px)</option>
                <option value="large">Besar (18px)</option>
                <option value="xlarge">Ekstra Besar (20px)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pref-contrast"
                style={{ display: 'block', fontWeight: 700, marginBottom: '0.35rem' }}
              >
                Mode Kontras
              </label>
              <select
                id="pref-contrast"
                className="select"
                value={prefs.contrast}
                onChange={(e) =>
                  applyChange({ contrast: e.target.value as ContrastSetting })
                }
              >
                <option value="standard">Standar (Palet NUSANIMATOUR)</option>
                <option value="high">Kontras Tinggi (High Contrast)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pref-motion"
                style={{ display: 'block', fontWeight: 700, marginBottom: '0.35rem' }}
              >
                Pengurangan Gerakan (Reduced Motion)
              </label>
              <select
                id="pref-motion"
                className="select"
                value={prefs.reducedMotion}
                onChange={(e) =>
                  applyChange({
                    reducedMotion: e.target.value as ReducedMotionSetting,
                  })
                }
              >
                <option value="system">Ikuti Pengaturan Sistem</option>
                <option value="reduce">Aktifkan Pengurangan Gerakan</option>
                <option value="no-preference">Animasi Standar</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Media, Language & Fallback Simulation */}
      <div className="grid grid-2">
        <section className="card" aria-labelledby="acc-media-heading">
          <div className="card-body stack-md">
            <h2
              id="acc-media-heading"
              style={{
                margin: 0,
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <Volume2 size={19} aria-hidden="true" />
              Video, Subtitle & Transkrip
            </h2>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={prefs.captionsEnabled}
                onChange={(e) => applyChange({ captionsEnabled: e.target.checked })}
              />
              <span>Tampilkan subtitle tersinkronisasi pada pemutar video pembuka</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={prefs.transcriptExpanded}
                onChange={(e) => applyChange({ transcriptExpanded: e.target.checked })}
              />
              <span>Buka panel transkrip lengkap secara otomatis</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={prefs.simulateOfflineMedia}
                onChange={(e) =>
                  applyChange({ simulateOfflineMedia: e.target.checked })
                }
              />
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <WifiOff size={15} aria-hidden="true" />
                Simulasi gagal muat video / offline fallback (uji AT-15 & AT-29)
              </span>
            </label>
          </div>
        </section>

        <section className="card" aria-labelledby="acc-lang-heading">
          <div className="card-body stack-md">
            <h2
              id="acc-lang-heading"
              style={{
                margin: 0,
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <Languages size={19} aria-hidden="true" />
              Bahasa Antarmuka & Notifikasi
            </h2>

            <div>
              <label
                htmlFor="pref-language"
                style={{ display: 'block', fontWeight: 700, marginBottom: '0.35rem' }}
              >
                Bahasa Antarmuka Utama
              </label>
              <select
                id="pref-language"
                className="select"
                value={prefs.language}
                onChange={(e) =>
                  applyChange({ language: e.target.value as LanguageCode })
                }
              >
                <option value="id">Bahasa Indonesia</option>
                <option value="en">English (UI Labels)</option>
              </select>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={prefs.notificationsEnabled}
                onChange={(e) =>
                  applyChange({ notificationsEnabled: e.target.checked })
                }
              />
              <span>Tampilkan notifikasi pencapaian badge baru</span>
            </label>
          </div>
        </section>
      </div>

      {/* Privacy & Reset */}
      <section className="card" aria-labelledby="privacy-heading">
        <div className="card-body stack-md">
          <h2
            id="privacy-heading"
            style={{
              margin: 0,
              fontSize: '1.15rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <ShieldCheck size={19} aria-hidden="true" />
            Privasi & Data Penyimpanan Lokal (Local Storage)
          </h2>

          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Seluruh progres prototipe (nama profil, total XP, riwayat eksplorasi,
            progres Quest, badge, daftar tersimpan, pengingat, serta preferensi
            aksesibilitas) disimpan di <code>localStorage</code> browser Anda tanpa
            memerlukan akun server.
          </p>

          <div className="row-between">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Tersimpan: {exploredSlugs.length} destinasi dieksplorasi •{' '}
              {state.unlockedBadges.length} badge terbuka • {state.savedItems.length}{' '}
              item tersimpan
            </span>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setConfirmResetOpen(true)}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Reset Progres Demo
            </button>
          </div>
        </div>
      </section>

      {confirmResetOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reset-dialog-title">
          <div className="modal-card stack-md">
            <h2 id="reset-dialog-title" style={{ margin: 0 }}>
              Konfirmasi Reset Progres Demo
            </h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              Tindakan ini akan menghapus total XP, riwayat eksplorasi, progres Quest,
              badge, item tersimpan, dan mengembalikan preferensi aksesibilitas ke
              setelan awal pada browser ini.
            </p>
            <div className="row-between">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmResetOpen(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  resetDemoProgress();
                  setConfirmResetOpen(false);
                }}
              >
                Ya, Reset Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
