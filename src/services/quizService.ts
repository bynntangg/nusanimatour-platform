import type {
  Destination,
  DestinationEducationBrief,
  DestinationQuizQuestion,
  LeaderboardEntry,
  RegionId,
} from '../types/models';
import { calculateLevelInfo } from './progressionService';
import { LEVEL_THRESHOLDS } from './dataService';

const DEMOGRAPHY_BY_REGION: Record<RegionId, string> = {
  sumatera:
    'Masyarakat majemuk Sumatera menjaga tradisi kekerabatan adat (seperti Batak, Minangkabau, Melayu, & Aceh) dengan mata pencaharian perikanan danau, agrowisata, serta kerajinan tenun lokal.',
  jawa:
    'Kawasan padat budaya di Jawa memadukan kearifan masyarakat agraris, kerajinan batik-ukir, tradisi keraton, dan pelestari situs purbakala lintas generasi.',
  kalimantan:
    'Komunitas Dayak, Banjar, & Kutai di Kalimantan hidup berdampingan dengan ekosistem sungai besar dan hutan tropis lewat perdagangan perahu klotok, konservasi, dan anyaman.',
  sulawesi:
    'Masyarakat bahari Bugis-Makassar, Minahasa, & adat Toraja terkenal akan tradisi perahu Phinisi, rumah adat Tongkonan, dan tata kelola wisata bahari serta perbukitan.',
  'bali-nusa-tenggara':
    'Penduduk Bali dan Kepulauan Nusa Tenggara memelihara filosofi keselarasan alam (Subak, desa adat, serta tenun ikat Sabu-Sasak-Flores) yang menopang ekowisata kelas dunia.',
  'maluku-papua':
    'Masyarakat adat Maluku dan Papua (termasuk suku-suku pesisir Raja Ampat, Lembah Baliem, & Banda) menjaga hukum adat laut Sasi dan keanekaragaman hayati terumbu karang terkaya di bumi.',
};

const CURATED_DEMOGRAPHY: Record<string, string> = {
  'danau-toba':
    'Dihuni mayoritas masyarakat Batak Toba di kawasan Parapat hingga Pulau Samosir yang menjaga budaya Rumah Bolon, kain ulos, serta ekowisata danau.',
  'candi-borobudur':
    'Masyarakat agraris Magelang dan desa wisata sekitar candi memelihara tradisi seni pahat batu, gerabah Kasongan-Borobudur, serta festival budaya Waisak.',
  'raja-ampat':
    'Dihuni masyarakat adat Papua pesisir yang menerapkan sistem konservasi adat "Sasi" untuk menjaga keberlanjutan ikan karang serta ekowisata bahari.',
  'taman-nasional-komodo':
    'Masyarakat pesisir Labuan Bajo dan warga asli Pulau Komodo-Rinca (suku Ata Modo) hidup harmonis menjaga habitat purba komodo serta pelayaran pinisi.',
  'tana-toraja':
    'Masyarakat adat Toraja bermukim di desa perbukitan berarsitektur Tongkonan dengan tradisi ukiran kayu, tenun khas, dan upacara adat Rambu Solo.',
  'pura-luhur-uluwatu':
    'Masyarakat desa adat Pecatu di semenanjung Bukit Bali menjaga pura karang leluhur, kesenian Tari Kecak kolektif warga, dan tata adat pesisir.',
  bromo:
    'Suku Tengger mendiami lereng kaldera Tengger-Bromo sebagai petani dataran tinggi dan penjaga tradisi tahunan Yadnya Kasada.',
};

export function getDestinationEducationBrief(
  dest: Destination,
): DestinationEducationBrief {
  const demo =
    CURATED_DEMOGRAPHY[dest.slug] ??
    `${DEMOGRAPHY_BY_REGION[dest.regionId]} Berlokasi di wilayah administratif ${dest.province}.`;

  return {
    historyPoint: dest.history,
    demographyPoint: demo,
    infoPoint: `${dest.bestTime} ${dest.accessTips}`,
  };
}

