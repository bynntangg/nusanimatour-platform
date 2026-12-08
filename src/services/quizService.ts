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

export function getDestinationQuiz(
  dest: Destination,
  allDestinations: Destination[],
): DestinationQuizQuestion[] {
  const brief = getDestinationEducationBrief(dest);

  // Q1: Provinsi / lokasi geografis (hindari tumpang tindih nama provinsi ganda sebagai pengecoh)
  const destProvLower = dest.province.toLowerCase();
  const otherProvinces = Array.from(
    new Set(
      allDestinations
        .filter((d) => {
          const pLower = d.province.toLowerCase();
          return (
            pLower !== destProvLower &&
            !pLower.includes(destProvLower) &&
            !destProvLower.includes(pLower)
          );
        })
        .map((d) => d.province),
    ),
  ).slice(0, 3);
  const q1Options = [dest.province, ...otherProvinces];
  const q1Shift = dest.id % q1Options.length;
  const q1Rotated = [
    ...q1Options.slice(q1Shift),
    ...q1Options.slice(0, q1Shift),
  ];

  // Q2: Sejarah / daya tarik ikonik
  const otherHighlight = allDestinations
    .filter((d) => d.slug !== dest.slug && d.highlights.length > 0)
    .slice(0, 3)
    .map((d) => d.highlights[0]);
  const q2Target = dest.highlights[0] ?? dest.name;
  const q2Raw = [q2Target, ...otherHighlight];
  const q2Shift = (dest.id + 1) % q2Raw.length;
  const q2Rotated = [...q2Raw.slice(q2Shift), ...q2Raw.slice(0, q2Shift)];

  // Q3: Demografi & wilayah kepulauan
  const regionNames = Array.from(
    new Set(
      allDestinations
        .filter((d) => d.region !== dest.region)
        .map((d) => d.region),
    ),
  ).slice(0, 3);
  const q3Raw = [dest.region, ...regionNames];
  const q3Shift = (dest.id + 2) % q3Raw.length;
  const q3Rotated = [...q3Raw.slice(q3Shift), ...q3Raw.slice(0, q3Shift)];

  return [
    {
      id: `${dest.slug}-q1`,
      topic: 'Informasi',
      question: `Setelah memindai QR ${dest.name}, berada di provinsi manakah kawasan wisata ini?`,
      options: q1Rotated,
      correctIndex: q1Rotated.indexOf(dest.province),
      explanation: `${dest.name} terletak di provinsi ${dest.province}. ${dest.accessTips}`,
    },
    {
      id: `${dest.slug}-q2`,
      topic: 'Sejarah',
      question: `Manakah daya tarik ikonik dan catatan sejarah utama di ${dest.name}?`,
      options: q2Rotated,
      correctIndex: q2Rotated.indexOf(q2Target),
      explanation: `${brief.historyPoint}`,
    },
    {
      id: `${dest.slug}-q3`,
      topic: 'Demografi',
      question: `${dest.name} beserta masyarakat adat pendukungnya termasuk dalam gugus wilayah Indonesia mana?`,
      options: q3Rotated,
      correctIndex: q3Rotated.indexOf(dest.region),
      explanation: `${brief.demographyPoint}`,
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
