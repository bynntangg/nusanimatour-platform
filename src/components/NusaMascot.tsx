import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  HelpCircle,
  MessageCircleQuestion,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { speakNarration, stopNarration } from '../services/narrationService';
import { MASCOT_I18N } from '../data/translations/mascotI18n';
import { t, tr } from '../services/i18n';

export type MascotPose =
  | 'welcome'
  | 'pointing'
  | 'magnifying'
  | 'camera'
  | 'celebrate'
  | 'reading';

type MascotTab = 'page' | 'qa' | 'tour';

interface GuideStep {
  title: string;
  body: string;
  pose: MascotPose;
  poseLabel: string;
}

interface PageGuide {
  heading: string;
  teaser: string;
  steps: GuideStep[];
}

interface QaTopic {
  id: string;
  question: string;
  answer: string;
  pose: MascotPose;
  poseLabel: string;
  route?: string;
  routeLabel?: string;
}

const TOUR_STOPS: {
  route: string;
  title: string;
  explanation: string;
  pose: MascotPose;
  poseLabel: string;
}[] = [
  {
    route: '/',
    title: '1. Beranda (Home)',
    explanation:
      'Ini adalah pintu masuk utama NUSANIMATOUR. Di sini Anda dapat melihat 4 pilar utama, mencari destinasi langsung, atau menekan tombol Explore Now.',
    pose: 'welcome',
    poseLabel: 'Menyapa Hangat',
  },
  {
    route: '/explore',
    title: '2. Explore Peta 3D',
    explanation:
      'Putar dan perbesar Globe 3D Indonesia! Semua 30 nama destinasi langsung tampil di peta—klik marker atau namanya untuk membuka animasi & info destinasi.',
    pose: 'pointing',
    poseLabel: 'Menunjuk Peta 3D',
  },
  {
    route: '/qr',
    title: '3. Pusat QR Code',
    explanation:
      'Setiap destinasi punya QR Code unik berisi URL permanen. Pengunjung di lokasi wisata cukup memindai QR dengan kamera ponsel untuk langsung membuka halaman destinasi.',
    pose: 'camera',
    poseLabel: 'Memindai QR Code',
  },
  {
    route: '/quest',
    title: '4. NUSANIMATOUR QUEST',
    explanation:
      'Setiap destinasi berbeda yang Anda jelajahi dicatat otomatis tanpa duplikasi untuk menuntaskan tantangan Quest, mengumpulkan XP, dan membuka Badge!',
    pose: 'celebrate',
    poseLabel: 'Merayakan Pencapaian',
  },
];

const QA_TOPICS: QaTopic[] = [
  {
    id: 'qa-globe',
    question: 'Bagaimana cara pakai Peta 3D?',
    answer:
      'Buka menu Explore, lalu seret peta untuk memutar atau tekan tombol + / - untuk zoom. Nama 30 destinasi tampil langsung—klik marker atau label namanya, atau pilih dari daftar di panel samping/bawah.',
    pose: 'pointing',
    poseLabel: 'Menunjuk Arah Peta',
    route: '/explore',
    routeLabel: 'Buka Peta 3D',
  },
  {
    id: 'qa-qr',
    question: 'Untuk apa QR Code di tiap destinasi?',
    answer:
      'QR Code menyimpan tautan permanen /destinasi/{slug}. Saat dipindai di lokasi wisata, pengunjung disambut Loading Screen & Onboarding lalu langsung menyaksikan animasi edukasi layar penuh sebelum masuk ke detail destinasi.',
    pose: 'camera',
    poseLabel: 'Gaya Pemindai QR',
    route: '/qr',
    routeLabel: 'Lihat Semua QR Code',
  },
  {
    id: 'qa-scan-revision',
    question: 'Kenapa pakai Scan QR, bukan scan bangunan atau candi langsung?',
    answer:
      'Fitur scan objek/bangunan dibatalkan karena butuh koneksi internet stabil (sinkronisasi Google Maps) yang sulit di area wisata minim sinyal, serta perlu database sangat besar agar tidak salah membedakan objek yang bentuknya mirip (seperti antar-candi).',
    pose: 'magnifying',
    poseLabel: 'Menjelaskan Revisi Konsep',
    route: '/qr',
    routeLabel: 'Baca Penjelasan QR',
  },
  {
    id: 'qa-media',
    question: 'Bagaimana cara mengisi foto & animasi yang masih kosong?',
    answer:
      'Anda dapat langsung mengunggah gambar/animasi kunjungan sendiri pada bagian "Unggah Gambar & Animasi Kunjungan" di halaman detail destinasi, atau mengisi berkas bawaan pada src/data/destinations.json.',
    pose: 'reading',
    poseLabel: 'Membaca Panduan Unggahan',
    route: '/destinasi/raja-ampat',
    routeLabel: 'Lihat Halaman Detail',
  },
  {
    id: 'qa-quest',
    question: 'Bagaimana cara dapat Medali Digital & naik Peringkat?',
    answer:
      'Terinspirasi Ke Gunung dan Duolingo: jelajahi destinasi berbeda dan selesaikan kuis 10 soal di halaman destinasi atau tab Quest. Sistem anti-duplikasi otomatis menambah skor XP, membuka medali digital, dan menaikkan peringkat Anda!',
    pose: 'celebrate',
    poseLabel: 'Selebrasi Skor & Peringkat',
    route: '/quest',
    routeLabel: 'Buka Misi & Peringkat',
  },
  {
    id: 'qa-a11y',
    question: 'Di mana mengatur ukuran teks & kontras tinggi?',
    answer:
      'Buka menu profil di pojok kanan atas lalu pilih Pengaturan & Aksesibilitas. Anda bisa mengubah ukuran teks (Normal, Besar, Ekstra Besar), mode Kontras Tinggi, dan pengurangan animasi.',
    pose: 'magnifying',
    poseLabel: 'Memeriksa Detail Aksesibilitas',
    route: '/pengaturan',
    routeLabel: 'Buka Pengaturan',
  },
];

