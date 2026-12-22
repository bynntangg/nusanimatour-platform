import type { Destination, LanguageCode } from '../types/models';
import { getLocalizedDemography, localizeDestination } from './contentI18n';

export interface SubtitleCue {
  id: string;
  index: number;
  startSec: number;
  endSec: number;
  text: string;
}

interface NormalizedCueTemplate {
  startRatio: number;
  endRatio: number;
  text: Record<LanguageCode, string>;
}

const DANAU_TOBA_TIMED_SCRIPT: NormalizedCueTemplate[] = [
  {
    startRatio: 0.0,
    endRatio: 0.08,
    text: {
      id: 'Selamat datang di Danau Toba, danau kaldera vulkanik terbesar di dunia di Sumatera Utara.',
      en: 'Welcome to Lake Toba, the world’s largest volcanic caldera lake in North Sumatra.',
      ja: '北スマトラに位置する世界最大のカルデラ火山湖、トバ湖へようこそ。',
      zh: '欢迎来到印度尼西亚北苏门答腊——世界最大的火山破火山口湖多巴湖。',
      ko: '북수마트라에 자리한 세계 최대 화산 칼데라 호수, 토바 호수에 오신 것을 환영합니다.',
      fr: 'Bienvenue au lac Toba, le plus grand lac de caldeira volcanique au monde à Sumatra Nord.',
    },
  },
  {
    startRatio: 0.08,
    endRatio: 0.165,
    text: {
      id: 'Sekitar 74.000 tahun lalu, letusan supervolcano purba membentuk cekungan raksasa sepanjang hampir 100 kilometer.',
      en: 'Around 74,000 years ago, an ancient supervolcano carved this colossal basin nearly 100 kilometers long.',
      ja: '約7万4千年前の超巨大火山噴火により、長さ約100kmの壮大な陥没盆地が生まれました。',
      zh: '约74,000年前，远古超级火山大喷发造就了这个长达近百公里的巨型盆地。',
      ko: '약 7만 4천 년 전 초거대 화산 분화로 길이 약 100km의 거대한 칼데라 분지가 형성되었습니다.',
      fr: 'Il y a environ 74 000 ans, un supervolcan a creusé cet immense bassin de près de 100 km de long.',
    },
  },
  {
    startRatio: 0.165,
    endRatio: 0.255,
    text: {
      id: 'Ketika cekungan itu terisi air hujan dan pengangkatan dasar kaldera terjadi, lahirlah Pulau Samosir di tengah danau.',
      en: 'As water filled the basin and the caldera floor rose upward, Samosir Island emerged at the lake’s heart.',
      ja: '盆地に水が溜まり湖底が隆起したことで、湖の中央にサモシル島が誕生しました。',
      zh: '当巨坑蓄满雨水加之湖底地壳抬升，沙摩西岛便在湖心缓缓隆起。',
      ko: '분지에 물이 차오르고 호수 바닥이 융기하면서 중앙에 사모시르 섬이 솟아올랐습니다.',
      fr: 'En se remplissant d’eau tandis que le fond se soulevait, la caldeira donna naissance à l’île de Samosir.',
    },
  },
  {
    startRatio: 0.255,
    endRatio: 0.34,
    text: {
      id: 'Kini kawasan Kaldera Toba diakui sebagai UNESCO Global Geopark dengan tebing hijau setinggi ratusan meter.',
      en: 'Today, the Toba Caldera stands as a UNESCO Global Geopark framed by soaring emerald ridges.',
      ja: '現在トバ・カルデラはユネスコ世界ジオパークに認定され、数百mの緑の絶壁に囲まれています。',
      zh: '如今多巴火山口已列入联合国教科文组织世界地质公园，四周翠绿峭壁耸立数百米。',
      ko: '오늘날 토바 칼데라는 수백 미터 푸른 능선이 감싸는 유네스코 세계지질공원으로 지정되어 있습니다.',
      fr: 'Aujourd’hui, la caldeira de Toba est un Géoparc mondial UNESCO bordé de hautes crêtes verdoyantes.',
    },
  },
  {
    startRatio: 0.34,
    endRatio: 0.43,
    text: {
      id: 'Di sekeliling Parapat hingga Samosir, masyarakat Batak Toba menjaga rumah adat Rumah Bolon beratap melengkung khas.',
      en: 'From Parapat across Samosir, the Batak Toba community preserves iconic saddle-roofed Rumah Bolon heritage homes.',
      ja: 'パラパットからサモシル島では、バタック・トバ族が反り屋根の伝統家屋ルマ・ボロンを守っています。',
      zh: '从帕拉帕特到沙摩西岛，多巴巴塔克人世代保留独特的弧顶高脚木屋 Rumah Bolon。',
      ko: '파라팟에서 사모시르 섬까지 바탁 토바 주민들은 웅장한 곡선 지붕의 전통 가옥 루마 볼론을 이어갑니다.',
      fr: 'De Parapat à Samosir, le peuple Batak Toba préserve les maisons traditionnelles Rumah Bolon aux toits courbes.',
    },
  },
  {
    startRatio: 0.43,
    endRatio: 0.52,
    text: {
      id: 'Setiap upacara adat menghadirkan kain tenun Ulos — simbol doa, kehangatan, dan ikatan keluarga lintas generasi.',
      en: 'Traditional ceremonies feature handwoven Ulos cloth—a symbol of blessing, warmth, and enduring family ties.',
      ja: '伝統行事には手織り布ウロスが欠かせません。祝福と家族の絆を象徴する神聖な織物です。',
      zh: '每逢重要传统礼仪必献上手织乌洛斯布（Ulos），象征祝福、温暖与代代相传的亲情纽带。',
      ko: '전통 의례마다 축복과 따뜻함, 가족의 유대를 뜻하는 수공예 직물 울로스가 함께합니다.',
      fr: 'Chaque cérémonie met à l’honneur le tissu tissé main Ulos, symbole de bénédiction et de lien familial.',
    },
  },
  {
    startRatio: 0.52,
    endRatio: 0.61,
    text: {
      id: 'Motif Ulos seperti Ragidup dan Sibolang ditenun sabar oleh pengrajin lokal dengan makna filosofis tersendiri.',
      en: 'Intricate patterns such as Ragidup and Sibolang are patiently handwoven by village artisans with deep philosophy.',
      ja: 'ラギドゥップやシボランといった伝統模様は、村の職人が一つひとつ深い意味を込めて織り上げます。',
      zh: '诸如 Ragidup 与 Sibolang 等繁复花纹皆由乡村织娘耐心织就，各自蕴含深邃哲理。',
      ko: '라기둡과 시볼랑 같은 전통 문양은 현지 장인들이 깊은 철학을 담아 한 올 한 올 짠 것입니다.',
      fr: 'Les motifs Ragidup ou Sibolang sont patiemment tissés par des artisanes locales selon une symbolique précise.',
    },
  },
  {
    startRatio: 0.61,
    endRatio: 0.70,
    text: {
      id: 'Irama musik Gondang Sabangunan dan tarian Sigale-gale menghidupkan sejarah Batak di Tomok maupun Huta Siallagan.',
      en: 'Rhythmic Gondang Sabangunan music and Sigale-gale dance bring Batak lore alive in Tomok and Huta Siallagan.',
      ja: 'ゴンダン合奏の音色とシガレガレ舞踊が、トモックやフタシアラガンにバタックの歴史を蘇らせます。',
      zh: '铿锵贡当古乐与提线木偶舞 Sigale-gale 让托莫克及胡塔西亚拉干的巴塔克历史焕发生机。',
      ko: '곤당 사방우난 장단과 시갈레갈레 춤이 토목과 후타 시알라간에서 바탁 역사를 생생히 되살립니다.',
      fr: 'L’ensemble Gondang et la danse Sigale-gale font revivre les récits bataks à Tomok et Huta Siallagan.',
    },
  },
  {
    startRatio: 0.70,
    endRatio: 0.79,
    text: {
      id: 'Wisatawan juga dapat menikmati panorama danau dari Bukit Holbung atau Menara Pandang Tele.',
      en: 'Travelers can also admire sweeping caldera horizons from lush Holbung Hill or the Tele Lookout.',
      ja: 'ホルブンの丘やテレ展望台からは、トバ湖と連山の大パノラマを一望できます。',
      zh: '游客还可登上青葱霍尔邦山顶或特莱观景台，纵览整个多巴湖与群岛绝景。',
      ko: '여행자들은 홀붕 언덕이나 텔레 전망대에서 탁 트인 호수와 사모시르 섬 전경을 한눈에 감상할 수 있습니다.',
      fr: 'Les voyageurs peuvent aussi admirer la caldeira depuis les collines d’Holbung ou le belvédère de Tele.',
    },
  },
  {
    startRatio: 0.79,
    endRatio: 0.875,
    text: {
      id: 'Waktu kunjungan terbaik ialah Mei hingga September ketika langit cerah dan angin danau lebih bersahabat.',
      en: 'May through September offers clear highland skies and gentle winds across the lake.',
      ja: '5月から9月にかけては空が澄み渡り、湖の風も穏やかで旅に最適な季節です。',
      zh: '每年5月至9月天朗风轻，是多巴湖最惬意宜人的观光季。',
      ko: '맑은 하늘과 잔잔한 호수 바람이 부는 5월~9월이 가장 방문하기 좋은 시기입니다.',
      fr: 'La meilleure période court de mai à septembre sous un ciel dégagé et une brise apaisée.',
    },
  },
  {
    startRatio: 0.875,
    endRatio: 0.945,
    text: {
      id: 'Akses menuju Parapat mudah dijangkau sekitar 1 jam dari Bandara Silangit; siapkan jaket tipis untuk udara sejuknya.',
      en: 'Silangit Airport lies roughly 1 hour from Parapat; pack a light jacket for the crisp mountain air.',
      ja: 'シランギット空港からパラパットまで車で約1時間。高原の涼しさ備えて薄手の上着が安心です。',
      zh: '从锡兰吉特机场出发约一小时即达帕拉帕特，高原微凉建议随身携件轻便外套。',
      ko: '실랑잇 공항에서 파라팟까지는 약 1시간 거리이며 선선한 고원 공기를 위해 가벼운 겉옷이 좋습니다.',
      fr: 'L’aéroport de Silangit n’est qu’à 1 h de Parapat ; prévoyez une veste légère pour la fraîcheur des hauteurs.',
    },
  },
  {
    startRatio: 0.945,
    endRatio: 1.0,
    text: {
      id: 'Selesai menonton, selesaikan Kuis Edukasi 10 soal untuk mendapatkan XP dan memajukan misi Nusantara-mu!',
      en: 'After watching, complete the 10-question Educational Quiz to earn XP and advance your Nusantara quests!',
      ja: '視聴後は10問の学習クイズに挑戦してXPを獲得し、ヌサンタラクエストを進めましょう！',
      zh: '看完动画后，快来挑战10道科普问答赢取XP并解锁你的千岛成就徽章吧！',
      ko: '영상 시청 후 10문제 교육 퀴즈에 도전하여 XP를 얻고 누산타라 퀘스트를 완료해 보세요!',
      fr: 'Après la vidéo, relevez le quiz en 10 questions pour gagner des XP et progresser dans vos quêtes !',
    },
  },
];

