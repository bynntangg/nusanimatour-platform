import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, ScrollText, Shield } from 'lucide-react';
import { LEVEL_THRESHOLDS } from '../services/dataService';
import { useApp } from '../context/AppContext';
import { HELP_FAQ_I18N, HELP_RULES_I18N } from '../data/translations/regionsQuestsBadges';
import { localizeLevelInfo } from '../services/contentI18n';
import { t, tr } from '../services/i18n';
import { PageHeroBanner } from '../components/PageVisuals';

const ID_FAQS = [
  {
    q: 'Apakah saya harus membuka kategori pulau dulu untuk melihat nama destinasi pada peta 3D?',
    a: 'Tidak. Pada NUSANIMATOUR, seluruh 30 nama destinasi tampil langsung di peta 3D bersama marker lokasinya. Kategori wilayah hanya berfungsi sebagai pengelompokan dan filter tambahan.',
  },
  {
    q: 'Apa yang terjadi ketika saya memindai QR Code destinasi atau mengeklik marker/nama destinasi?',
    a: 'Saat QR dipindai, aplikasi menampilkan Loading Screen lalu Onboarding sebelum membuka tampilan penuh animasi edukasi. Ketika animasi ditutup, Anda tetap berada di dalam halaman detail destinasi (/destinasi/{slug}) untuk melihat informasi, kuis, unggahan kunjungan, galeri, dan lokasi.',
  },
  {
    q: 'Mengapa animasi pembuka dapat langsung diputar bersuara atau dengan subtitle?',
    a: 'Pemain animasi mendukung suara langsung dan subtitle (CC) multi-bahasa otomatis bagi wisatawan mancanegara yang memilih selain Bahasa Indonesia.',
  },
  {
    q: 'Mengapa menggunakan Scan QR di lokasi, bukan fitur scan kamera ke objek/bangunan?',
    a: 'Fitur scan objek/bangunan dibatalkan dalam revisi konsep karena dua kendala utama: (1) membutuhkan koneksi internet stabil untuk sinkronisasi dengan Google Maps padahal banyak lokasi wisata terbatas sinyal, dan (2) membutuhkan database visual sangat besar agar sistem tidak salah mengenali objek mirip seperti antar-candi.',
  },
  {
    q: 'Apa isi animasi edukasi ketika kode QR dipindai di tempat wisata?',
    a: 'Animasi edukasi memaparkan sejarah, demografi masyarakat lokal, serta informasi penting seputar tempat wisata tersebut, disertai kuis 10 soal dan sistem misi ala Ke Gunung dan Duolingo.',
  },
  {
    q: 'Bagaimana sistem QUEST menghitung aktivitas eksplorasi?',
    a: 'Membuka halaman destinasi melalui Explore, daftar, pencarian, atau QR Code serta menyelesaikan kuis destinasi dicatat dengan pencegahan duplikasi untuk mendapatkan medali digital, meningkatkan skor XP, dan menaikkan peringkat.',
  },
  {
    q: 'Apakah progres saya tersimpan bila halaman di-refresh?',
    a: 'Ya. Progres eksplorasi, XP, badge, item tersimpan, pengingat lokal, serta preferensi bahasa dan aksesibilitas disimpan pada Local Storage browser perangkat yang sama.',
  },
];

const ID_RULES = [
  {
    lead: 'Sumber Data Tunggal:',
    text: 'Marker 3D, label nama, daftar, halaman detail, dan QR Code mengambil data destinasi dari sumber terpusat yang sama.',
  },
  {
    lead: 'QR URL Permanen:',
    text: 'Setiap QR menyimpan URL /destinasi/{slug} (bukan berkas statis) sehingga konten dapat diperbarui tanpa mencetak ulang QR.',
  },
  {
    lead: 'Animasi-First + Subtitle + Fallback:',
    text: 'Animasi tampil pertama dalam layar penuh saat pemindaian QR, mendukung subtitle 6 bahasa, dan dilengkapi poster cadangan jika koneksi bermasalah.',
  },
  {
    lead: 'Inklusivitas:',
    text: 'Daftar destinasi alternatif, kontrol keyboard, mode kontras tinggi, dan ukuran teks besar tersedia.',
  },
];