function getPageGuide(pathname: string): PageGuide {
  if (pathname === '/') {
    return {
      heading: 'Selamat datang di Home NUSANIMATOUR!',
      teaser: 'Hai! Aku Nusa. Klik aku untuk panduan interaktif!',
      steps: [
        {
          title: 'Mulai dari Tombol Explore Now',
          body: 'Klik "Explore Now" atau ketik nama tempat pada kotak pencarian untuk langsung menjelajahi 30 destinasi Nusantara.',
          pose: 'welcome',
          poseLabel: 'Melambai Ceria',
        },
        {
          title: 'Kenali 4 Pilar Utama',
          body: 'Website ini menggabungkan Peta 3D berlabel langsung, QR Code per destinasi, pengalaman Animasi-First, dan gamifikasi Quest.',
          pose: 'pointing',
          poseLabel: 'Menunjuk 4 Pilar',
        },
        {
          title: 'Pantau Progres Penjelajah',
          body: 'Kartu Explorer Profile di bagian kanan Hero menampilkan level, XP, dan jumlah destinasi yang sudah Anda buka.',
          pose: 'celebrate',
          poseLabel: 'Merayakan Progres',
        },
      ],
    };
  }
  if (pathname.startsWith('/explore')) {
    return {
      heading: 'Panduan Explore Peta 3D',
      teaser: 'Seret globe, klik nama destinasi langsung, atau pakai daftar!',
      steps: [
        {
          title: 'Lihat 30 Nama Destinasi Langsung',
          body: 'Semua marker dan nama destinasi tampil langsung di peta tanpa perlu klik nama pulau terlebih dahulu.',
          pose: 'magnifying',
          poseLabel: 'Mengamati 30 Titik',
        },
        {
          title: 'Putar, Zoom & Klik',
          body: 'Seret bola bumi dengan mouse/sentuhan, pakai tombol + / - untuk zoom, lalu klik marker atau label nama untuk membuka detail.',
          pose: 'pointing',
          poseLabel: 'Menunjuk Marker & Label',
        },
        {
          title: 'Gunakan Daftar & Filter Alternatif',
          body: 'Panel di samping (atau di bawah pada layar kecil) membantu mencari nama atau menyaring 6 wilayah. Ada juga tombol Peta 2D.',
          pose: 'reading',
          poseLabel: 'Membaca Daftar Alternatif',
        },
      ],
    };
  }
  if (pathname.startsWith('/destinasi/')) {
    return {
      heading: 'Panduan Halaman Detail Destinasi',
      teaser: 'Animasi pembuka di atas, lalu info, unggahan kunjungan & lokasi!',
      steps: [
        {
          title: 'Bagian 1: Animasi Pembuka (Siap Layar Penuh)',
          body: 'Saat QR dipindai, animasi terbuka penuh lalu kembali ke halaman detail destinasi ini. Anda juga bisa memutar layar penuh kapan saja.',
          pose: 'camera',
          poseLabel: 'Menyiapkan Animasi Pembuka',
        },
        {
          title: 'Bagian 2 & 3: Kuis, Galeri & Unggahan Kunjungan',
          body: 'Baca sejarah & budaya, tuntaskan kuis 10 soal, geser Carousel 10 foto, atau unggah gambar/animasi momen kunjungan Anda (+20 XP)!',
          pose: 'reading',
          poseLabel: 'Membaca Info & Mengunggah Momen',
        },
        {
          title: 'Bagian 4 & 5: Lokasi & Terdekat',
          body: 'Di bawah tersedia peta koordinat lokasi, tombol Buka Navigasi, serta rekomendasi 3 destinasi terdekat untuk eksplorasi lanjutan.',
          pose: 'pointing',
          poseLabel: 'Menunjuk Rute & Terdekat',
        },
      ],
    };
  }
  if (pathname === '/destinasi') {
    return {
      heading: 'Panduan Katalog 30 Destinasi',
      teaser: 'Cari, saring wilayah, atau simpan destinasi favoritmu!',
      steps: [
        {
          title: 'Cari & Saring Kategori',
          body: 'Gunakan kolom pencarian atau pilih filter 6 wilayah dan kategori seperti Alam, Budaya, atau Bahari.',
          pose: 'magnifying',
          poseLabel: 'Mencari Destinasi',
        },
        {
          title: 'Simpan & Buka Detail',
          body: 'Tekan ikon bookmark untuk menyimpan ke Profile, atau klik "Lihat Destinasi" untuk membuka animasi pembuka & carousel foto.',
          pose: 'pointing',
          poseLabel: 'Membuka Kartu Destinasi',
        },
      ],
    };
  }
  if (pathname.startsWith('/qr')) {
    return {
      heading: 'Panduan Sistem QR Code',
      teaser: 'Setiap destinasi punya QR Code unik. Uji pindai di sini!',
      steps: [
        {
          title: 'Satu QR Code = Satu Destinasi',
          body: 'QR Code menyimpan URL permanen /destinasi/{slug}. Anda bisa mengunduh format JPG untuk papan informasi wisata.',
          pose: 'camera',
          poseLabel: 'Memegang Pemindai QR',
        },
        {
          title: 'Simulasi & Pengujian Pindai',
          body: 'Gunakan tombol "Pindai QR Raja Ampat" atau tempel URL destinasi pada kolom uji untuk mencoba alur pemindaian tanpa kamera.',
          pose: 'pointing',
          poseLabel: 'Menguji Tautan QR',
        },
      ],
    };
  }
  if (pathname.startsWith('/quest')) {
    return {
      heading: 'Panduan NUSANIMATOUR QUEST',
      teaser: 'Buka destinasi berbeda untuk meraih XP dan Badge!',
      steps: [
        {
          title: '5 Tantangan Eksplorasi',
          body: 'Selesaikan Jelajah Nusantara, Pesona Sumatera, Penjelajah Budaya, Pecinta Alam, dan Digital Explorer dengan membuka destinasi sesuai tema.',
          pose: 'celebrate',
          poseLabel: 'Semangat Tantangan',
        },
        {
          title: 'Anti-Duplikasi Otomatis',
          body: 'Membuka destinasi yang sama berulang kali tidak dihitung ganda. Setiap target selesai memberi XP satu kali.',
          pose: 'magnifying',
          poseLabel: 'Memeriksa Aturan XP',
        },
      ],
    };
  }
  if (pathname.startsWith('/events')) {
    return {
      heading: 'Panduan Event Discovery',
      teaser: 'Saring jadwal budaya atau pasang pengingat lokal!',
      steps: [
        {
          title: 'Filter Status & Wilayah',
          body: 'Gunakan tab Akan Datang, Sedang Berlangsung, Selesai, atau Dibatalkan serta filter wilayah dan kategori acara.',
          pose: 'magnifying',
          poseLabel: 'Mencari Agenda Event',
        },
        {
          title: 'Simpan & Pengingat Lokal',
          body: 'Buka detail event untuk menyimpan agenda atau mengatur pengingat lokal di browser Anda.',
          pose: 'pointing',
          poseLabel: 'Mengatur Pengingat',
        },
      ],
    };
  }
  return {
    heading: 'Halo! Aku Nusa, Pemandu NUSANIMATOUR',
    teaser: 'Klik aku kapan saja untuk memahami fitur website!',
    steps: [
      {
        title: 'Profil, Aksesibilitas & Bantuan',
        body: 'Cek riwayat eksplorasi dan Badge di Profile, atau atur ukuran teks, kontras tinggi, dan bahasa pada menu Pengaturan.',
        pose: 'reading',
        poseLabel: 'Membaca Panduan',
      },
      {
        title: 'Mulai Tur Interaktif',
        body: 'Buka tab "Tur Web" di atas untuk mengikuti tur 4 langkah menjelajahi fitur inti website ini.',
        pose: 'celebrate',
        poseLabel: 'Siap Berkeliling!',
      },
    ],
  };
}