function buildGenericSubtitleCues(
  dest: Destination,
  subLang: LanguageCode,
  totalSec: number,
): SubtitleCue[] {
  const loc = localizeDestination(dest, subLang);
  const demoFallback = `${dest.culture} (${dest.province})`;
  const demoText = getLocalizedDemography(dest, subLang, demoFallback);
  const ch0 = loc.storytelling.chapters[0];
  const ch1 = loc.storytelling.chapters[1];

  const segments: { s: number; e: number; text: string }[] = [
    {
      s: 0.0,
      e: 0.16,
      text: `${loc.name} (${loc.province}) — ${loc.summary}`,
    },
    {
      s: 0.16,
      e: 0.34,
      text: ch0 ? `${ch0.title}: ${ch0.narration}` : loc.history,
    },
    {
      s: 0.34,
      e: 0.52,
      text: demoText,
    },
    {
      s: 0.52,
      e: 0.70,
      text: ch1 ? `${ch1.title}: ${ch1.narration}` : loc.culture,
    },
    {
      s: 0.70,
      e: 0.86,
      text: loc.activities.slice(0, 2).join(' • ') || loc.description,
    },
    {
      s: 0.86,
      e: 1.0,
      text: `${loc.bestTime} ${loc.accessTips}`,
    },
  ];

  return segments.map((seg, index) => ({
    id: `${dest.slug}-cue-${index + 1}`,
    index: index + 1,
    startSec: Number((seg.s * totalSec).toFixed(2)),
    endSec: Number((seg.e * totalSec).toFixed(2)),
    text: seg.text.trim(),
  }));
}

