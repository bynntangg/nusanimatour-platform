import type {
  Destination,
  DestinationEducationBrief,
  DestinationQuizQuestion,
  LanguageCode,
  LeaderboardEntry,
  RegionId,
} from '../types/models';
import { calculateLevelInfo } from './progressionService';
import { LEVEL_THRESHOLDS } from './dataService';
import { getLocalizedDemography, localizeDestination } from './contentI18n';
import { translateCategory } from './i18n';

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
  language: LanguageCode = 'id',
): DestinationEducationBrief {
  const loc = localizeDestination(dest, language);
  const idDemo =
    CURATED_DEMOGRAPHY[dest.slug] ??
    `${DEMOGRAPHY_BY_REGION[dest.regionId]} Berlokasi di wilayah administratif ${dest.province}.`;
  const demo = getLocalizedDemography(dest, language, idDemo);

  return {
    historyPoint: loc.history,
    demographyPoint: demo,
    infoPoint: `${loc.bestTime} ${loc.accessTips}`,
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

function formatHemiLabel(isNorth: boolean, language: LanguageCode): string {
  const table: Record<LanguageCode, [string, string]> = {
    id: ['Belahan Utara (LU)', 'Belahan Selatan (LS)'],
    en: ['Northern Hemisphere (N)', 'Southern Hemisphere (S)'],
    ja: ['北半球 (北緯)', '南半球 (南緯)'],
    zh: ['北半球 (北纬)', '南半球 (南纬)'],
    ko: ['북반구 (북위)', '남반구 (남위)'],
    fr: ['Hémisphère Nord (N)', 'Hémisphère Sud (S)'],
  };
  return (table[language] ?? table.id)[isNorth ? 0 : 1];
}

function formatZonePrefix(tz: string, language: LanguageCode): string {
  const zoneWord: Record<LanguageCode, string> = {
    id: 'Zona',
    en: 'Zone',
    ja: '時間帯',
    zh: '时区',
    ko: '시간대',
    fr: 'Fuseau',
  };
  return `${zoneWord[language] ?? zoneWord.id} ${tz}`;
}

export function getDestinationQuiz(
  dest: Destination,
  allDestinations: Destination[],
  language: LanguageCode = 'id',
): DestinationQuizQuestion[] {
  const loc = localizeDestination(dest, language);
  const brief = getDestinationEducationBrief(dest, language);
  const others = allDestinations.filter((d) => d.slug !== dest.slug);

  // Rotate comparison destinations deterministically per dest.id so distractors stay varied across destinations
  const offset = dest.id % Math.max(1, others.length);
  const rotatedOthers = [...others.slice(offset), ...others.slice(0, offset)].map((d) =>
    localizeDestination(d, language),
  );
  const locAll = allDestinations.map((d) => localizeDestination(d, language));

  // Q1: Provinsi / lokasi geografis
  const destProvLower = loc.province.toLowerCase();
  const q1Fallbacks: Record<LanguageCode, string[]> = {
    id: ['DI Yogyakarta', 'Lampung', 'Gorontalo'],
    en: ['Yogyakarta Special Region', 'Lampung', 'Gorontalo'],
    ja: ['ジョグジャカルタ特別州', 'ランプン州', 'ゴロンタロ州'],
    zh: ['日惹特区', '楠榜省', '哥伦打洛省'],
    ko: ['욕야카르타 특별주', '람풍주', '고론탈로주'],
    fr: ['Région de Yogyakarta', 'Lampung', 'Gorontalo'],
  };
  const q1 = buildUniqueOptions(
    loc.province,
    rotatedOthers
      .filter((d) => {
        const pLower = d.province.toLowerCase();
        return !pLower.includes(destProvLower) && !destProvLower.includes(pLower);
      })
      .map((d) => d.province),
    new Set([destProvLower]),
    dest.id,
    q1Fallbacks[language] ?? q1Fallbacks.id,
  );

  // Q2: Sejarah / daya tarik ikonik utama (highlight[0])
  const q2Target = loc.highlights[0] ?? loc.name;
  const destHighlightSet = new Set(loc.highlights.map((h) => h.toLowerCase()));
  const q2Fallbacks: Record<LanguageCode, string[]> = {
    id: ['Puncak Pegunungan Karst', 'Cagar Alam Pesisir Tropis', 'Situs Megalitikum Kuno'],
    en: ['Highland Karst Ridges', 'Tropical Coastal Reserve', 'Ancient Megalithic Field'],
    ja: ['高地カルスト岩山群', '熱帯沿岸自然保護区', '古代巨石遺跡群'],
    zh: ['高地喀斯特峰林', '热带滨海自然保护区', '远古巨石遗址群'],
    ko: ['고지대 카르스트 봉우리', '열대 해안 자연보호구역', '고대 거석 유적'],
    fr: ['Crêtes Karstiques d’Altitude', 'Réserve Côtière Tropicale', 'Site Mégalithique Ancien'],
  };
  const q2 = buildUniqueOptions(
    q2Target,
    rotatedOthers.map((d) => d.highlights[0] ?? ''),
    destHighlightSet,
    dest.id + 1,
    q2Fallbacks[language] ?? q2Fallbacks.id,
  );

  // Q3: Demografi & wilayah kepulauan
  const q3Fallbacks: Record<LanguageCode, string[]> = {
    id: ['Sumatera', 'Jawa', 'Kalimantan', 'Sulawesi'],
    en: ['Sumatra', 'Java', 'Kalimantan', 'Sulawesi'],
    ja: ['スマトラ島', 'ジャワ島', 'カリマンタン', 'スラウェシ島'],
    zh: ['苏门答腊', '爪哇岛', '加里曼丹', '苏拉威西'],
    ko: ['수마트라', '자바', '칼리만탄', '술라웨시'],
    fr: ['Sumatra', 'Java', 'Kalimantan', 'Sulawesi'],
  };
  const q3 = buildUniqueOptions(
    loc.region,
    Array.from(new Set(locAll.map((d) => d.region))),
    new Set([loc.region.toLowerCase()]),
    dest.id + 2,
    q3Fallbacks[language] ?? q3Fallbacks.id,
  );

  // Q4: Kategori wisata utama
  const formatCats = (cats: string[]) =>
    cats.map((c) => translateCategory(language, c)).join(' & ');
  const q4Target = formatCats(loc.category);
  const q4Fallbacks: Record<LanguageCode, string[]> = {
    id: ['Kuliner & Kota Tua', 'Agrowisata & Perkebunan', 'Geowisata & Gua'],
    en: ['Culinary & Heritage Town', 'Agritourism & Tea Estates', 'Geotourism & Caves'],
    ja: ['美食 & 旧市街', 'アグリツーリズム & 茶園', 'ジオツーリズム & 鍾乳洞'],
    zh: ['美食与老城区', '农庄与茶园风光', '地质与溶洞探秘'],
    ko: ['미식 & 구시가지', '농촌 체험 & 차밭', '지질 관광 & 동굴'],
    fr: ['Gastronomie & Vieille Ville', 'Agritourisme & Plantations', 'Géotourisme & Grottes'],
  };
  const q4 = buildUniqueOptions(
    q4Target,
    rotatedOthers.map((d) => formatCats(d.category)),
    new Set([q4Target.toLowerCase()]),
    dest.id + 3,
    q4Fallbacks[language] ?? q4Fallbacks.id,
  );

  // Q5: Aktivitas wisata unggulan pertama
  const defaultAct1: Record<LanguageCode, string> = {
    id: `Menjelajahi panorama ${loc.name}`,
    en: `Exploring scenic views of ${loc.name}`,
    ja: `${loc.name}の絶景散策`,
    zh: `游览${loc.name}全景风光`,
    ko: `${loc.name} 파노라마 탐방`,
    fr: `Découvrir les panoramas de ${loc.name}`,
  };
  const q5Target = loc.activities[0] ?? defaultAct1[language];
  const destActivitySet = new Set(loc.activities.map((a) => a.toLowerCase()));
  const q5Fallbacks: Record<LanguageCode, string[]> = {
    id: [
      'Tur museum geologi kota metropolitan',
      'Berbelanja di pusat grosir tekstil modern',
      'Bermain wahana taman hiburan dalam ruangan',
    ],
    en: [
      'Touring a metropolitan city industrial depot',
      'Shopping inside a suburban wholesale electronics hub',
      'Visiting an indoor ice skating mall complex',
    ],
    ja: [
      '大都市工業港の近代倉庫見学ツアー',
      '郊外の大型電器卸売市場での買い物',
      '屋内ショッピングモール内のスケート場体験',
    ],
    zh: [
      '参观大都会现代工业物流园区',
      '在城郊大型批发商场选购电子产品',
      '前往室内购物中心体验人工滑冰场',
    ],
    ko: [
      '대도시 산업 물류 센터 견학 투어',
      '교외 대형 도매 전자상가 쇼핑',
      '실내 복합 쇼핑몰 아이스링크 체험',
    ],
    fr: [
      'Visiter un entrepôt logistique métropolitain',
      'Faire du shopping dans un marché de gros moderne',
      'Patiner dans un complexe commercial couvert',
    ],
  };
  const q5 = buildUniqueOptions(
    q5Target,
    rotatedOthers.flatMap((d) => d.activities),
    destActivitySet,
    dest.id + 1,
    q5Fallbacks[language] ?? q5Fallbacks.id,
  );

  // Q6: Daya tarik / keunggulan khas kedua (highlight[1])
  const q6Target = loc.highlights[1] ?? loc.highlights[0] ?? loc.summary;
  const q6Fallbacks: Record<LanguageCode, string[]> = {
    id: ['Terowongan Bawah Tanah Era Industri', 'Taman Botani Gurun Pasir', 'Pelabuhan Kontainer Internasional'],
    en: ['Subterranean Industrial Rail Tunnel', 'Arid Sand-Dune Botanical Dome', 'Automated International Container Terminal'],
    ja: ['近代産業時代の地下トンネル網', '砂漠植物ドーム施設', '国際コンテナ物流ターミナル'],
    zh: ['现代工业地下铁路隧道', '沙漠植物温室穹顶', '国际自动化集装箱码头'],
    ko: ['산업화 시대 지하 물류 터널', '사막 식물원 돔 온실', '국제 대형 컨테이너 부두'],
    fr: ['Tunnel Ferroviaire Industriel Souterrain', 'Dôme Botanique Désertique', 'Terminal à Conteneurs Automatisé'],
  };
  const q6 = buildUniqueOptions(
    q6Target,
    rotatedOthers.map((d) => d.highlights[1] ?? d.highlights[0] ?? ''),
    destHighlightSet,
    dest.id + 2,
    q6Fallbacks[language] ?? q6Fallbacks.id,
  );

  // Q7: Rekomendasi waktu terbaik berkunjung
  const q7Fallbacks: Record<LanguageCode, string[]> = {
    id: [
      'Dini hari pada musim salju Januari',
      'Tengah malam saat badai angin barat puncak',
      'Pukul 23:00–02:00 WIT pada bulan Februari',
    ],
    en: [
      'Pre-dawn during sub-zero January snowfall',
      'Midnight at peak monsoon storm gusts',
      '00:00–03:00 AM amidst heavy tropical squalls',
    ],
    ja: [
      '1月の氷点下大雪となる未明の時間帯',
      'モンスーン暴風雨が直撃する真夜中',
      '豪雨と強風が重なる2月の深夜0時〜3時',
    ],
    zh: [
      '一月冰点降雪最猛烈的凌晨时段',
      '季风暴风骤雨正劲的深夜子时',
      '二月暴雨雷鸣交加的午夜零点至三点',
    ],
    ko: [
      '1월 영하의 눈보라가 몰아치는 새벽',
      '거센 몬순 폭풍우가 부는 한밤중',
      '호우가 집중되는 2월 자정~새벽 3시',
    ],
    fr: [
      'À l’aube durant des chutes de neige en janvier',
      'À minuit au cœur des tempêtes de mousson',
      'Entre minuit et 3 h par fortes rafales nocturnes',
    ],
  };
  const q7 = buildUniqueOptions(
    loc.bestTime,
    rotatedOthers.map((d) => d.bestTime),
    new Set([loc.bestTime.toLowerCase()]),
    dest.id + 3,
    q7Fallbacks[language] ?? q7Fallbacks.id,
  );

  // Q8: Aktivitas wisata kedua di lokasi
  const defaultAct2: Record<LanguageCode, string> = {
    id: `Menikmati wisata edukasi ${loc.name}`,
    en: `Discovering educational stories at ${loc.name}`,
    ja: `${loc.name}の文化・自然学習体験`,
    zh: `体验${loc.name}人文自然科普游`,
    ko: `${loc.name} 문화·생태 체험 즐기기`,
    fr: `Découverte culturelle à ${loc.name}`,
  };
  const q8Target = loc.activities[1] ?? loc.activities[0] ?? defaultAct2[language];
  const q8Fallbacks: Record<LanguageCode, string[]> = {
    id: [
      'Wisata simulasi kereta cepat antarkota',
      'Mengikuti balap perahu mesin cepat di sungai kota',
      'Tur observasi pabrik elektronik lokal',
    ],
    en: [
      'High-speed bullet train driving simulator tour',
      'Powerboat drag racing along an urban canal',
      'Microchip cleanroom factory observation walk',
    ],
    ja: [
      '新幹線運転シミュレーター見学体験',
      '都心運河での高速モーターボート競技',
      '半導体工場のクリーンルーム視察',
    ],
    zh: [
      '体验高速铁路驾驶模拟中心',
      '参加城市内河竞速机动艇比赛',
      '参观大型汽车自动化装配车间',
    ],
    ko: [
      '고속철도 모의 운전 체험 투어',
      '도심 운하 고속 모터보트 경주 관람',
      '반도체 제조 공장 라인 견학',
    ],
    fr: [
      'Simulateur de conduite de train à grande vitesse',
      'Course de hors-bords motorisés sur canal urbain',
      'Visite d’une usine d’assemblage électronique',
    ],
  };
  const q8 = buildUniqueOptions(
    q8Target,
    rotatedOthers.map((d) => d.activities[1] ?? d.activities[0] ?? ''),
    destActivitySet,
    dest.id,
    q8Fallbacks[language] ?? q8Fallbacks.id,
  );

  // Q9: Fasilitas pendukung wisatawan
  const defaultFacility: Record<LanguageCode, string> = {
    id: 'Pusat informasi wisata',
    en: 'Visitor information center',
    ja: '観光案内インフォメーションセンター',
    zh: '景区游客咨询服务中心',
    ko: '관광 안내 인포메이션 센터',
    fr: 'Centre d’information touristique',
  };
  const q9Target = loc.facilities[0] ?? defaultFacility[language];
  const destFacilitySet = new Set(loc.facilities.map((f) => f.toLowerCase()));
  const q9Fallbacks: Record<LanguageCode, string[]> = {
    id: [
      'Stasiun kereta magnetik bawah laut',
      'Landasan pacu pesawat kargo berat',
      'Arena ski es dalam ruangan',
    ],
    en: [
      'Submarine magnetic bullet rail terminal',
      'Heavy-lift jumbo cargo airport runway',
      'Olympic indoor alpine ski dome',
    ],
    ja: [
      '海底リニアモーターカー発着駅',
      '超大型貨物輸送機専用滑走路',
      '屋内大型アルペンスキードーム',
    ],
    zh: [
      '海底磁悬浮高铁枢纽站',
      '大型重型货运飞机跑道',
      '室内高山冰雪滑雪馆',
    ],
    ko: [
      '해저 자기부상 고속열차역',
      '초대형 화물 수송기 전용 활주로',
      '실내 대형 알파인 스키 돔',
    ],
    fr: [
      'Gare ferroviaire magnétique sous-marine',
      'Piste d’atterrissage pour gros-porteurs cargo',
      'Piste de ski alpin couverte',
    ],
  };
  const q9 = buildUniqueOptions(
    q9Target,
    rotatedOthers.flatMap((d) => d.facilities),
    destFacilitySet,
    dest.id + 1,
    q9Fallbacks[language] ?? q9Fallbacks.id,
  );

  // Q10: Posisi geografis (Lintang + Zona Waktu Indonesia)
  const hemi = formatHemiLabel(dest.latitude >= 0, language);
  const tz = getTimezoneLabel(dest);
  const q10Target = `${hemi} • ${formatZonePrefix(tz, language)}`;
  const allGeoCombos = [
    `${formatHemiLabel(true, language)} • ${formatZonePrefix('WIB (UTC+7)', language)}`,
    `${formatHemiLabel(false, language)} • ${formatZonePrefix('WIB (UTC+7)', language)}`,
    `${formatHemiLabel(true, language)} • ${formatZonePrefix('WITA (UTC+8)', language)}`,
    `${formatHemiLabel(false, language)} • ${formatZonePrefix('WITA (UTC+8)', language)}`,
    `${formatHemiLabel(true, language)} • ${formatZonePrefix('WIT (UTC+9)', language)}`,
    `${formatHemiLabel(false, language)} • ${formatZonePrefix('WIT (UTC+9)', language)}`,
  ];
  const q10 = buildUniqueOptions(
    q10Target,
    allGeoCombos,
    new Set([q10Target.toLowerCase()]),
    dest.id + 2,
    allGeoCombos,
  );

  if (language !== 'id') {
    const qCopy: Record<Exclude<LanguageCode, 'id'>, {
      questions: string[];
      explanations: string[];
    }> = {
      en: {
        questions: [
          `After scanning ${loc.name}'s QR code, which province hosts this destination?`,
          `Which iconic landmark or key attraction highlights ${loc.name}?`,
          `Which Indonesian archipelago region embraces ${loc.name} and its local communities?`,
          `Which tourism classification best describes the character of ${loc.name}?`,
          `Which signature activity is recommended when visiting ${loc.name}?`,
          `Beyond its main icon, what other distinctive highlight defines ${loc.name}?`,
          `When is the best recommended season or time to visit ${loc.name}?`,
          `What additional memorable activity awaits travelers at ${loc.name}?`,
          `Which visitor support facility is available at ${loc.name}?`,
          `Based on coordinates (${dest.latitude.toFixed(2)}, ${dest.longitude.toFixed(2)}), where does ${loc.name} sit geographically?`,
        ],
        explanations: [
          `${loc.name} is located in ${loc.province}. ${loc.accessTips}`,
          `${brief.historyPoint}`,
          `${brief.demographyPoint}`,
          `${loc.name} showcases ${q4Target} experiences rooted in living culture and nature.`,
          `At ${loc.name}, travelers can directly enjoy ${q5Target}.`,
          `${q6Target} stands out as one of ${loc.name}’s signature highlights.`,
          `Visit guide for ${loc.name}: ${loc.bestTime}`,
          `Alongside its signature experience, visitors also enjoy ${q8Target}.`,
          `${loc.name} provides ${loc.facilities.join(', ')}. ${loc.accessibility.wheelchairInfo}`,
          `${loc.name} (${loc.province}) lies at ${q10Target}, verifiable via the map navigation coordinates.`,
        ],
      },
      ja: {
        questions: [
          `「${loc.name}」のQRコードをスキャンした後、この観光地はどの州に位置していますか？`,
          `${loc.name}の代表的な象徴・見どころはどれですか？`,
          `${loc.name}とその地域の暮らしはインドネシアのどの地域圏に属しますか？`,
          `${loc.name}の魅力を最もよく表す観光カテゴリーはどれですか？`,
          `${loc.name}を訪れた際におすすめの主な体験アクティビティはどれですか？`,
          `主な見どころに加えて、${loc.name}ならではのもう一つの特徴はどれですか？`,
          `${loc.name}を訪れるベストシーズン・おすすめ時間帯はいつですか？`,
          `${loc.name}で旅行者がさらに楽しめるアクティビティはどれですか？`,
          `${loc.name}周辺に整備されている旅行者向け施設はどれですか？`,
          `緯度経度 (${dest.latitude.toFixed(2)}, ${dest.longitude.toFixed(2)}) に基づく${loc.name}の地理的位置・時間帯は？`,
        ],
        explanations: [
          `${loc.name}は${loc.province}に位置しています。${loc.accessTips}`,
          `${brief.historyPoint}`,
          `${brief.demographyPoint}`,
          `${loc.name}は「${q4Target}」を体現する貴重な観光地です。`,
          `${loc.name}では「${q5Target}」を現地で楽しめます。`,
          `「${q6Target}」は${loc.name}ならではの代表的な魅力の一つです。`,
          `訪問ガイド：${loc.bestTime}`,
          `さらに「${q8Target}」も人気の体験として知られています。`,
          `主な施設：${loc.facilities.join('・')}。${loc.accessibility.wheelchairInfo}`,
          `${loc.name}（${loc.province}）は${q10Target}に位置し、地図ナビから位置確認できます。`,
        ],
      },
      zh: {
        questions: [
          `扫描 ${loc.name} 二维码后可知，该旅游胜地位于印度尼西亚哪个省份？`,
          `下列哪一项属于 ${loc.name} 的核心亮点或标志性景观？`,
          `${loc.name} 与当地社区属于印度尼西亚六大群岛区域中的哪一区？`,
          `下列哪种旅游分类最准确体现 ${loc.name} 的特色？`,
          `前往 ${loc.name} 时最推荐的招牌体验活动是什么？`,
          `除主要地标外，${loc.name} 还拥有哪项独特亮点？`,
          `何时是探访 ${loc.name} 的最佳推荐时段？`,
          `游客在 ${loc.name} 还可以体验哪项延伸文化或生态活动？`,
          `在 ${loc.name} 景区附近配备了以下哪项游客支持设施？`,
          `依据地理坐标 (${dest.latitude.toFixed(2)}, ${dest.longitude.toFixed(2)})，${loc.name} 属于哪个半球与印尼时区？`,
        ],
        explanations: [
          `${loc.name} 位于${loc.province}。${loc.accessTips}`,
          `${brief.historyPoint}`,
          `${brief.demographyPoint}`,
          `${loc.name} 以“${q4Target}”深度体验融合自然生态与人文历史而闻名。`,
          `在 ${loc.name}，游客可直接体验“${q5Target}”。`,
          `“${q6Target}”是 ${loc.name} 极具辨识度的代表魅力之一。`,
          `${loc.name} 出行建议：${loc.bestTime}`,
          `除了主要行程，许多旅人还会体验“${q8Target}”。`,
          `${loc.name} 设施包括：${loc.facilities.join('、')}。${loc.accessibility.wheelchairInfo}`,
          `${loc.name}（${loc.province}）位于 ${q10Target}，可通过导航坐标直达。`,
        ],
      },
      ko: {
        questions: [
          `${loc.name} QR 코드를 스캔하면 이 관광지가 어느 주(Province)에 위치해 있나요?`,
          `${loc.name}의 대표적인 상징 명소 또는 주요 매력은 무엇인가요?`,
          `${loc.name}과 지역 주민 공동체는 인도네시아 6대 권역 중 어디에 속하나요?`,
          `${loc.name}의 특징을 가장 잘 나타내는 관광 분류는 무엇인가요?`,
          `${loc.name} 방문 시 가장 추천되는 대표 체험 활동은 무엇인가요?`,
          `주요 상징 외에 ${loc.name}이(가) 지닌 또 다른 특색은 무엇인가요?`,
          `${loc.name}을(를) 방문하기에 가장 좋은 시기 또는 시간대는 언제인가요?`,
          `여행자가 ${loc.name}에서 추가로 즐길 수 있는 활동은 무엇인가요?`,
          `${loc.name} 일대에 마련된 방문객 편의 시설은 무엇인가요?`,
          `좌표 (${dest.latitude.toFixed(2)}, ${dest.longitude.toFixed(2)}) 기준 ${loc.name}의 지리적 위치와 시간대는?`,
        ],
        explanations: [
          `${loc.name}은(는) ${loc.province}에 위치해 있습니다. ${loc.accessTips}`,
          `${brief.historyPoint}`,
          `${brief.demographyPoint}`,
          `${loc.name}은(는) ‘${q4Target}’ 테마의 자연과 문화 이야기를 전합니다.`,
          `${loc.name}에서는 ‘${q5Target}’ 체험을 직접 즐길 수 있습니다.`,
          `‘${q6Target}’ 역시 ${loc.name}을(를) 빛내는 대표 포인트입니다.`,
          `${loc.name} 방문 팁: ${loc.bestTime}`,
          `주요 일정 외에도 ‘${q8Target}’ 활동이 인기를 끌고 있습니다.`,
          `제공 시설: ${loc.facilities.join(', ')}. ${loc.accessibility.wheelchairInfo}`,
          `${loc.name} (${loc.province})은(는) ${q10Target}에 위치하며 지도 내비게이션으로 확인할 수 있습니다.`,
        ],
      },
      fr: {
        questions: [
          `Après avoir scanné le QR de ${loc.name}, dans quelle province se situe ce site ?`,
          `Quel atout emblématique ou point fort caractérise ${loc.name} ?`,
          `À quelle grande région indonésienne appartiennent ${loc.name} et ses habitants ?`,
          `Quelle thématique touristique décrit le mieux ${loc.name} ?`,
          `Quelle activité phare est recommandée lors d’une visite à ${loc.name} ?`,
          `En plus de son icône principale, quel autre point fort distingue ${loc.name} ?`,
          `Quelle est la meilleure période recommandée pour visiter ${loc.name} ?`,
          `Quelle autre activité enrichissante attend les voyageurs à ${loc.name} ?`,
          `Quel équipement d’accueil touristique est disponible sur place à ${loc.name} ?`,
          `Selon ses coordonnées (${dest.latitude.toFixed(2)}, ${dest.longitude.toFixed(2)}), où se situe ${loc.name} ?`,
        ],
        explanations: [
          `${loc.name} se trouve dans la province de ${loc.province}. ${loc.accessTips}`,
          `${brief.historyPoint}`,
          `${brief.demographyPoint}`,
          `${loc.name} met en valeur des expériences ${q4Target} entre patrimoine et nature.`,
          `Sur place à ${loc.name}, les visiteurs profitent de : ${q5Target}.`,
          `« ${q6Target} » figure parmi les attraits distinctifs de ${loc.name}.`,
          `Conseil saisonnier pour ${loc.name} : ${loc.bestTime}`,
          `En complément, beaucoup apprécient également : ${q8Target}.`,
          `${loc.name} propose : ${loc.facilities.join(', ')}. ${loc.accessibility.wheelchairInfo}`,
          `${loc.name} (${loc.province}) est situé en ${q10Target}, vérifiable sur la carte.`,
        ],
      },
    };

    const pack = qCopy[language];
    const topics: DestinationQuizQuestion['topic'][] = [
      'Informasi',
      'Sejarah',
      'Demografi',
      'Kategori',
      'Aktivitas',
      'Pesona Unik',
      'Waktu Kunjungan',
      'Eksplorasi',
      'Fasilitas',
      'Geografi',
    ];
    const qs = [q1, q2, q3, q4, q5, q6, q7, q8, q9, q10];
    return qs.map((qObj, idx) => ({
      id: `${dest.slug}-q${idx + 1}`,
      topic: topics[idx],
      question: pack.questions[idx],
      options: qObj.options,
      correctIndex: qObj.correctIndex,
      explanation: pack.explanations[idx],
    }));
  }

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