/**
 * Full-body Duolingo-style Bird Explorer mascot ("Nusa" - Cenderawasih Penjelajah)
 * with distinct full-body postures, wing gestures, props, and expressions per pose.
 */
export const NusaFullBodyFigure: React.FC<{
  pose: MascotPose;
  className?: string;
}> = ({ pose, className }) => {
  const isCelebrating = pose === 'celebrate';
  const isPointing = pose === 'pointing';
  const isMagnifying = pose === 'magnifying';
  const isReading = pose === 'reading';
  const isCamera = pose === 'camera';

  const bodyTilt = isPointing
    ? 'rotate(-6 70 115)'
    : isMagnifying
      ? 'rotate(5 70 115)'
      : isCelebrating
        ? 'translate(0 -6)'
        : '';

  const headTilt = isMagnifying
    ? 'rotate(9 70 54)'
    : isPointing
      ? 'rotate(-5 70 54)'
      : isReading
        ? 'rotate(4 70 58)'
        : '';

  return (
    <svg
      viewBox="0 0 140 165"
      className={className}
      role="img"
      aria-hidden="true"
    >
      {/* Ground Shadow */}
      <ellipse
        cx="70"
        cy="154"
        rx={isCelebrating ? 28 : 34}
        ry="6.5"
        fill="rgba(22, 18, 15, 0.2)"
      />

      {/* Decorative Celebration / Camera Sparkles */}
      {(isCelebrating || isCamera) && (
        <g fill="#FFC93C" stroke="#16120F" strokeWidth="1.2">
          <polygon points="20,28 23,35 30,36 24,41 25,48 20,44 15,48 16,41 10,36 17,35" />
          <polygon points="118,22 120,27 125,28 121,31 122,36 118,33 114,36 115,31 111,28 116,27" />
          <circle cx="122" cy="64" r="3.5" fill="#F6633F" />
          <circle cx="18" cy="70" r="3" fill="#17A67C" />
        </g>
      )}

      <g transform={bodyTilt}>
        {/* Cenderawasih Tail Feathers */}
        <path
          d="M52 126 Q30 140 20 150 Q38 145 56 132 Z"
          fill="#FFC93C"
          stroke="#16120F"
          strokeWidth="1.6"
        />
        <path
          d="M88 126 Q110 140 120 150 Q102 145 84 132 Z"
          fill="#FFC93C"
          stroke="#16120F"
          strokeWidth="1.6"
        />
        <path
          d="M62 128 Q56 147 50 153 Q63 148 70 132 Z"
          fill="#123C2F"
        />

        {/* Legs & Explorer Boots */}
        {isCelebrating ? (
          <g>
            {/* Happy hopping legs */}
            <path
              d="M57 126 L50 139 M83 126 L90 139"
              stroke="#B88E3D"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <ellipse cx="47" cy="142" rx="9" ry="5" fill="#C7A45B" />
            <ellipse cx="93" cy="142" rx="9" ry="5" fill="#C7A45B" />
          </g>
        ) : isMagnifying ? (
          <g>
            {/* Curious stance with one foot lifted */}
            <path
              d="M58 127 L58 147 M82 127 L88 140"
              stroke="#B88E3D"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <ellipse cx="55" cy="149" rx="10" ry="5" fill="#C7A45B" />
            <ellipse cx="91" cy="142" rx="9" ry="4.5" fill="#C7A45B" />
          </g>
        ) : (
          <g>
            {/* Grounded explorer stance */}
            <path
              d="M58 127 L56 147 M82 127 L84 147"
              stroke="#B88E3D"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <ellipse cx="53" cy="149" rx="10" ry="5" fill="#C7A45B" />
            <ellipse cx="87" cy="149" rx="10" ry="5" fill="#C7A45B" />
          </g>
        )}

        {/* Left Wing (changes by pose!) */}
        {isCelebrating ? (
          <path
            d="M42 84 C20 62, 16 42, 27 37 C36 39, 44 58, 48 78 Z"
            fill="#123C2F"
          />
        ) : isPointing ? (
          /* Left wing extended pointing dynamically to the left */
          <path
            d="M44 84 C24 80, 10 74, 8 66 C12 61, 28 66, 48 76 Z"
            fill="#123C2F"
          />
        ) : isReading ? (
          <path
            d="M43 88 C28 96, 30 112, 46 112 L52 96 Z"
            fill="#123C2F"
          />
        ) : (
          <path
            d="M42 84 C24 94, 24 114, 38 118 C46 116, 48 100, 46 86 Z"
            fill="#123C2F"
          />
        )}

        {/* Full Torso */}
        <ellipse cx="70" cy="100" rx="30" ry="33" fill="#17A67C" stroke="#16120F" strokeWidth="2.4" />
        {/* Warm Cream Belly */}
        <ellipse cx="70" cy="106" rx="20" ry="23" fill="#FDF6E7" stroke="#16120F" strokeWidth="1.8" />

        {/* Explorer Vest / Satchel Strap */}
        <path
          d="M47 80 L91 118"
          stroke="#8D6824"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <rect
          x="82"
          y="107"
          width="15"
          height="14"
          rx="3"
          fill="#C7A45B"
          stroke="#26332D"
          strokeWidth="1.5"
        />

        {/* Explorer Yellow Scarf + Compass Medallion */}
        <path
          d="M44 74 Q70 86 96 74 L92 84 Q70 94 48 84 Z"
          fill="#FFC93C"
          stroke="#16120F"
          strokeWidth="2"
        />
        <circle cx="70" cy="84" r="6.5" fill="#26332D" stroke="#F7F3E9" strokeWidth="1.5" />
        <polygon points="70,79 72,84 70,89 68,84" fill="#E6C77A" />

        {/* Right Wing + Pose-Specific Props */}
        {isCelebrating ? (
          <path
            d="M98 84 C120 62, 124 42, 113 37 C104 39, 96 58, 92 78 Z"
            fill="#123C2F"
          />
        ) : pose === 'welcome' ? (
          /* Waving warmly! */
          <path
            d="M96 84 C118 68, 127 50, 118 44 C109 46, 100 63, 94 78 Z"
            fill="#123C2F"
          />
        ) : isPointing ? (
          /* Holding rolled Nusantara map in right wing */
          <g>
            <path
              d="M96 88 C108 98, 106 112, 92 114 L88 98 Z"
              fill="#123C2F"
            />
            <rect
              x="92"
              y="96"
              width="24"
              height="9"
              rx="3"
              transform="rotate(-18 92 96)"
              fill="#F7F3E9"
              stroke="#C7A45B"
              strokeWidth="2"
            />
          </g>
        ) : isMagnifying ? (
          /* Holding golden magnifying glass up near face */
          <g>
            <path
              d="M95 86 C112 78, 114 64, 104 60 L92 76 Z"
              fill="#123C2F"
            />
            <line
              x1="103"
              y1="66"
              x2="95"
              y2="54"
              stroke="#8D6824"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle
              cx="89"
              cy="46"
              r="11"
              fill="rgba(224, 242, 254, 0.55)"
              stroke="#C7A45B"
              strokeWidth="3.5"
            />
          </g>
        ) : isCamera ? (
          /* Holding QR/Phone scanner card */
          <g>
            <path
              d="M96 86 C114 78, 118 68, 108 62 L92 78 Z"
              fill="#123C2F"
            />
            <rect
              x="101"
              y="48"
              width="22"
              height="30"
              rx="4"
              fill="#26332D"
              stroke="#C7A45B"
              strokeWidth="2"
            />
            <rect x="105" y="53" width="14" height="14" rx="1.5" fill="#FFFFFF" />
            <rect x="107" y="55" width="4" height="4" fill="#174C3C" />
            <rect x="113" y="55" width="4" height="4" fill="#174C3C" />
            <rect x="107" y="61" width="4" height="4" fill="#174C3C" />
            <rect x="113" y="61" width="4" height="4" fill="#C7A45B" />
          </g>
        ) : isReading ? (
          /* Holding open guidebook in front */
          <g>
            <path
              d="M97 88 C112 96, 110 112, 94 112 L88 96 Z"
              fill="#123C2F"
            />
            <path
              d="M44 102 L70 107 L96 102 L96 125 L70 130 L44 125 Z"
              fill="#FFFFFF"
              stroke="#C7A45B"
              strokeWidth="2.5"
            />
            <line x1="70" y1="107" x2="70" y2="130" stroke="#C7A45B" strokeWidth="2" />
            <line x1="50" y1="112" x2="64" y2="114" stroke="#174C3C" strokeWidth="1.8" />
            <line x1="76" y1="114" x2="90" y2="112" stroke="#174C3C" strokeWidth="1.8" />
            <line x1="50" y1="118" x2="64" y2="120" stroke="#174C3C" strokeWidth="1.8" />
          </g>
        ) : (
          <path
            d="M98 84 C116 94, 116 114, 102 118 C94 116, 92 100, 94 86 Z"
            fill="#123C2F"
          />
        )}

        {/* Head & Expressive Face */}
        <g transform={headTilt}>
          {/* Yellow Crest Plumes */}
          <path
            d="M64 25 C52 7, 36 10, 42 22 C49 20, 57 24, 63 29 Z"
            fill="#FFC93C"
            stroke="#16120F"
            strokeWidth="1.8"
          />
          <path
            d="M75 24 C84 5, 102 8, 95 21 C88 19, 81 23, 74 28 Z"
            fill="#F6633F"
            stroke="#16120F"
            strokeWidth="1.8"
          />
          <path
            d="M70 23 C69 10, 74 6, 76 16 C75 20, 73 23, 70 25 Z"
            fill="#FFC93C"
            stroke="#16120F"
            strokeWidth="1.6"
          />

          {/* Head */}
          <circle cx="70" cy="52" r="26" fill="#17A67C" stroke="#16120F" strokeWidth="2.4" />
          {/* Face Cream Patch */}
          <path
            d="M49 52 C49 39, 64 38, 70 44 C76 38, 91 39, 91 52 C91 66, 81 73, 70 73 C59 73, 49 66, 49 52 Z"
            fill="#F7F3E9"
          />

          {/* Eyes */}
          {isCelebrating ? (
            /* Happy curved ^ ^ eyes */
            <g fill="none" stroke="#26332D" strokeWidth="3.2" strokeLinecap="round">
              <path d="M55 52 Q60 45 65 52" />
              <path d="M75 52 Q80 45 85 52" />
            </g>
          ) : (
            <g>
              <ellipse cx="60" cy="51" rx="4.5" ry="5.5" fill="#26332D" />
              <ellipse cx="80" cy="51" rx="4.5" ry="5.5" fill="#26332D" />
              <circle cx="61.5" cy="49" r="1.6" fill="#FFFFFF" />
              <circle cx="81.5" cy="49" r="1.6" fill="#FFFFFF" />
              {isReading && (
                /* Scholarly glasses for reading guide */
                <g fill="none" stroke="#8D6824" strokeWidth="2">
                  <circle cx="60" cy="51" r="7.5" />
                  <circle cx="80" cy="51" r="7.5" />
                  <line x1="67.5" y1="51" x2="72.5" y2="51" />
                </g>
              )}
            </g>
          )}

          {/* Rosy Cheeks */}
          <ellipse cx="53" cy="59" rx="3.8" ry="2.2" fill="rgba(225, 112, 85, 0.35)" />
          <ellipse cx="87" cy="59" rx="3.8" ry="2.2" fill="rgba(225, 112, 85, 0.35)" />

          {/* Expressive Beak */}
          {isCelebrating || pose === 'welcome' ? (
            <g>
              <polygon points="64,56 76,56 70,65" fill="#C7A45B" />
              <path d="M66 60 Q70 66 74 60 Z" fill="#991B1B" />
            </g>
          ) : (
            <polygon points="64,56 76,56 70,65" fill="#C7A45B" />
          )}
        </g>
      </g>
    </svg>
  );
};