function buildUniqueOptions(
  target: string,
  candidates: string[],
  forbiddenSet: Set<string>,
  shiftSeed: number,
  fallbacks: string[],
): { options: string[]; correctIndex: number } {
  const seen = new Set<string>([target.toLowerCase()]);
  const distractors: string[] = [];

  for (const item of [...candidates, ...fallbacks]) {
    if (distractors.length >= 3) break;
    const clean = item.trim();
    const lower = clean.toLowerCase();
    if (!clean || seen.has(lower) || forbiddenSet.has(lower)) continue;
    seen.add(lower);
    distractors.push(clean);
  }

  const raw = [target, ...distractors];
  const shift = Math.abs(shiftSeed) % raw.length;
  const rotated = [...raw.slice(shift), ...raw.slice(0, shift)];
  return { options: rotated, correctIndex: rotated.indexOf(target) };
}

function getTimezoneLabel(dest: Destination): string {
  const p = dest.province.toLowerCase();
  if (
    dest.regionId === 'maluku-papua' ||
    p.includes('maluku') ||
    p.includes('papua')
  ) {
    return 'WIT (UTC+9)';
  }
  if (
    dest.regionId === 'sulawesi' ||
    dest.regionId === 'bali-nusa-tenggara' ||
    p.includes('kalimantan timur') ||
    p.includes('kalimantan selatan')
  ) {
    return 'WITA (UTC+8)';
  }
  return 'WIB (UTC+7)';
}