export const HelpPage: React.FC = () => {
  const { state } = useApp();
  const lang = state.user.preferences.language;
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const rules = useMemo(
    () => (lang === 'id' ? ID_RULES : HELP_RULES_I18N[lang] ?? ID_RULES),
    [lang],
  );
  const faqs = useMemo(
    () => (lang === 'id' ? ID_FAQS : HELP_FAQ_I18N[lang] ?? ID_FAQS),
    [lang],
  );
  const localizedLevels = useMemo(
    () => LEVEL_THRESHOLDS.map((lvl) => localizeLevelInfo(lvl, lang)),
    [lang],
  );

  return (
    <div className="stack-lg">
      <PageHeroBanner
        variant="help"
        showArt={false}
        badgeText={t(lang, 'helpHeroBadge')}
        title={t(lang, 'helpHeroTitle')}
        description={t(lang, 'helpHeroDesc')}
      />

      <div className="grid grid-2">
        <section className="card" aria-labelledby="rules-heading">
          <div className="card-body stack-sm">
            <h2
              id="rules-heading"
              style={{
                margin: 0,
                fontSize: '1.18rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <Shield size={19} aria-hidden="true" />
              {t(lang, 'helpRulesHeading')}
            </h2>
            <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
              {rules.map((r) => (
                <li key={r.lead}>
                  <strong>{r.lead}</strong> {r.text}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card" aria-labelledby="level-rules-heading">
          <div className="card-body stack-sm">
            <h2
              id="level-rules-heading"
              style={{
                margin: 0,
                fontSize: '1.18rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <ScrollText size={19} aria-hidden="true" />
              {t(lang, 'helpLevelsHeading')}
            </h2>
            <div className="level-cards-mobile" aria-label={t(lang, 'helpLevelsHeading')}>
              {localizedLevels.map((row) => (
                <div key={`card-${row.level}`} className="level-threshold-card">
                  <div className="row-between">
                    <span className="badge badge-gold">Lv.{row.level}</span>
                    <strong style={{ fontSize: '0.84rem', color: 'var(--brand-primary)' }}>
                      Min. {row.minXp} XP
                    </strong>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.94rem', marginTop: '0.2rem' }}>
                    {row.title}
                  </div>
                </div>
              ))}
            </div>

            <div className="level-table-desktop" style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>
                    <th style={{ padding: '0.4rem' }}>
                      {tr(lang, {
                        id: 'Level',
                        en: 'Level',
                        ja: 'レベル',
                        zh: '等级',
                        ko: '레벨',
                        fr: 'Niveau',
                      })}
                    </th>
                    <th style={{ padding: '0.4rem' }}>
                      {tr(lang, {
                        id: 'Minimal XP',
                        en: 'Min. XP',
                        ja: '必要XP',
                        zh: '所需 XP',
                        ko: '최소 XP',
                        fr: 'XP Min.',
                      })}
                    </th>
                    <th style={{ padding: '0.4rem' }}>
                      {tr(lang, {
                        id: 'Gelar',
                        en: 'Title',
                        ja: '称号',
                        zh: '称号',
                        ko: '칭호',
                        fr: 'Titre',
                      })}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {localizedLevels.map((row) => (
                    <tr key={row.level} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '0.4rem', fontWeight: 700 }}>Lv.{row.level}</td>
                      <td style={{ padding: '0.4rem' }}>{row.minXp} XP</td>
                      <td style={{ padding: '0.4rem' }}>{row.title}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      <section className="card" aria-labelledby="faq-heading">
        <div className="card-body stack-md">
          <h2
            id="faq-heading"
            style={{
              margin: 0,
              fontSize: '1.2rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <HelpCircle size={20} aria-hidden="true" />
            {t(lang, 'helpFaqHeading')}
          </h2>

          <div className="stack-sm">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  style={{
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    style={{
                      width: '100%',
                      padding: '0.85rem 1rem',
                      background: isOpen ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                      border: 'none',
                      font: 'inherit',
                      fontWeight: 700,
                      textAlign: 'left',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <ChevronUp size={18} aria-hidden="true" />
                    ) : (
                      <ChevronDown size={18} aria-hidden="true" />
                    )}
                  </button>
                  {isOpen && (
                    <div style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