export function getSubtitleCues(
  dest: Destination,
  subLang: LanguageCode,
  videoDurationSec?: number,
): SubtitleCue[] {
  const defaultDuration = dest.slug === 'danau-toba' ? 237.9 : 60;
  const totalSec =
    videoDurationSec && Number.isFinite(videoDurationSec) && videoDurationSec > 4
      ? videoDurationSec
      : defaultDuration;

  if (dest.slug === 'danau-toba') {
    return DANAU_TOBA_TIMED_SCRIPT.map((item, idx) => ({
      id: `toba-cue-${idx + 1}`,
      index: idx + 1,
      startSec: Number((item.startRatio * totalSec).toFixed(2)),
      endSec: Number((item.endRatio * totalSec).toFixed(2)),
      text: item.text[subLang] ?? item.text.id,
    }));
  }

  return buildGenericSubtitleCues(dest, subLang, totalSec);
}

export function getActiveSubtitleCue(
  cues: SubtitleCue[],
  currentTimeSec: number,
): SubtitleCue | null {
  if (!cues.length) return null;
  const tSec = Math.max(0, currentTimeSec);
  const direct = cues.find((c) => tSec >= c.startSec && tSec < c.endSec);
  if (direct) return direct;
  const last = cues[cues.length - 1];
  if (tSec >= last.endSec && tSec <= last.endSec + 1.5) return last;
  return cues[0].startSec === 0 && tSec < cues[0].endSec ? cues[0] : null;
}

function formatVttTimestamp(sec: number): string {
  const clamped = Math.max(0, sec);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = Math.floor(clamped % 60);
  const ms = Math.round((clamped - Math.floor(clamped)) * 1000);
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}.${pad(ms, 3)}`;
}

export function formatWebVtt(cues: SubtitleCue[]): string {
  const body = cues
    .map(
      (cue) =>
        `${cue.index}\n${formatVttTimestamp(cue.startSec)} --> ${formatVttTimestamp(
          cue.endSec,
        )}\n${cue.text}`,
    )
    .join('\n\n');
  return `WEBVTT\n\n${body}\n`;
}