export function getDestinationQuiz(
  dest: Destination,
  allDestinations: Destination[],
): DestinationQuizQuestion[] {
  const brief = getDestinationEducationBrief(dest);
  const others = allDestinations.filter((d) => d.slug !== dest.slug);

  // Rotate comparison destinations deterministically per dest.id so distractors stay varied across destinations
  const offset = dest.id % Math.max(1, others.length);
  const rotatedOthers = [...others.slice(offset), ...others.slice(0, offset)];

  // Q1: Provinsi / lokasi geografis
  const destProvLower = dest.province.toLowerCase();
  const q1 = buildUniqueOptions(
    dest.province,
    rotatedOthers
      .filter((d) => {
        const pLower = d.province.toLowerCase();
        return !pLower.includes(destProvLower) && !destProvLower.includes(pLower);
      })
      .map((d) => d.province),
    new Set([destProvLower]),
    dest.id,
    ['DI Yogyakarta', 'Lampung', 'Gorontalo'],
  );

  // Q2: Sejarah / daya tarik ikonik utama (highlight[0])
  const q2Target = dest.highlights[0] ?? dest.name;
  const destHighlightSet = new Set(dest.highlights.map((h) => h.toLowerCase()));
  const q2 = buildUniqueOptions(
    q2Target,
    rotatedOthers.map((d) => d.highlights[0] ?? ''),
    destHighlightSet,
    dest.id + 1,
    ['Puncak Pegunungan Karst', 'Cagar Alam Pesisir Tropis', 'Situs Megalitikum Kuno'],
  );

  // Q3: Demografi & wilayah kepulauan
  const q3 = buildUniqueOptions(
    dest.region,
    Array.from(new Set(allDestinations.map((d) => d.region))),
    new Set([dest.region.toLowerCase()]),
    dest.id + 2,
    ['Sumatera', 'Jawa', 'Kalimantan', 'Sulawesi'],
  );

  // Q4: Kategori wisata utama
  const q4Target = dest.category.join(' & ');
  const q4 = buildUniqueOptions(
    q4Target,
    rotatedOthers.map((d) => d.category.join(' & ')),
    new Set([q4Target.toLowerCase()]),
    dest.id + 3,
    ['Kuliner & Kota Tua', 'Agrowisata & Perkebunan', 'Geowisata & Gua'],
  );

  // Q5: Aktivitas wisata unggulan pertama
  const q5Target = dest.activities[0] ?? `Menjelajahi panorama ${dest.name}`;
  const destActivitySet = new Set(dest.activities.map((a) => a.toLowerCase()));
  const q5 = buildUniqueOptions(
    q5Target,
    rotatedOthers.flatMap((d) => d.activities),
    destActivitySet,
    dest.id + 1,
    [
      'Tur museum geologi kota metropolitan',
      'Berbelanja di pusat grosir tekstil modern',
      'Bermain wahana taman hiburan dalam ruangan',
    ],
  );

  // Q6: Daya tarik / keunggulan khas kedua (highlight[1])
  const q6Target = dest.highlights[1] ?? dest.highlights[0] ?? dest.summary;
  const q6 = buildUniqueOptions(
    q6Target,
    rotatedOthers.map((d) => d.highlights[1] ?? d.highlights[0] ?? ''),
    destHighlightSet,
    dest.id + 2,
    ['Terowongan Bawah Tanah Era Industri', 'Taman Botani Gurun Pasir', 'Pelabuhan Kontainer Internasional'],
  );

  // Q7: Rekomendasi waktu terbaik berkunjung
  const q7 = buildUniqueOptions(
    dest.bestTime,
    rotatedOthers.map((d) => d.bestTime),
    new Set([dest.bestTime.toLowerCase()]),
    dest.id + 3,
    [
      'Dini hari pada musim salju Januari',
      'Tengah malam saat badai angin barat puncak',
      'Pukul 23:00–02:00 WIT pada bulan Februari',
    ],
  );

  // Q8: Aktivitas wisata kedua di lokasi
  const q8Target = dest.activities[1] ?? dest.activities[0] ?? `Menikmati wisata edukasi ${dest.name}`;
  const q8 = buildUniqueOptions(
    q8Target,
    rotatedOthers.map((d) => d.activities[1] ?? d.activities[0] ?? ''),
    destActivitySet,
    dest.id,
    [
      'Wisata simulasi kereta cepat antarkota',
      'Mengikuti balap perahu mesin cepat di sungai kota',
      'Tur observasi pabrik elektronik lokal',
    ],
  );

  // Q9: Fasilitas pendukung wisatawan
  const q9Target = dest.facilities[0] ?? 'Pusat informasi wisata';
  const destFacilitySet = new Set(dest.facilities.map((f) => f.toLowerCase()));
  const q9 = buildUniqueOptions(
    q9Target,
    rotatedOthers.flatMap((d) => d.facilities),
    destFacilitySet,
    dest.id + 1,
    [
      'Stasiun kereta magnetik bawah laut',
      'Landasan pacu pesawat kargo berat',
      'Arena ski es dalam ruangan',
    ],
  );

  // Q10: Posisi geografis (Lintang + Zona Waktu Indonesia)
  const hemi = dest.latitude >= 0 ? 'Belahan Utara (LU)' : 'Belahan Selatan (LS)';
  const tz = getTimezoneLabel(dest);
  const q10Target = `${hemi} • Zona ${tz}`;
  const allGeoCombos = [
    'Belahan Utara (LU) • Zona WIB (UTC+7)',
    'Belahan Selatan (LS) • Zona WIB (UTC+7)',
    'Belahan Utara (LU) • Zona WITA (UTC+8)',
    'Belahan Selatan (LS) • Zona WITA (UTC+8)',
    'Belahan Utara (LU) • Zona WIT (UTC+9)',
    'Belahan Selatan (LS) • Zona WIT (UTC+9)',
  ];
  const q10 = buildUniqueOptions(
    q10Target,
    allGeoCombos,
    new Set([q10Target.toLowerCase()]),
    dest.id + 2,
    allGeoCombos,
  );

  return [
    {
      id: `${dest.slug}-q1`,
      topic: 'Informasi',
      question: `Setelah memindai QR ${dest.name}, berada di provinsi manakah kawasan wisata ini?`,
      options: q1.options,
      correctIndex: q1.correctIndex,
      explanation: `${dest.name} terletak di provinsi ${dest.province}. ${dest.accessTips}`,
    },
    {
      id: `${dest.slug}-q2`,
      topic: 'Sejarah',
      question: `Manakah daya tarik ikonik dan catatan utama di ${dest.name}?`,
      options: q2.options,
      correctIndex: q2.correctIndex,
      explanation: `${brief.historyPoint}`,
    },
    {
      id: `${dest.slug}-q3`,
      topic: 'Demografi',
      question: `${dest.name} beserta masyarakat adat pendukungnya termasuk dalam gugus wilayah Indonesia mana?`,
      options: q3.options,
      correctIndex: q3.correctIndex,
      explanation: `${brief.demographyPoint}`,
    },
    {
      id: `${dest.slug}-q4`,
      topic: 'Kategori',
      question: `Klasifikasi jenis wisata manakah yang paling menggambarkan karakter ${dest.name}?`,
      options: q4.options,
      correctIndex: q4.correctIndex,
      explanation: `${dest.name} dikenal melalui pengalaman ${q4Target} dengan kisah budaya dan alamnya.`,
    },
    {
      id: `${dest.slug}-q5`,
      topic: 'Aktivitas',
      question: `Aktivitas utama manakah yang direkomendasikan saat berkunjung ke ${dest.name}?`,
      options: q5.options,
      correctIndex: q5.correctIndex,
      explanation: `Di ${dest.name}, wisatawan dapat menikmati ${q5Target.toLowerCase()} secara langsung.`,
    },
    {
      id: `${dest.slug}-q6`,
      topic: 'Pesona Unik',
      question: `Selain ikon utamanya, sorotan khas lain yang dimiliki ${dest.name} adalah...`,
      options: q6.options,
      correctIndex: q6.correctIndex,
      explanation: `${q6Target} menjadi salah satu pesona unggulan di kawasan ${dest.name}.`,
    },
    {
      id: `${dest.slug}-q7`,
      topic: 'Waktu Kunjungan',
      question: `Kapan rekomendasi waktu terbaik untuk mengunjungi ${dest.name}?`,
      options: q7.options,
      correctIndex: q7.correctIndex,
      explanation: `Panduan kunjungan ${dest.name}: ${dest.bestTime}`,
    },
    {
      id: `${dest.slug}-q8`,
      topic: 'Eksplorasi',
      question: `Kegiatan lanjutan apa lagi yang tersedia bagi wisatawan di ${dest.name}?`,
      options: q8.options,
      correctIndex: q8.correctIndex,
      explanation: `Selain aktivitas pembuka, pengunjung juga banyak melakukan ${q8Target.toLowerCase()}.`,
    },
    {
      id: `${dest.slug}-q9`,
      topic: 'Fasilitas',
      question: `Manakah fasilitas pendukung wisatawan yang tersedia di kawasan ${dest.name}?`,
      options: q9.options,
      correctIndex: q9.correctIndex,
      explanation: `Kawasan ${dest.name} menyediakan ${dest.facilities.join(', ')}. ${dest.accessibility.wheelchairInfo}`,
    },
    {
      id: `${dest.slug}-q10`,
      topic: 'Geografi',
      question: `Berdasarkan koordinat (${dest.latitude.toFixed(2)}, ${dest.longitude.toFixed(2)}), di posisi geografis & zona waktu mana ${dest.name} berada?`,
      options: q10.options,
      correctIndex: q10.correctIndex,
      explanation: `${dest.name} (${dest.province}) terletak pada ${q10Target} yang dapat diverifikasi melalui peta navigasi.`,
    },
  ];
}

