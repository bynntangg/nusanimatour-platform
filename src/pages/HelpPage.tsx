import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, ScrollText, Shield } from 'lucide-react';
import { LEVEL_THRESHOLDS } from '../services/dataService';
import { PageHeroBanner } from '../components/PageVisuals';

const FAQS = [
  {
    q: 'Apakah saya harus membuka kategori pulau dulu untuk melihat nama destinasi pada peta 3D?',
    a: 'Tidak. Pada NUSANIMATOUR, seluruh 30 nama destinasi tampil langsung di peta 3D bersama marker lokasinya. Kategori wilayah hanya berfungsi sebagai pengelompokan dan filter tambahan.',
  },
  {
    q: 'Apa yang terjadi ketika saya memindai QR Code destinasi atau mengeklik marker/nama destinasi?',
    a: 'Saat QR dipindai, aplikasi menampilkan Loading Screen lalu Onboarding sebelum membuka tampilan penuh animasi edukasi. Ketika animasi ditutup, Anda tetap berada di dalam halaman detail destinasi (/destinasi/{slug}) untuk melihat informasi, kuis, unggahan kunjungan, galeri, dan lokasi.',
  },
  {
    q: 'Mengapa animasi pembuka dimulai tanpa suara (muted)?',
    a: 'Browser modern membatasi pemutaran otomatis bersuara. Animasi pembuka memulai pemutaran otomatis dalam kondisi muted dan menyediakan tombol "Aktifkan Suara" di panel kontrol bawah serta fallback poster apabila animasi gagal dimuat.',
  },
  {
    q: 'Mengapa menggunakan Scan QR di lokasi, bukan fitur scan kamera ke objek/bangunan?',
    a: 'Fitur scan objek/bangunan dibatalkan dalam revisi konsep karena dua kendala utama: (1) membutuhkan koneksi internet stabil untuk sinkronisasi dengan Google Maps padahal banyak lokasi wisata terbatas sinyal, dan (2) membutuhkan database visual sangat besar agar sistem tidak salah mengenali objek mirip seperti membedakan antar-candi.',
  },
  {
    q: 'Apa isi animasi edukasi ketika kode QR dipindai di tempat wisata?',
    a: 'Animasi edukasi dirancang berkonsep informatif yang memaparkan sejarah, demografi masyarakat lokal, serta informasi penting seputar tempat wisata tersebut, disertai kuis 10 soal dan sistem misi ala Ke Gunung dan Duolingo.',
  },
  {
    q: 'Bagaimana sistem QUEST menghitung aktivitas eksplorasi?',
    a: 'Membuka halaman destinasi melalui Explore, daftar, pencarian, atau QR Code serta menyelesaikan kuis destinasi dicatat dengan pencegahan duplikasi untuk mendapatkan medali digital, meningkatkan skor XP, dan menaikkan peringkat.',
  },
  {
    q: 'Apakah progres saya tersimpan bila halaman di-refresh?',
    a: 'Ya. Progres eksplorasi, XP, badge, item tersimpan, pengingat lokal, serta preferensi aksesibilitas disimpan pada Local Storage browser perangkat yang sama.',
  },
];

export const HelpPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="stack-lg">
      <PageHeroBanner
        variant="help"
        showArt={false}
        badgeText="Panduan Pengguna"
        title="Bantuan, Aturan Eksplorasi & FAQ"
        description="Panduan penggunaan peta 3D, QR Code destinasi, dan sistem misi NUSANIMATOUR."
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
              Ketentuan Utama Platform
            </h2>
            <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
              <li>
                <strong>Sumber Data Tunggal:</strong> Marker 3D, label nama, daftar,
                halaman detail, dan QR Code mengambil data destinasi dari sumber
                terpusat yang sama.
              </li>
              <li>
                <strong>QR URL Permanen:</strong> Setiap QR menyimpan URL{' '}
                <code>/destinasi/{'{slug}'}</code> (bukan berkas statis) sehingga konten
                dapat diperbarui tanpa mencetak ulang QR.
              </li>
              <li>
                <strong>Animasi-First + Fallback:</strong> Animasi tampil pertama dalam layar penuh
                saat pemindaian QR dan dilengkapi poster cadangan jika koneksi bermasalah.
              </li>
              <li>
                <strong>Inklusivitas:</strong> Daftar destinasi alternatif, kontrol
                keyboard, mode kontras tinggi, dan ukuran teks besar tersedia.
              </li>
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
              Ambang Level & Penghargaan XP
            </h2>
            <div className="level-cards-mobile" aria-label="Daftar level dan minimal XP">
              {LEVEL_THRESHOLDS.map((row) => (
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
                    <th style={{ padding: '0.4rem' }}>Level</th>
                    <th style={{ padding: '0.4rem' }}>Minimal XP</th>
                    <th style={{ padding: '0.4rem' }}>Gelar</th>
                  </tr>
                </thead>
                <tbody>
                  {LEVEL_THRESHOLDS.map((row) => (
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
            Pertanyaan yang Sering Diajukan (FAQ)
          </h2>

          <div className="stack-sm">
            {FAQS.map((item, idx) => {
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