function getGuideKey(
  pathname: string,
): 'home' | 'explore' | 'detail' | 'destinasi' | 'qr' | 'quest' | 'events' | 'default' {
  if (pathname === '/') return 'home';
  if (pathname.startsWith('/explore')) return 'explore';
  if (pathname.startsWith('/destinasi/')) return 'detail';
  if (pathname === '/destinasi') return 'destinasi';
  if (pathname.startsWith('/qr')) return 'qr';
  if (pathname.startsWith('/quest')) return 'quest';
  if (pathname.startsWith('/events')) return 'events';
  return 'default';
}

export const NusaMascot: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = useApp();
  const lang = state.user.preferences.language;

  const [isOpen, setIsOpen] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [activeTab, setActiveTab] = useState<MascotTab>('page');
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedQaId, setSelectedQaId] = useState<string>(QA_TOPICS[0].id);
  const [tourIndex, setTourIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [idlePoseIdx, setIdlePoseIdx] = useState(0);

  const guideKey = getGuideKey(location.pathname);

  const pageGuide = useMemo(() => {
    if (lang === 'id') return getPageGuide(location.pathname);
    return MASCOT_I18N[lang]?.guides?.[guideKey] ?? getPageGuide(location.pathname);
  }, [lang, location.pathname, guideKey]);

  const activeQaTopics = useMemo(() => {
    if (lang === 'id') return QA_TOPICS;
    return MASCOT_I18N[lang]?.qaTopics ?? QA_TOPICS;
  }, [lang]);

  const activeTourStops = useMemo(() => {
    if (lang === 'id') return TOUR_STOPS;
    return MASCOT_I18N[lang]?.tourStops ?? TOUR_STOPS;
  }, [lang]);

  const selectedQa = useMemo(
    () => activeQaTopics.find((item) => item.id === selectedQaId) ?? activeQaTopics[0],
    [activeQaTopics, selectedQaId],
  );

  useEffect(() => {
    setStepIndex(0);
    stopNarration();
    setSpeaking(false);
  }, [location.pathname]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        stopNarration();
        setSpeaking(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen]);

  const currentStep =
    pageGuide.steps[Math.min(stepIndex, pageGuide.steps.length - 1)] ??
    pageGuide.steps[0];
  const currentTour = activeTourStops[tourIndex] ?? activeTourStops[0];

  const IDLE_POSES: MascotPose[] = ['welcome', 'pointing', 'celebrate'];
  const activePose: MascotPose = !isOpen
    ? IDLE_POSES[idlePoseIdx % IDLE_POSES.length]
    : activeTab === 'page'
      ? currentStep.pose
      : activeTab === 'tour'
        ? currentTour.pose
        : selectedQa.pose;

  const activePoseLabel =
    activeTab === 'page'
      ? currentStep.poseLabel
      : activeTab === 'tour'
        ? currentTour.poseLabel
        : selectedQa.poseLabel;

  const handleSpeak = (text: string) => {
    if (speaking) {
      stopNarration();
      setSpeaking(false);
      return;
    }
    const ok = speakNarration(text, lang, () => setSpeaking(false));
    setSpeaking(ok);
  };

  const handleTourStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(activeTourStops.length - 1, nextIdx));
    setTourIndex(clamped);
    navigate(activeTourStops[clamped].route);
  };

  return (
    <div className={`mascot-dock ${isOpen ? 'is-open' : ''}`}>
      {/* Expanded Duolingo-Style Coach Dialog */}
      {isOpen && (
        <section
          className="mascot-panel"
          role="dialog"
          aria-label={tr(lang, {
            id: 'Asisten Pemandu Maskot Nusa',
            en: 'Nusa Mascot Guide Assistant',
            ja: 'Nusa マスコット案内アシスタント',
            zh: 'Nusa 吉祥物向导助手',
            ko: 'Nusa 마스코트 안내 도우미',
            fr: 'Assistant Guide Mascotte Nusa',
          })}
        >
          <div className="mascot-panel-header">
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#FFFFFF' }}>
                {t(lang, 'mascotPanelTitle')}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#F7F3E9', opacity: 0.92 }}>
                {t(lang, 'mascotPanelSub')}
              </div>
            </div>
            <button
              type="button"
              aria-label={t(lang, 'vidFsClose')}
              onClick={() => {
                setIsOpen(false);
                stopNarration();
                setSpeaking(false);
              }}
              style={{
                background: 'rgba(255,255,255,0.16)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: '#FFFFFF',
                borderRadius: '999px',
                width: '36px',
                height: '36px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          {/* Mode Tabs */}
          <div className="mascot-tabs" role="tablist" aria-label={t(lang, 'mascotPanelTitle')}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'page'}
              className={`filter-chip ${activeTab === 'page' ? 'active' : ''}`}
              style={{ minHeight: '34px', fontSize: '0.78rem', padding: '0.2rem 0.65rem' }}
              onClick={() => setActiveTab('page')}
            >
              <Compass size={13} aria-hidden="true" />
              {t(lang, 'mascotTabPage')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'qa'}
              className={`filter-chip ${activeTab === 'qa' ? 'active' : ''}`}
              style={{ minHeight: '34px', fontSize: '0.78rem', padding: '0.2rem 0.65rem' }}
              onClick={() => setActiveTab('qa')}
            >
              <HelpCircle size={13} aria-hidden="true" />
              {t(lang, 'mascotTabQa')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tour'}
              className={`filter-chip ${activeTab === 'tour' ? 'active' : ''}`}
              style={{ minHeight: '34px', fontSize: '0.78rem', padding: '0.2rem 0.65rem' }}
              onClick={() => setActiveTab('tour')}
            >
              <Play size={13} aria-hidden="true" />
              {t(lang, 'mascotTabTour')}
            </button>
          </div>

          <div className="mascot-panel-body stack-sm">
            {/* Full-Body Mascot Spotlight Stage */}
            <div className="mascot-coach-stage">
              <div className="mascot-stage-figure" data-pose={activePose}>
                <NusaFullBodyFigure pose={activePose} className="mascot-stage-svg" />
                <span className="mascot-pose-pill">{activePoseLabel}</span>
              </div>

              <div className="mascot-speech-bubble">
                {activeTab === 'page' && (
                  <>
                    <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--brand-primary)' }}>
                      {pageGuide.heading} •{' '}
                      {t(lang, 'mascotStepOf', {
                        cur: stepIndex + 1,
                        total: pageGuide.steps.length,
                      })}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.94rem', margin: '0.15rem 0 0.25rem' }}>
                      {currentStep.title}
                    </div>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {currentStep.body}
                    </p>
                  </>
                )}

                {activeTab === 'qa' && (
                  <>
                    <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--brand-primary)' }}>
                      {t(lang, 'mascotTabQa').toUpperCase()}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.92rem', margin: '0.15rem 0 0.25rem' }}>
                      {selectedQa.question}
                    </div>
                    <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                      {selectedQa.answer}
                    </p>
                  </>
                )}

                {activeTab === 'tour' && (
                  <>
                    <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--brand-primary)' }}>
                      {t(lang, 'mascotTabTour').toUpperCase()} ({tourIndex + 1} /{' '}
                      {activeTourStops.length})
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.94rem', margin: '0.15rem 0 0.25rem' }}>
                      {currentTour.title}
                    </div>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {currentTour.explanation}
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Interactive Controls per Tab */}
            {activeTab === 'page' && (
              <div className="row-between">
                <div className="chip-row">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={stepIndex === 0}
                    onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    {t(lang, 'mascotPrevBtn')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={stepIndex >= pageGuide.steps.length - 1}
                    onClick={() =>
                      setStepIndex((i) => Math.min(pageGuide.steps.length - 1, i + 1))
                    }
                  >
                    {t(lang, 'mascotNextBtn')}
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  className="icon-btn"
                  style={{ minWidth: '38px', minHeight: '38px' }}
                  aria-label={speaking ? t(lang, 'mascotStopSpeak') : t(lang, 'mascotReadAloud')}
                  title={t(lang, 'mascotReadAloud')}
                  onClick={() => handleSpeak(`${currentStep.title}. ${currentStep.body}`)}
                >
                  {speaking ? (
                    <VolumeX size={15} aria-hidden="true" />
                  ) : (
                    <Volume2 size={15} aria-hidden="true" />
                  )}
                </button>
              </div>
            )}

            {activeTab === 'qa' && (
              <div className="stack-sm">
                <div className="chip-row mascot-qa-chips">
                  {activeQaTopics.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`filter-chip ${
                        selectedQa.id === item.id ? 'active' : ''
                      }`}
                      style={{
                        fontSize: '0.75rem',
                        minHeight: '32px',
                        padding: '0.2rem 0.55rem',
                        textAlign: 'left',
                      }}
                      onClick={() => setSelectedQaId(item.id)}
                    >
                      {item.question}
                    </button>
                  ))}
                </div>

                <div className="row-between">
                  {selectedQa.route && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => navigate(selectedQa.route!)}
                    >
                      {selectedQa.routeLabel}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleSpeak(selectedQa.answer)}
                  >
                    <Volume2 size={14} aria-hidden="true" />
                    {speaking ? t(lang, 'mascotStopSpeak') : t(lang, 'mascotReadAloud')}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'tour' && (
              <div className="row-between">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={tourIndex === 0}
                  onClick={() => handleTourStep(tourIndex - 1)}
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  {t(lang, 'mascotPrevTourBtn')}
                </button>
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  onClick={() =>
                    tourIndex < activeTourStops.length - 1
                      ? handleTourStep(tourIndex + 1)
                      : handleTourStep(0)
                  }
                >
                  {tourIndex < activeTourStops.length - 1
                    ? t(lang, 'mascotNextTourBtn')
                    : tr(lang, {
                        id: 'Ulangi dari Awal',
                        en: 'Restart Tour',
                        ja: '最初からやり直す',
                        zh: '重新开始导览',
                        ko: '처음부터 다시',
                        fr: 'Recommencer',
                      })}
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Larger Full-Body Floating Launcher */}
      <div className="mascot-launcher-row">
        {!isOpen && !bubbleDismissed && (
          <div className="mascot-teaser">
            <button
              type="button"
              onClick={() => {
                setIdlePoseIdx((idx) => idx + 1);
                setIsOpen(true);
              }}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                font: 'inherit',
                fontSize: '0.82rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <Sparkles
                size={13}
                color="#b45309"
                style={{ display: 'inline', marginRight: '0.25rem' }}
                aria-hidden="true"
              />
              {pageGuide.teaser}
            </button>
            <button
              type="button"
              aria-label={t(lang, 'langCloseBtn')}
              onClick={() => setBubbleDismissed(true)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '0.15rem',
                lineHeight: 1,
              }}
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
        )}

        <button
          type="button"
          className="mascot-fab-fullbody"
          aria-expanded={isOpen}
          aria-label={tr(lang, {
            id: 'Buka pemandu maskot interaktif Nusa',
            en: 'Open Nusa interactive mascot guide',
            ja: 'Nusa対話ガイドを開く',
            zh: '打开Nusa互动向导',
            ko: 'Nusa 인터랙티브 가이드 열기',
            fr: 'Ouvrir le guide mascotte Nusa',
          })}
          onClick={() => {
            setIdlePoseIdx((idx) => idx + 1);
            setIsOpen((v) => !v);
          }}
        >
          <NusaFullBodyFigure pose={activePose} className="mascot-fab-svg" />
          <span className="mascot-fab-badge">
            <MessageCircleQuestion size={12} aria-hidden="true" />
            {t(lang, 'mascotTabQa')}
          </span>
        </button>
      </div>
    </div>
  );
};