const PEER_EXPLORERS: Omit<LeaderboardEntry, 'isCurrentUser'>[] = [
  {
    id: 'peer-1',
    name: 'Nadia Nusantara',
    characterId: 'sari-pesona',
    level: 5,
    xp: 1240,
    medals: 6,
    exploredCount: 16,
  },
  {
    id: 'peer-2',
    name: 'Rafi Cakrawala',
    characterId: 'bima-garuda',
    level: 4,
    xp: 890,
    medals: 5,
    exploredCount: 11,
  },
  {
    id: 'peer-3',
    name: 'Laras Budaya',
    characterId: 'raka-pusaka',
    level: 3,
    xp: 560,
    medals: 3,
    exploredCount: 8,
  },
  {
    id: 'peer-4',
    name: 'Tegar Samudra',
    characterId: 'nakhoda-samudra',
    level: 2,
    xp: 310,
    medals: 2,
    exploredCount: 5,
  },
  {
    id: 'peer-5',
    name: 'Alya Rimba',
    characterId: 'kirana-rimba',
    level: 1,
    xp: 120,
    medals: 1,
    exploredCount: 2,
  },
];

export function computeExplorerLeaderboard(params: {
  userId: string;
  userName: string;
  characterId: string;
  xp: number;
  medals: number;
  exploredCount: number;
}): {
  entries: LeaderboardEntry[];
  userRank: number;
} {
  const userLevel = calculateLevelInfo(params.xp, LEVEL_THRESHOLDS).level;
  const currentUserEntry: LeaderboardEntry = {
    id: params.userId,
    name: params.userName,
    characterId: params.characterId,
    level: userLevel,
    xp: params.xp,
    medals: params.medals,
    exploredCount: params.exploredCount,
    isCurrentUser: true,
  };

  const merged: LeaderboardEntry[] = ([...PEER_EXPLORERS, currentUserEntry] as LeaderboardEntry[]).sort(
    (a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      if (b.medals !== a.medals) return b.medals - a.medals;
      return Number(Boolean(b.isCurrentUser)) - Number(Boolean(a.isCurrentUser));
    },
  );

  const userRank = merged.findIndex((e) => e.isCurrentUser) + 1;
  return { entries: merged, userRank };
}
