import type { LanguageCode, RegionId } from '../../types/models';

export type ForeignLang = Exclude<LanguageCode, 'id'>;
export type Localized5<T> = Record<ForeignLang, T>;

export const REGION_I18N: Record<
  RegionId,
  Localized5<{ name: string; tagline: string; description: string }>
> = {
  sumatera: {
    en: {
      name: 'Sumatra',
      tagline: 'Ancient Calderas, Rainforests & West Coast Wonders',
      description:
        'Stretching from Aceh to Bangka Belitung, blending giant volcanic lakes, UNESCO tropical rainforests, Minangkabau heritage, and granite islands.',
    },
    ja: {
      name: 'スマトラ島',
      tagline: '古代カルデラ湖・熱帯雨林・西海岸の絶景',
      description:
        'アチェからバンカ・ブリトゥンまで広がり、巨大カルデラ湖、世界遺産の熱帯雨林、ミナンカバウ文化、花崗岩の島々が調和する地域です。',
    },
    zh: {
      name: '苏门答腊',
      tagline: '远古火山湖、热带雨林与西海岸风情',
      description:
        '从亚齐延伸至邦加勿里洞，融合巨型火山破火山口湖、世界自然遗产热带雨林、米南加保人文及花岗岩海岛风光。',
    },
    ko: {
      name: '수마트라',
      tagline: '고대 칼데라 호수, 열대우림 & 서부 해안의 절경',
      description:
        '아체에서 방카벨리퉁까지 이어지며 거대 화산 칼데라 호수, 유네스코 열대우림, 미낭카바우 문화, 화강암 섬이 어우러진 지역입니다.',
    },
    fr: {
      name: 'Sumatra',
      tagline: 'Caldeiras anciennes, forêts tropicales & côtes sauvages',
      description:
        'D’Aceh à Bangka Belitung, entre lacs volcaniques géants, forêts tropicales classées à l’UNESCO, héritage minangkabau et îles de granit.',
    },
  },
  jawa: {
    en: {
      name: 'Java',
      tagline: 'Ancient Civilizations, Sulfur Craters & Marine Parks',
      description:
        'Showcasing monumental temples, iconic active volcanic calderas, the Javan rhino sanctuary in the west, and coral islands north of Jakarta.',
    },
    ja: {
      name: 'ジャワ島',
      tagline: '悠久の遺跡群・活火山カルデラ・国立海洋公園',
      description:
        '歴史ある仏教・ヒンドゥー遺跡、雄大な活火山の風景、西部ジャワサイ保護区、ジャカルタ北方の珊瑚礁の島々が集まります。',
    },
    zh: {
      name: '爪哇岛',
      tagline: '古老文明遗址、硫磺火山口与海洋公园',
      description:
        '汇集宏伟古刹佛塔、壮观活火山地貌、西部爪哇犀牛自然保护区以及雅加达北部的千岛群岛海洋风情。',
    },
    ko: {
      name: '자바',
      tagline: '고대 문명 유적, 유황 분화구 & 국립 해양공원',
      description:
        '웅장한 고대 사원, 활화산 칼데라, 서부 자바코뿔소 서식지, 자카르타 북부 산호초 섬까지 다채로운 매력을 품고 있습니다.',
    },
    fr: {
      name: 'Java',
      tagline: 'Civilisations millénaires, cratères & parcs marins',
      description:
        'Des temples monumentaux aux volcans actifs emblématiques, jusqu’au sanctuaire du rhinocéros de Java et aux îles au nord de Jakarta.',
    },
  },
  kalimantan: {
    en: {
      name: 'Kalimantan',
      tagline: 'River Life, Orangutans & Two-Tone Lakes',
      description:
        'Indonesia’s tropical rainforest ecotourism heartland with floating river markets, seasonal wetlands, and vibrant eastern coral reefs.',
    },
    ja: {
      name: 'カリマンタン',
      tagline: '大河の暮らし・オランウータン・二層の鏡湖',
      description:
        'インドネシア熱帯雨林エコツーリズムの中心地。伝統の水上市場、季節湿原、そして東部海域の美しい珊瑚礁が広がります。',
    },
    zh: {
      name: '加里曼丹',
      tagline: '生命之河、红毛猩猩与神奇双层湖',
      description:
        '印度尼西亚热带雨林生态旅游核心区，保留着清晨水上市场、季节性湿地奇观与东海岸璀璨珊瑚礁。',
    },
    ko: {
      name: '칼리만탄',
      tagline: '강의 삶, 오랑우탄 & 두 가지 물이 만나는 호수',
      description:
        '인도네시아 열대우림 생태관광의 중심지로, 전통 수상시장과 계절 습지, 동부 해역의 다채로운 산호초가 펼쳐집니다.',
    },
    fr: {
      name: 'Kalimantan',
      tagline: 'Rivières vivantes, orangs-outans & lacs uniques',
      description:
        'Cœur de l’écotourisme tropical indonésien, entre marchés flottants traditionnels, zones humides et récifs coralliens à l’est.',
    },
  },
  sulawesi: {
    en: {
      name: 'Sulawesi',
      tagline: 'Coral Triangle Reefs & Highland Traditions',
      description:
        'An orchid-shaped island rich in marine biodiversity at Bunaken, Wakatobi, and Togean alongside Tongkonan highland architecture in Tana Toraja.',
    },
    ja: {
      name: 'スラウェシ島',
      tagline: 'コーラル・トライアングルと高地の伝統建築',
      description:
        'ブナケンやワカトビ、トゲアン諸島の豊かな珊瑚礁と、タナ・トラジャの伝統家屋トンコナンが共存する蘭の花形の島です。',
    },
    zh: {
      name: '苏拉威西',
      tagline: '珊瑚大三角奇观与高地古建筑传统',
      description:
        '形似兰花的岛屿，既有布纳肯、瓦卡托比与托吉安的丰富海底生态，又保留着塔纳托拉雅的船形屋文化。',
    },
    ko: {
      name: '술라웨시',
      tagline: '산호 삼각지대 & 고원지대 통코난 전통',
      description:
        '난초 모양의 섬으로 부나켄·와카토비·토게안의 해양 생태계와 타나 토라자의 전통 가옥 통코난 문화를 함께 만날 수 있습니다.',
    },
    fr: {
      name: 'Sulawesi',
      tagline: 'Triangle de Corail & traditions des hauts plateaux',
      description:
        'Île en forme d’orchidée offrant les récifs de Bunaken, Wakatobi et Togean ainsi que l’architecture Tongkonan de Tana Toraja.',
    },
  },
  'bali-nusa-tenggara': {
    en: {
      name: 'Bali & Nusa Tenggara',
      tagline: 'Ocean Temples, Volcanic Peaks & Prehistoric Wildlife',
      description:
        'An island chain uniting Balinese cliffside spirituality, Mount Rinjani, Kelimutu tri-colored craters, and wild Komodo dragons.',
    },
    ja: {
      name: 'バリ & ヌサ・トゥンガラ',
      tagline: '断崖の寺院・霊峰リンジャニ・コモドの島々',
      description:
        'バリ島の精神文化、ロンボク島のリンジャニ山、クリムトゥの三色火口湖、そしてコモドドラゴン生息地へと連なる諸島です。',
    },
    zh: {
      name: '巴厘岛与努沙登加拉',
      tagline: '悬崖古庙、火山峰巅与远古巨蜥栖息地',
      description:
        '串联巴厘岛海岸信仰、龙目岛林贾尼火山、克里穆图三色火山湖与东努沙登加拉野生科莫多巨蜥家园。',
    },
    ko: {
      name: '발리 & 누사틍가라',
      tagline: '해안 절벽 사원, 화산 봉우리 & 고대 생태계',
      description:
        '발리의 해안 사원 문화와 린자니 화산, 켈리무투 삼색 화산호, 코모도왕도깨비 자연 서식지까지 이어지는 매력적인 군도입니다.',
    },
    fr: {
      name: 'Bali & Nusa Tenggara',
      tagline: 'Temples marins, sommets volcaniques & dragons anciens',
      description:
        'Chapelet d’îles unissant les temples balinais sur falaise, le mont Rinjani, les lacs de Kelimutu et l’habitat naturel du Komodo.',
    },
  },
  'maluku-papua': {
    en: {
      name: 'Maluku & Papua',
      tagline: 'Emerald Karst, Spice Route History & Eastern Lakes',
      description:
        'Indonesia’s eastern frontier spanning world-class reefs at Raja Ampat and Cenderawasih Bay, Banda spice heritage, and Sentani lake artistry.',
    },
    ja: {
      name: 'マルク & パプア',
      tagline: '翡翠のカルスト・香辛料の道・東方の湖文化',
      description:
        'ラジャアンパットやチェンデラワシ湾の世界的海洋生物多様性、バンダ諸島の香料貿易史、センタニ湖の樹皮画芸術が輝く東部圏です。',
    },
    zh: {
      name: '马鲁古与巴布亚',
      tagline: '翡翠喀斯特、香料之路与东部湖泊艺术',
      description:
        '印度尼西亚最东端门户，拥有四王群岛与鸟头湾顶级海洋生物多样性、班达群岛香料历史及仙塔尼湖树皮画艺术。',
    },
    ko: {
      name: '말루쿠 & 파푸아',
      tagline: '에메랄드 카르스트, 향신료 항로 & 동부의 호수',
      description:
        '라자암팟과 첸데라와시 만의 세계적 해양 생태, 반다 제도의 향신료 역사, 센타니 호수의 전통 예술이 살아 숨 쉬는 동부 권역입니다.',
    },
    fr: {
      name: 'Moluques & Papouasie',
      tagline: 'Karsts émeraude, Route des Épices & lacs orientaux',
      description:
        'La frontière orientale de l’Indonésie : récifs d’exception de Raja Ampat et Cenderawasih, histoire des épices à Banda et art du lac Sentani.',
    },
  },
};

export const QUEST_I18N: Record<
  string,
  Localized5<{ title: string; description: string; targetLabel: string }>
> = {
  'quest-jelajah-nusantara': {
    en: {
      title: 'Archipelago Explorer',
      description: 'Open and explore 5 different destinations across the 3D map or catalog.',
      targetLabel: 'Open 5 destinations',
    },
    ja: {
      title: '群島エクスプローラー',
      description: '3Dマップまたは一覧から異なる5つの観光地を開いて探索しましょう。',
      targetLabel: '観光地を5か所開く',
    },
    zh: {
      title: '千岛漫游者',
      description: '在3D地图或目录中打开并探索5个不同的印度尼西亚景点。',
      targetLabel: '探索 5 个目的地',
    },
    ko: {
      title: '군도 탐험가',
      description: '3D 지도 또는 목록에서 서로 다른 5곳의 관광지를 열어 탐험하세요.',
      targetLabel: '명소 5곳 방문',
    },
    fr: {
      title: 'Explorateur de l’Archipel',
      description: 'Ouvrez et explorez 5 destinations différentes sur la carte 3D ou le catalogue.',
      targetLabel: 'Ouvrir 5 destinations',
    },
  },
  'quest-pesona-sumatera': {
    en: {
      title: 'Wonders of Sumatra',
      description: 'Explore 3 featured destinations located across the Sumatra archipelago.',
      targetLabel: 'Explore 3 Sumatra destinations',
    },
    ja: {
      title: 'スマトラの魅力',
      description: 'スマトラ地域にある3つの代表的な観光地を巡りましょう。',
      targetLabel: 'スマトラの観光地を3か所探索',
    },
    zh: {
      title: '苏门答腊魅力',
      description: '探索苏门答腊群岛区域的3处精选旅游胜地。',
      targetLabel: '探索 3 个苏门答腊景点',
    },
    ko: {
      title: '수마트라의 매력',
      description: '수마트라 권역에 위치한 대표 명소 3곳을 탐험하세요.',
      targetLabel: '수마트라 명소 3곳 방문',
    },
    fr: {
      title: 'Merveilles de Sumatra',
      description: 'Explorez 3 destinations emblématiques situées dans la région de Sumatra.',
      targetLabel: 'Explorer 3 lieux de Sumatra',
    },
  },
  'quest-penjelajah-budaya': {
    en: {
      title: 'Culture Explorer',
      description: 'Visit 3 destinations rich in traditional culture and Indonesian heritage.',
      targetLabel: 'Open 3 cultural destinations',
    },
    ja: {
      title: '文化遺産ハンター',
      description: '伝統文化と歴史遺産をテーマとした3つの観光地を開きましょう。',
      targetLabel: '文化スポットを3か所開く',
    },
    zh: {
      title: '人文探索者',
      description: '探索3处以传统民俗与历史文化遗产为主题的景点。',
      targetLabel: '探索 3 个文化景点',
    },
    ko: {
      title: '문화유산 탐험가',
      description: '인도네시아 전통문화와 역사 유산이 담긴 3곳의 명소를 방문하세요.',
      targetLabel: '문화 명소 3곳 방문',
    },
    fr: {
      title: 'Chasseur de Culture',
      description: 'Découvrez 3 destinations dédiées au patrimoine historique et culturel.',
      targetLabel: 'Ouvrir 3 lieux culturels',
    },
  },
  'quest-pecinta-alam': {
    en: {
      title: 'Nature Lover',
      description: 'Explore 5 destinations featuring natural landscapes, conservation, or marine life.',
      targetLabel: 'Open 5 nature destinations',
    },
    ja: {
      title: 'ネイチャーラバー',
      description: '自然景観・生態保護・海洋をテーマにした5つのスポットを開きましょう。',
      targetLabel: '自然スポットを5か所開く',
    },
    zh: {
      title: '自然守护者',
      description: '探索5处展示自然奇观、生态保护或海洋资源的景点。',
      targetLabel: '探索 5 个自然景点',
    },
    ko: {
      title: '자연 애호가',
      description: '자연 경관, 생태 보존 또는 해양 테마의 명소 5곳을 열어보세요.',
      targetLabel: '자연 명소 5곳 방문',
    },
    fr: {
      title: 'Ami de la Nature',
      description: 'Visitez 5 sites consacrés aux paysages naturels, à la faune ou aux récifs.',
      targetLabel: 'Ouvrir 5 sites naturels',
    },
  },
  'quest-digital-explorer': {
    en: {
      title: 'Digital Explorer',
      description: 'Open 10 distinct destination pages via Explore, search, catalog, or QR Codes.',
      targetLabel: 'Open 10 destination pages',
    },
    ja: {
      title: 'デジタル探検家',
      description: 'マップ・一覧・検索・QRコードを使って異なる10か所の詳細ページを開きましょう。',
      targetLabel: '10か所の観光地を開く',
    },
    zh: {
      title: '数字探险家',
      description: '通过3D地图、目录、搜索或二维码打开10个不同的目的地详情页。',
      targetLabel: '打开 10 个目的地',
    },
    ko: {
      title: '디지털 탐험가',
      description: '탐험 지도, 목록, 검색 또는 QR 코드를 통해 서로 다른 10개 명소 페이지를 여세요.',
      targetLabel: '명소 페이지 10곳 열기',
    },
    fr: {
      title: 'Explorateur Numérique',
      description: 'Visitez 10 destinations distinctes via la carte, la recherche ou les Codes QR.',
      targetLabel: 'Ouvrir 10 destinations',
    },
  },
  'quest-juara-kuis': {
    en: {
      title: 'Nusantara Quiz Champion',
      description: 'Watch animations & pass at least 3 destination quizzes (History, Culture, Info) to earn a medal.',
      targetLabel: 'Pass 3 educational quizzes',
    },
    ja: {
      title: 'クイズチャンピオン',
      description: '解説アニメを見て、異なる3つの観光地クイズに合格しメダルを獲得しましょう。',
      targetLabel: 'クイズ3件に合格',
    },
    zh: {
      title: '千岛问答冠军',
      description: '观看解说动画并通过至少3个景点问答挑战，赢取专属数字奖章。',
      targetLabel: '通过 3 场知识问答',
    },
    ko: {
      title: '누산타라 퀴즈 챔피언',
      description: '교육 영상을 시청하고 3개 이상 명소 퀴즈를 통과해 디지털 메달을 획득하세요.',
      targetLabel: '명소 퀴즈 3회 합격',
    },
    fr: {
      title: 'Champion des Quiz',
      description: 'Regardez les animations et réussissez au moins 3 quiz pour gagner la médaille.',
      targetLabel: 'Réussir 3 quiz éducatifs',
    },
  },
};

export const BADGE_I18N: Record<
  string,
  Localized5<{
    name: string;
    description: string;
    requirementLabel: string;
    tierLabel: string;
    ribbonText: string;
    rarityLabel: string;
  }>
> = {
  'badge-jelajah-nusantara': {
    en: {
      name: 'Archipelago Explorer Medal',
      description: 'Successfully explored 5 distinct Indonesian destinations.',
      requirementLabel: 'Complete Archipelago Explorer challenge (5 destinations)',
      tierLabel: 'Island Pioneer',
      ribbonText: 'EXPLORE',
      rarityLabel: 'Common • Pioneer',
    },
    ja: {
      name: '群島エクスプローラー勲章',
      description: '異なる5つのインドネシア観光地ページを開きました。',
      requirementLabel: '群島エクスプローラー達成 (5か所)',
      tierLabel: '開拓者',
      ribbonText: 'EXPLORE',
      rarityLabel: 'ノーマル • 開拓者',
    },
    zh: {
      name: '群岛探索者勋章',
      description: '成功打开5个不同的印度尼西亚目的地。',
      requirementLabel: '完成群岛漫游任务（5个景点）',
      tierLabel: '群岛先锋',
      ribbonText: 'EXPLORE',
      rarityLabel: '普通 • 先锋',
    },
    ko: {
      name: '군도 탐험가 메달',
      description: '서로 다른 인도네시아 명소 5곳을 성공적으로 탐험했습니다.',
      requirementLabel: '군도 탐험가 챌린지 완료 (5곳)',
      tierLabel: '군도 개척자',
      ribbonText: 'EXPLORE',
      rarityLabel: '일반 • 개척',
    },
    fr: {
      name: 'Médaille Explorateur',
      description: 'Vous avez découvert 5 destinations différentes d’Indonésie.',
      requirementLabel: 'Réussir le défi Explorateur (5 lieux)',
      tierLabel: 'Pionnier des Îles',
      ribbonText: 'EXPLORE',
      rarityLabel: 'Commun • Pionnier',
    },
  },
  'badge-pesona-sumatera': {
    en: {
      name: 'Sumatra Wonders Medal',
      description: 'Successfully explored 3 destinations in the Sumatra region.',
      requirementLabel: 'Complete Wonders of Sumatra challenge (3 Sumatra spots)',
      tierLabel: 'Regional Explorer',
      ribbonText: 'SUMATRA',
      rarityLabel: 'Region • Sumatra',
    },
    ja: {
      name: 'スマトラの魅力勲章',
      description: 'スマトラ地域の3観光地を探索しました。',
      requirementLabel: 'スマトラの魅力達成 (3か所)',
      tierLabel: '地域探検家',
      ribbonText: 'SUMATRA',
      rarityLabel: '地域 • スマトラ',
    },
    zh: {
      name: '苏门答腊魅力勋章',
      description: '成功探索苏门答腊区域的3个旅游景点。',
      requirementLabel: '完成苏门答腊任务（3个景点）',
      tierLabel: '区域行者',
      ribbonText: 'SUMATRA',
      rarityLabel: '区域 • 苏门答腊',
    },
    ko: {
      name: '수마트라의 매력 메달',
      description: '수마트라 권역의 명소 3곳을 탐험했습니다.',
      requirementLabel: '수마트라 챌린지 완료 (3곳)',
      tierLabel: '권역 탐험가',
      ribbonText: 'SUMATRA',
      rarityLabel: '권역 • 수마트라',
    },
    fr: {
      name: 'Médaille de Sumatra',
      description: 'Vous avez exploré 3 destinations dans la région de Sumatra.',
      requirementLabel: 'Réussir le défi Sumatra (3 lieux)',
      tierLabel: 'Voyageur Régional',
      ribbonText: 'SUMATRA',
      rarityLabel: 'Région • Sumatra',
    },
  },
  'badge-penjelajah-budaya': {
    en: {
      name: 'Culture Guardian Medal',
      description: 'Successfully studied 3 Cultural heritage destinations.',
      requirementLabel: 'Complete Culture Explorer challenge (3 cultural spots)',
      tierLabel: 'Heritage Keeper',
      ribbonText: 'CULTURE',
      rarityLabel: 'Culture • Rare',
    },
    ja: {
      name: '文化の守り手勲章',
      description: '文化カテゴリーの観光地を3か所学習しました。',
      requirementLabel: '文化遺産ハンター達成 (3か所)',
      tierLabel: '遺産の守り人',
      ribbonText: 'CULTURE',
      rarityLabel: '文化 • レア',
    },
    zh: {
      name: '文化守护者勋章',
      description: '成功了解3个文化主题目的地的历史故事。',
      requirementLabel: '完成人文探索任务（3个文化景点）',
      tierLabel: '遗产守护',
      ribbonText: 'CULTURE',
      rarityLabel: '人文 • 稀有',
    },
    ko: {
      name: '문화 수호자 메달',
      description: '문화 테마 관광지 3곳을 탐구하고 학습했습니다.',
      requirementLabel: '문화유산 탐험가 완료 (3곳)',
      tierLabel: '유산 수호자',
      ribbonText: 'CULTURE',
      rarityLabel: '문화 • 희귀',
    },
    fr: {
      name: 'Médaille Gardien Culturel',
      description: 'Vous avez étudié 3 destinations du patrimoine culturel.',
      requirementLabel: 'Réussir le défi Culture (3 lieux)',
      tierLabel: 'Gardien Culturel',
      ribbonText: 'CULTURE',
      rarityLabel: 'Culture • Rare',
    },
  },
  'badge-pecinta-alam': {
    en: {
      name: 'Nature Lover Medal',
      description: 'Successfully explored 5 Nature & conservation destinations.',
      requirementLabel: 'Complete Nature Lover challenge (5 nature spots)',
      tierLabel: 'Friend of Nature',
      ribbonText: 'NATURE',
      rarityLabel: 'Conservation • Rare',
    },
    ja: {
      name: 'ネイチャーラバー勲章',
      description: '自然カテゴリーの観光地を5か所探索しました。',
      requirementLabel: 'ネイチャーラバー達成 (5か所)',
      tierLabel: '自然の友',
      ribbonText: 'NATURE',
      rarityLabel: '保護 • レア',
    },
    zh: {
      name: '自然之友勋章',
      description: '成功探索5处自然风光与生态保护目的地。',
      requirementLabel: '完成自然守护任务（5个自然景点）',
      tierLabel: '生态伙伴',
      ribbonText: 'NATURE',
      rarityLabel: '生态 • 稀有',
    },
    ko: {
      name: '자연 애호가 메달',
      description: '자연 및 생태 보존 테마 명소 5곳을 탐구했습니다.',
      requirementLabel: '자연 애호가 완료 (5곳)',
      tierLabel: '자연의 벗',
      ribbonText: 'NATURE',
      rarityLabel: '보존 • 희귀',
    },
    fr: {
      name: 'Médaille Ami de la Nature',
      description: 'Vous avez exploré 5 destinations Nature et conservation.',
      requirementLabel: 'Réussir le défi Nature (5 sites)',
      tierLabel: 'Ami de la Nature',
      ribbonText: 'NATURE',
      rarityLabel: 'Nature • Rare',
    },
  },
  'badge-digital-explorer': {
    en: {
      name: 'Digital Explorer Medal',
      description: 'Successfully opened 10 NUSANIMATOUR destination pages.',
      requirementLabel: 'Complete Digital Explorer challenge (10 destinations)',
      tierLabel: 'Digital Pioneer',
      ribbonText: 'DIGITAL',
      rarityLabel: 'QR Explorer • Epic',
    },
    ja: {
      name: 'デジタル探検家勲章',
      description: '合計10か所の観光地ページを開きました。',
      requirementLabel: 'デジタル探検家達成 (10か所)',
      tierLabel: 'デジタル先駆者',
      ribbonText: 'DIGITAL',
      rarityLabel: 'QR探検 • エピック',
    },
    zh: {
      name: '数字探险家勋章',
      description: '成功探索并点亮10个 NUSANIMATOUR 景点页面。',
      requirementLabel: '完成数字探险任务（10个景点）',
      tierLabel: '数字先锋',
      ribbonText: 'DIGITAL',
      rarityLabel: '扫码 • 史诗',
    },
    ko: {
      name: '디지털 탐험가 메달',
      description: 'NUSANIMATOUR 명소 페이지 10곳을 성공적으로 열었습니다.',
      requirementLabel: '디지털 탐험가 완료 (10곳)',
      tierLabel: '디지털 개척자',
      ribbonText: 'DIGITAL',
      rarityLabel: 'QR • 에픽',
    },
    fr: {
      name: 'Médaille Explorateur Digital',
      description: 'Vous avez ouvert 10 fiches de destinations NUSANIMATOUR.',
      requirementLabel: 'Réussir le défi Digital (10 lieux)',
      tierLabel: 'Pionnier Digital',
      ribbonText: 'DIGITAL',
      rarityLabel: 'QR Explorer • Épique',
    },
  },
  'badge-nusantara-master': {
    en: {
      name: 'Nusantara Master',
      description: 'Explore at least 15 destinations across the Indonesian archipelago.',
      requirementLabel: 'Open 15 distinct destination pages',
      tierLabel: 'Archipelago Legend',
      ribbonText: 'MASTER',
      rarityLabel: 'Crown • Legendary',
    },
    ja: {
      name: 'ヌサンタラ・マスター',
      description: 'インドネシア各地の観光地を15か所以上探索しました。',
      requirementLabel: '異なる15観光地ページを開く',
      tierLabel: '群島の伝説',
      ribbonText: 'MASTER',
      rarityLabel: '王冠 • レジェンド',
    },
    zh: {
      name: '千岛探索大师',
      description: '探索印度尼西亚群岛至少15个不同目的地。',
      requirementLabel: '点亮 15 个不同目的地',
      tierLabel: '群岛传奇',
      ribbonText: 'MASTER',
      rarityLabel: '皇冠 • 传说',
    },
    ko: {
      name: '누산타라 마스터',
      description: '인도네시아 전역에서 최소 15개 이상의 명소를 탐험했습니다.',
      requirementLabel: '서로 다른 명소 15곳 열기',
      tierLabel: '군도의 전설',
      ribbonText: 'MASTER',
      rarityLabel: '왕관 • 전설',
    },
    fr: {
      name: 'Maître de l’Archipel',
      description: 'Explorez au moins 15 destinations à travers toute l’Indonésie.',
      requirementLabel: 'Visiter 15 destinations distinctes',
      tierLabel: 'Légende d’Indonésie',
      ribbonText: 'MASTER',
      rarityLabel: 'Couronne • Légendaire',
    },
  },
  'badge-juara-kuis': {
    en: {
      name: 'Quiz Champion Medal',
      description: 'Pass 3 educational destination quizzes covering History, People & Info.',
      requirementLabel: 'Complete Nusantara Quiz Champion challenge (3 quizzes)',
      tierLabel: 'Archipelago Scholar',
      ribbonText: 'QUIZ',
      rarityLabel: 'Education • Epic',
    },
    ja: {
      name: 'クイズ王者メダル',
      description: '歴史・文化・現地情報の観光地クイズを3つ合格しました。',
      requirementLabel: 'クイズチャンピオン達成 (3問セット)',
      tierLabel: '群島の知恵者',
      ribbonText: 'QUIZ',
      rarityLabel: '学習 • エピック',
    },
    zh: {
      name: '问答冠军奖章',
      description: '通过3场涵盖历史、民俗与旅行知识的科普问答。',
      requirementLabel: '完成千岛问答冠军任务（3场问答）',
      tierLabel: '群岛博学者',
      ribbonText: 'QUIZ',
      rarityLabel: '科普 • 史诗',
    },
    ko: {
      name: '퀴즈 챔피언 메달',
      description: '역사, 지역 문화, 여행 정보를 다루는 명소 퀴즈 3종을 통과했습니다.',
      requirementLabel: '퀴즈 챔피언 챌린지 완료 (퀴즈 3회)',
      tierLabel: '군도 지식인',
      ribbonText: 'QUIZ',
      rarityLabel: '교육 • 에픽',
    },
    fr: {
      name: 'Médaille Champion des Quiz',
      description: 'Réussissez 3 quiz éducatifs sur l’histoire, les peuples et les conseils.',
      requirementLabel: 'Réussir le défi Quiz (3 quiz)',
      tierLabel: 'Érudit de l’Archipel',
      ribbonText: 'QUIZ',
      rarityLabel: 'Éducation • Épique',
    },
  },
};

export const LEVEL_I18N: Record<number, Localized5<{ title: string; perks: string }>> = {
  1: {
    en: {
      title: 'Beginner Explorer',
      perks: 'Full access to 3D Map, animated videos, QR Codes & all 30 destinations.',
    },
    ja: {
      title: 'ビギナー探検家',
      perks: '3Dマップ・解説動画・QRコード・全30観光地にフルアクセス。',
    },
    zh: {
      title: '初级探索者',
      perks: '解锁 3D 地图、科普视频、二维码及全部 30 个景点。',
    },
    ko: {
      title: '초보 탐험가',
      perks: '3D 지도, 교육 영상, QR 코드 및 30개 명소 전체 이용 가능.',
    },
    fr: {
      title: 'Explorateur Débutant',
      perks: 'Accès complet à la carte 3D, aux animations, QR Codes et 30 lieux.',
    },
  },
  2: {
    en: {
      title: 'Archipelago Wanderer',
      perks: 'Completed your first exploration milestone.',
    },
    ja: {
      title: '群島ワンダラー',
      perks: '最初の探検チャレンジを達成しました。',
    },
    zh: {
      title: '群岛漫游客',
      perks: '已完成首个群岛探索里程碑。',
    },
    ko: {
      title: '군도 방랑자',
      perks: '첫 번째 탐험 마일스톤을 달성했습니다.',
    },
    fr: {
      title: 'Voyageur des Îles',
      perks: 'Premier défi d’exploration accompli.',
    },
  },
  3: {
    en: {
      title: 'Culture Storyteller',
      perks: 'Actively discovering heritage stories across Indonesian islands.',
    },
    ja: {
      title: 'カルチャー語り部',
      perks: '各島の歴史と文化遺産を深く学んでいます。',
    },
    zh: {
      title: '文化讲述者',
      perks: '深入探索各岛屿的历史与非遗文化故事。',
    },
    ko: {
      title: '문화 스토리텔러',
      perks: '여러 섬의 역사와 전통 유산 이야기를 깊이 탐구 중입니다.',
    },
    fr: {
      title: 'Conteur Culturel',
      perks: 'Explore activement le patrimoine et les légendes de l’archipel.',
    },
  },
  4: {
    en: {
      title: 'Island Ambassador',
      perks: 'Experienced diverse natural and cultural wonders across Indonesia.',
    },
    ja: {
      title: 'アイランド大使',
      perks: 'インドネシアの多彩な自然と文化を体験しています。',
    },
    zh: {
      title: '群岛大使',
      perks: '领略了印度尼西亚丰富的自然与人文奇观。',
    },
    ko: {
      title: '군도 대사',
      perks: '인도네시아의 다채로운 자연과 문화를 두루 경험했습니다.',
    },
    fr: {
      title: 'Ambassadeur des Îles',
      perks: 'A parcouru des paysages naturels et culturels variés d’Indonésie.',
    },
  },
  5: {
    en: {
      title: 'Nusantara Master',
      perks: 'Highest explorer honor on the NUSANIMATOUR platform.',
    },
    ja: {
      title: 'ヌサンタラ・マスター',
      perks: 'NUSANIMATOUR プラットフォーム最高位の称号です。',
    },
    zh: {
      title: '千岛宗师',
      perks: 'NUSANIMATOUR 数字探索最高荣誉等级。',
    },
    ko: {
      title: '누산타라 마스터',
      perks: 'NUSANIMATOUR 플랫폼 최고 등급의 명예 탐험가입니다.',
    },
    fr: {
      title: 'Maître Nusantara',
      perks: 'Plus haute distinction d’explorateur sur NUSANIMATOUR.',
    },
  },
};

export const CHARACTER_I18N: Record<
  string,
  Localized5<{ role: string; specialty: string }>
> = {
  'nakhoda-samudra': {
    en: {
      role: 'Marine Explorer',
      specialty: 'Seasoned navigator of eastern Indonesian islands & coral reefs.',
    },
    ja: {
      role: '海洋探検家',
      specialty: 'インドネシア東部の島々と珊瑚礁を巡る熟練の航海士。',
    },
    zh: {
      role: '海洋探险家',
      specialty: '熟悉东部群岛与绝美珊瑚礁海域的资深航海家。',
    },
    ko: {
      role: '해양 탐험가',
      specialty: '동부 인도네시아 섬과 산호초를 누비는 노련한 항해사.',
    },
    fr: {
      role: 'Explorateur Marin',
      specialty: 'Navigateur aguerri des îles orientales et récifs coralliens.',
    },
  },
  'raka-pusaka': {
    en: {
      role: 'Heritage Keeper',
      specialty: 'Curator of ancient temples, local customs & Nusantara arts.',
    },
    ja: {
      role: '遺産の守り人',
      specialty: '古代寺院、伝統行事、ヌサンタラ芸術のキュレーター。',
    },
    zh: {
      role: '遗产守护人',
      specialty: '古刹历史、传统民俗与千岛艺术的忠实记录者。',
    },
    ko: {
      role: '유산 수호자',
      specialty: '고대 사원, 전통 의례 및 누산타라 예술 큐레이터.',
    },
    fr: {
      role: 'Gardien du Patrimoine',
      specialty: 'Conservateur d’histoire des temples, traditions et arts anciens.',
    },
  },
  'kirana-rimba': {
    en: {
      role: 'Expedition Guide',
      specialty: 'Tracker of volcanic calderas, tectonic lakes & rainforests.',
    },
    ja: {
      role: '探検ガイド',
      specialty: '火山カルデラ、構造湖、熱帯雨林を案内する自然ガイド。',
    },
    zh: {
      role: '探险向导',
      specialty: '深入火山破火山口、高原湖泊与热带雨林的自然向导。',
    },
    ko: {
      role: '탐험 가이드',
      specialty: '화산 칼데라, 호수 및 열대우림을 누비는 탐험 안내자.',
    },
    fr: {
      role: 'Guide d’Expédition',
      specialty: 'Pisteur des caldeiras volcaniques, lacs et forêts primaires.',
    },
  },
  'bima-garuda': {
    en: {
      role: 'Archipelago Aviator',
      specialty: 'Swift traveler connecting all 6 regions from Sabang to Merauke.',
    },
    ja: {
      role: '群島アビエーター',
      specialty: 'サバンからメラウケまで6地域を飛び回る敏捷な冒険家。',
    },
    zh: {
      role: '千岛飞行家',
      specialty: '纵横沙璜至马老奇六大群岛区域的敏捷行者。',
      },
    ko: {
      role: '군도 비행사',
      specialty: '사방에서 메라우케까지 6개 권역을 넘나드는 모험가.',
    },
    fr: {
      role: 'Aviateur de l’Archipel',
      specialty: 'Voyageur agile reliant les 6 régions de Sabang à Merauke.',
    },
  },
  'sari-pesona': {
    en: {
      role: 'QR & Lens Hunter',
      specialty: 'Story photographer & avid collector of digital QR medals.',
    },
    ja: {
      role: 'QR＆カメラハンター',
      specialty: '文化の絶景を収め、QRデジタル勲章を集める探検家。',
    },
    zh: {
      role: '扫码摄影师',
      specialty: '用镜头记录风物并收集全套数字二维码奖章的旅人。',
    },
    ko: {
      role: 'QR & 렌즈 헌터',
      specialty: '문화 풍경을 기록하고 디지털 QR 메달을 모으는 수집가.',
    },
    fr: {
      role: 'Chasseuse QR & Photo',
      specialty: 'Photographe des merveilles et collectionneuse de médailles QR.',
    },
  },
};

export const DEMOGRAPHY_REGION_I18N: Record<RegionId, Localized5<string>> = {
  sumatera: {
    en: 'Sumatra’s diverse communities preserve clan traditions (Batak, Minangkabau, Malay & Acehnese) anchored in lake fisheries, agritourism, and handwoven textiles.',
    ja: 'スマトラではバタック、ミナンカバウ、マレー、アチェ等の伝統社会が湖水漁業・農業・伝統織物を大切に受け継いでいます。',
    zh: '苏门答腊多元族群（巴塔克、米南加保、马来、亚齐等）以湖泊渔业、生态农业与手工织布守护家族文化传统。',
    ko: '수마트라의 다양한 공동체(바탁, 미낭카바우, 말레이, 아체 등)는 호수 어업과 직물 공예를 바탕으로 전통 문화를 이어가고 있습니다.',
    fr: 'Les peuples de Sumatra (Batak, Minangkabau, Malais et Aceh) préservent traditions claniques, pêche lacustre et tissages ancestraux.',
  },
  jawa: {
    en: 'Java blends vibrant agrarian communities, batik & stone-carving crafts, royal palace heritage, and multi-generational ancient monument conservation.',
    ja: 'ジャワ島は農村の知恵、バティックや石彫工芸、王宮文化、そして古刹遺跡の保全を幾世代にもわたり継承しています。',
    zh: '爪哇岛将农耕智慧、蜡染与石雕工艺、皇室宫廷礼仪及古迹守护代代相传。',
    ko: '자바는 농경 지혜, 바틱과 석조 공예, 왕궁 전통 및 고대 유적 보존이 세대를 넘어 이어지는 문화의 중심지입니다.',
    fr: 'Java associe savoirs agraires, artisanat batik et sculpture sur pierre, traditions royales et préservation des monuments anciens.',
  },
  kalimantan: {
    en: 'Dayak, Banjar, and Kutai communities live harmoniously alongside mighty river arteries and tropical rainforests through river trade, weaving, and conservation.',
    ja: 'カリマンタンのダヤク・バンジャル・クタイの人々は大河と熱帯林に寄り添い、川舟交易・保護活動・編み細工を営んでいます。',
    zh: '加里曼丹的达雅克、班贾尔与古泰社区沿大河与热带雨林而居，依靠舟船贸易、编织手艺与生态保护维持共生。',
    ko: '칼리만탄의 다약·반자르·쿠타이 주민들은 거대한 강과 열대우림 속에서 전통 배 교역과 생태 보존을 함께 가꿉니다.',
    fr: 'Les peuples Dayak, Banjar et Kutai vivent au rythme des grands fleuves et forêts via le commerce fluvial, le tressage et la conservation.',
  },
  sulawesi: {
    en: 'Maritime Bugis-Makassar, Minahasa, and Torajan communities are renowned for Phinisi wooden schooners, Tongkonan houses, and reef & highland stewardship.',
    ja: 'ブギス・マカッサル、ミナハサ、トラジャの人々は伝統木造帆船ピニシや高地家屋トンコナン、海洋保護で世界的に知られます。',
    zh: '苏拉威西的布吉斯-望加锡航海族群、米纳哈萨与托拉雅人以菲尼西木帆船、船形屋及珊瑚礁守护而闻名。',
    ko: '부기스-마카사르, 미나하사, 토라자 공동체는 전통 범선 피니시와 통코난 가옥, 해양 보호 활동으로 널리 알려져 있습니다.',
    fr: 'Les peuples marins Bugis-Makassar, Minahasa et Toraja sont célèbres pour les goélettes Phinisi, maisons Tongkonan et récifs préservés.',
  },
  'bali-nusa-tenggara': {
    en: 'Communities across Bali and Nusa Tenggara uphold harmony with nature through Subak irrigation, customary villages, and world-renowned ikat handweaving.',
    ja: 'バリとヌサ・トゥンガラの人々は水利システム「スバック」、慣習村、世界的なイカット絣織など自然と調和した文化を守っています。',
    zh: '巴厘与努沙登加拉居民秉持人与自然和谐共生的苏巴克灌溉体系与古老伊卡特扎染织布传统。',
    ko: '발리와 누사틍가라 주민들은 수박(Subak) 관개 체계와 전통 마을, 이캇 직물 공예로 자연과의 조화를 지켜오고 있습니다.',
    fr: 'Les habitants de Bali et Nusa Tenggara perpétuent l’harmonie naturelle via l’irrigation Subak, les villages coutumiers et le tissage ikat.',
  },
  'maluku-papua': {
    en: 'Customary communities across Maluku and Papua (Raja Ampat, Baliem & Banda) uphold Sasi marine conservation laws protecting Earth’s richest coral reefs.',
    ja: 'マルクとパプアの先住社会は伝統海禁法「サシ」により、地球上で最も豊かな珊瑚礁と水産資源を守り続けています。',
    zh: '马鲁古与巴布亚原住民依托传统海洋休渔禁令“萨西(Sasi)”，守护着地球上物种最丰富的珊瑚礁海域。',
    ko: '말루쿠와 파푸아의 전통 공동체는 전통 해양 보존 법규 ‘사시(Sasi)’를 통해 지구상 가장 풍부한 산호초를 지키고 있습니다.',
    fr: 'Les communautés de Moluques et Papouasie appliquent la loi coutumière Sasi pour protéger les récifs coralliens les plus riches du monde.',
  },
};

export const CURATED_DEMOGRAPHY_I18N: Record<string, Localized5<string>> = {
  'danau-toba': {
    en: 'Predominantly inhabited by the Batak Toba community around Parapat and Samosir Island, keeping Rumah Bolon architecture, Ulos textiles, and lake heritage alive.',
    ja: 'パラパットからサモシル島にかけてバタック・トバ族が暮らし、伝統家屋ルマ・ボロンや織物ウロス、湖の文化を守っています。',
    zh: '帕拉帕特与沙摩西岛主要居住着多巴巴塔克人，至今传承波隆传统木屋、乌洛斯手织布与火山湖文化。',
    ko: '파라팟과 사모시르 섬 일대에 바탁 토바 공동체가 거주하며 전통 가옥 루마 볼론, 울로스 직물 및 호수 문화를 계승합니다.',
    fr: 'Peuplé majoritairement par les Batak Toba entre Parapat et Samosir, préservant maisons Rumah Bolon, tissus Ulos et vie lacustre.',
  },
  'candi-borobudur': {
    en: 'Agrarian Magelang communities and surrounding cultural villages sustain stone carving, pottery crafts, and annual Vesak heritage celebrations.',
    ja: 'マゲランの農村と周辺観光村が、石彫芸術・伝統陶器・毎年恒例のウェサック祭を現代に伝えています。',
    zh: '马格朗当地农耕村落世代传承石雕艺术、卡松岸陶器制作与一年一度的婆罗浮屠卫塞节庆典。',
    ko: '마겔랑의 농경 마을과 주변 문화 마을 주민들이 석조 공예, 도자기 및 연례 베삭 축제를 이어가고 있습니다.',
    fr: 'Les villages ruraux de Magelang perpétuent sculpture sur pierre, poterie artisanale et célébrations du Vesak autour du temple.',
  },
  'raja-ampat': {
    en: 'Coastal Papuan customary clans enforce the seasonal "Sasi" marine conservation rule to keep coral reefs and fish stocks flourishing.',
    ja: '沿岸パプアの部族社会が伝統禁漁ルール「サシ」を実践し、珊瑚礁と魚類の持続可能性を守っています。',
    zh: '沿海巴布亚原住民严格遵守季节性禁渔规约“萨西(Sasi)”，实现珊瑚礁生态与渔业资源的可持续共存。',
    ko: '파푸아 해안 원주민 공동체가 전통 보존 규범 ‘사시(Sasi)’를 실천해 산호초와 해양 생태계의 지속 가능성을 지킵니다.',
    fr: 'Les clans côtiers papous appliquent le code coutumier « Sasi » garantissant le renouvellement des poissons et récifs.',
  },
  'taman-nasional-komodo': {
    en: 'Labuan Bajo coastal residents and the indigenous Ata Modo people of Komodo-Rinca coexist peacefully with wild Komodo dragons and Phinisi maritime life.',
    ja: 'ラブハン・バジョやリンチャ・コモド島の先住民族アタ・モドは、野生のコモドドラゴンと共生し海洋文化を守っています。',
    zh: '纳闽巴霍居民与科莫多本土阿塔莫多族群（Ata Modo）世代与科莫多巨蜥和谐共处并传承传统木帆船文化。',
    ko: '라부안 바조 주민과 코모도·린차 원주민 아타 모도(Ata Modo) 부족이 코모도왕도깨비 및 피니시 선박과 조화롭게 공존합니다.',
    fr: 'Les habitants de Labuan Bajo et le peuple autochtone Ata Modo coexistent pacifiquement avec les dragons anciens de Komodo.',
  },
  'tana-toraja': {
    en: 'Highland Torajan communities reside in Tongkonan timber villages known for Pa’ssura geometric woodcarvings, handweaving, and Rambu Solo ceremonies.',
    ja: 'トラジャ高地の村々では伝統家屋トンコナンを中心に木彫パッスラや織物、伝統儀礼ランブ・ソロが受け継がれています。',
    zh: '托拉雅人居住在高山船形屋（Tongkonan）村落，以几何木雕、手织布与隆重的传统礼仪闻名。',
    ko: '토라자 고원 주민들은 통코난 전통 가옥 마을을 이루며 목각 문양 파수라, 직물 공예, 람부 솔로 전통 의식을 이어갑니다.',
    fr: 'Les communautés Toraja vivent dans les villages de maisons Tongkonan réputées pour leurs bois sculptés Pa’ssura et tissages.',
  },
  'pura-luhur-uluwatu': {
    en: 'The customary village community of Pecatu protects the clifftop sea temple, community-staged Kecak Ramayana dances, and coastal traditions.',
    ja: 'ペチャトゥ慣習村の人々が断崖の古社、住民によるケチャック舞踊、海岸の伝統規範を守り続けています。',
    zh: '巴厘佩恰图传统村落守护着悬崖古庙、村民集体演绎的凯卡克舞剧与海岸信仰礼仪。',
    ko: '발리 페차투 전통 마을 공동체가 절벽 해안 사원과 마을 합창 케착 댄스, 해안 전통을 지켜나가고 있습니다.',
    fr: 'Le village coutumier de Pecatu veille sur le temple sur falaise, la danse collective Kecak et les rites côtiers.',
  },
  bromo: {
    en: 'The indigenous Tengger people inhabit the caldera slopes as highland farmers and custodians of the annual Yadnya Kasada thanksgiving ritual.',
    ja: 'カルデラ斜面に暮らすテンゲル族は高地農業を営み、毎年恒例の感謝祭ヤドニャ・カサダを守り続けています。',
    zh: '腾格尔族人世居火山口高坡，以高原农耕为生并守护一年一度的卡萨达祭典传统。',
    ko: '칼데라 비탈에 거주하는 텡게르족은 고원 농업을 일구며 매년 야드냐 카사다 감사 의식을 지켜갑니다.',
    fr: 'Le peuple Tengger cultive les pentes de la caldeira et perpétue chaque année le rituel d’offrande Yadnya Kasada.',
  },
};

export const PILLARS_I18N: Localized5<
  { badge: string; title: string; desc: string }[]
> = {
  en: [
    {
      badge: 'Pillar 1 • 3D Map',
      title: '3D Globe of 30 Destinations',
      desc: 'All 30 tourism spots appear directly on the interactive 3D & 2D map.',
    },
    {
      badge: 'Pillar 2 • QR Code',
      title: 'Per-Destination QR Codes',
      desc: 'Scan on site to immediately launch the destination’s story.',
    },
    {
      badge: 'Pillar 3 • Animation',
      title: 'Educational Video Stories',
      desc: 'History, local culture, and practical info with multi-language subtitles.',
    },
    {
      badge: 'Pillar 4 • Quests',
      title: 'Quizzes & Digital Medals',
      desc: 'Earn XP, unlock digital badges, and climb explorer rankings.',
    },
  ],
  ja: [
    { badge: '柱 1 • 3Dマップ', title: '30か所の3D地球儀マップ', desc: '全30観光地が3D・2Dマップに直接表示されます。' },
    { badge: '柱 2 • QRコード', title: '各観光地の専用QRコード', desc: '現地でスキャンするだけで解説画面がすぐ開きます。' },
    { badge: '柱 3 • アニメ', title: '歴史・文化の解説アニメ', desc: '各地の歴史や暮らしを多言語字幕付きで楽しく学べます。' },
    { badge: '柱 4 • クエスト', title: 'クイズ＆デジタルメダル', desc: 'XPを集めてデジタル勲章を獲得しランキング上位を目指そう。' },
  ],
  zh: [
    { badge: '支柱 1 • 3D地图', title: '30大景点 3D 立体地球', desc: '所有精选景点直接在3D与2D地图上直观呈现。' },
    { badge: '支柱 2 • 二维码', title: '一景一码永久直达', desc: '现场手机扫码即刻开启景点科普故事，无需下载应用。' },
    { badge: '支柱 3 • 科普动画', title: '多语字幕文旅动画', desc: '轻松看懂景点历史沿革、人文风貌与实用游玩贴士。' },
    { badge: '支柱 4 • 任务勋章', title: '趣味问答与数字奖章', desc: '答题打卡累积 XP 经验，收集成就徽章并攀升排行榜。' },
  ],
  ko: [
    { badge: '축 1 • 3D 지도', title: '30개 명소 3D 지구본', desc: '모든 30개 관광지가 3D 및 2D 지도에 바로 표시됩니다.' },
    { badge: '축 2 • QR 코드', title: '명소별 고유 QR 코드', desc: '현장에서 스캔 즉시 해당 관광지의 이야기를 재생합니다.' },
    { badge: '축 3 • 애니메이션', title: '교육용 스토리 영상', desc: '역사, 지역 문화 및 방문 팁을 다국어 자막과 함께 제공합니다.' },
    { badge: '축 4 • 퀘스트', title: '퀴즈 & 디지털 메달', desc: 'XP를 모으고 디지털 배지를 획득하며 랭킹에 도전하세요.' },
  ],
  fr: [
    { badge: 'Pilier 1 • Carte 3D', title: 'Globe 3D de 30 Lieux', desc: 'Tous les sites s’affichent directement sur la carte 3D et 2D.' },
    { badge: 'Pilier 2 • Code QR', title: 'QR Code par Destination', desc: 'Scannez sur place pour ouvrir instantanément l’histoire du site.' },
    { badge: 'Pilier 3 • Vidéo', title: 'Animations Éducatives', desc: 'Histoire, population et infos avec sous-titres multilingues.' },
    { badge: 'Pilier 4 • Quêtes', title: 'Quiz & Médailles Digitales', desc: 'Cumulez des XP, débloquez les badges et grimpez au classement.' },
  ],
};

export const HELP_RULES_I18N: Localized5<{ lead: string; text: string }[]> = {
  en: [
    { lead: 'Single Source of Truth:', text: '3D map pins, directory cards, details, and QR codes pull from one unified dataset.' },
    { lead: 'Permanent QR URLs:', text: 'Each QR encodes /destinasi/{slug} so content updates live without reprinting signs.' },
    { lead: 'Animation + Subtitles + Fallback:', text: 'QR scans launch fullscreen video with multi-language subtitles and offline poster fallback.' },
    { lead: 'Accessibility First:', text: 'Keyboard navigation, alternative list views, high contrast, and large text modes included.' },
  ],
  ja: [
    { lead: '一元化されたデータ：', text: '3Dピン、一覧、詳細ページ、QRコードはすべて共通のマスターデータを使用します。' },
    { lead: '恒久QR URL：', text: '各QRは /destinasi/{slug} を指すため、看板の再印刷なしで内容を最新化できます。' },
    { lead: '多言語字幕＆オフライン対応：', text: 'QRスキャン時に全画面動画と翻訳字幕が起動し、通信不良時は代替ポスターを表示します。' },
    { lead: 'バリアフリー設計：', text: 'キーボード操作、リスト代替選択、高コントラスト、文字拡大モードに対応しています。' },
  ],
  zh: [
    { lead: '统一数据源：', text: '3D 地图标点、景点列表、详情百科及二维码均调用同一份精准数据集。' },
    { lead: '永久直达链接：', text: '每个二维码对应固定网址 /destinasi/{slug}，内容可在线更新而无需重印展牌。' },
    { lead: '多语字幕与离线容错：', text: '扫码自动进入全屏播放并提供多语字幕；信号不佳时自动降级展示图文海报。' },
    { lead: '无障碍设计：', text: '提供键盘导航、替代下拉清单、高对比度配色及大字体阅读模式。' },
  ],
  ko: [
    { lead: '단일 데이터 소스:', text: '3D 지도 마커, 목록, 상세 정보 및 QR 코드는 동일한 통합 데이터에서 제공됩니다.' },
    { lead: '영구 QR 링크:', text: '각 QR은 /destinasi/{slug} URL을 담아 현장 안내판을 다시 인쇄할 필요가 없습니다.' },
    { lead: '다국어 자막 & 오프라인 폴백:', text: 'QR 스캔 시 전체화면 영상과 자막이 열리며, 연결이 불안정해도 대체 포스터와 설명을 제공합니다.' },
    { lead: '접근성 지원:', text: '키보드 탐색, 목록 선택 패널, 고대비 모드 및 큰 글씨 설정을 제공합니다.' },
  ],
  fr: [
    { lead: 'Source de données unique :', text: 'Marqueurs 3D, catalogue, fiches et Codes QR partagent une base centralisée.' },
    { lead: 'URL QR permanentes :', text: 'Chaque QR pointe vers /destinasi/{slug}, permettant des mises à jour sans réimpression.' },
    { lead: 'Vidéo, sous-titres & secours :', text: 'Le scan ouvre la vidéo plein écran avec sous-titres traduits et affiche de secours hors ligne.' },
    { lead: 'Accessibilité intégrée :', text: 'Navigation clavier, sélecteur alternatif, contraste élevé et texte agrandi inclus.' },
  ],
};

export const HELP_FAQ_I18N: Localized5<{ q: string; a: string }[]> = {
  en: [
    { q: 'Do I have to open an island category first to see destination names on the 3D map?', a: 'No. All 30 destination markers and labels appear directly on the map. Region chips serve as quick filters.' },
    { q: 'What happens when I scan a destination QR Code?', a: 'The app shows a brief Logo Intro and Onboarding guide, then launches fullscreen educational animation before showing the full destination page.' },
    { q: 'How do subtitles work for international visitors?', a: 'The animations are voiced in Indonesian. Choosing English, Japanese, Chinese, Korean, or French automatically turns on translated subtitles (CC), and you can switch subtitle languages anytime on the video player.' },
    { q: 'Why does the platform use on-site QR scanning instead of camera object recognition?', a: 'Live object scanning requires steady high-speed internet and huge visual databases to avoid confusing similar monuments like historical temples, whereas rural tourism spots often have weak signal.' },
    { q: 'How are Quest progress and digital medals calculated?', a: 'Opening unique destinations and passing 10-question quizzes awards XP once per spot (anti-duplication) and unlocks digital medals automatically.' },
    { q: 'Is my progress saved if I refresh the browser?', a: 'Yes! Your explorations, XP, medals, uploaded photos, reminders, and language preferences are saved locally in browser Local Storage.' },
  ],
  ja: [
    { q: '3Dマップで観光地名を見るには先に島を選ぶ必要がありますか？', a: 'いいえ。30か所すべてのピンと名称が地図上に直接表示されます。地域ボタンは絞り込み用です。' },
    { q: '現地でQRコードをスキャンするとどうなりますか？', a: 'ロゴ演出と簡単ガイドの後、教育アニメが全画面で再生され、閉じると観光地詳細ページが表示されます。' },
    { q: 'インドネシア語が分からなくても動画を楽しめますか？', a: 'はい！日本語・英語・中国語・韓国語・フランス語に切り替えると動画プレイヤーの翻訳字幕(CC)が自動で有効になり、再生中でも字幕言語を切り替えられます。' },
    { q: 'なぜ建物カメラ認識ではなく現地QRコードなのですか？', a: '建物認識は安定した高速通信と膨大な比較DBが必要で、通信が弱い観光地や似た寺院の誤認が起きやすいためです。' },
    { q: 'クエストとデジタルメダルはどう集計されますか？', a: '異なる観光地を開く・10問クイズに合格することで重複なくXPが加算され、条件を満たすとメダルが自動解放されます。' },
    { q: 'ページを更新しても記録は残りますか？', a: 'はい。探索履歴、XP、メダル、言語・字幕設定はブラウザのローカルストレージに保存されます。' },
  ],
  zh: [
    { q: '在3D地图上需要先点开岛屿分类才能看到景点名称吗？', a: '不需要。全部30个目的地标点和名称会直接显示在地图上，岛屿按钮仅作快速筛选使用。' },
    { q: '扫描景点二维码后会发生什么？', a: '应用会呈现优雅的片头动画与快速引导，随后全屏播放科普视频；关闭视频后停留在景点详情与问答页面。' },
    { q: '动画是印尼语配音，外国游客怎么看懂？', a: '当您切换至中文、英语、日语、韩语或法语时，视频播放器会自动开启对应语言的同步字幕 (CC)，也可在播放界面随时开关或切换字幕语言。' },
    { q: '为什么采用现场扫码而不是拍照识别建筑？', a: '拍照识物需要稳定联网及海量建筑图像库（易混淆相似寺庙），而自然景区信号往往有限，扫码直达更稳定。' },
    { q: '任务和徽章如何计算积分？', a: '系统自带防重复机制，访问新景点与通过10题问答可获得经验值并自动点亮数字奖章。' },
    { q: '刷新网页后我的进度会丢失吗？', a: '不会。所有探索足迹、经验值、奖章、上传记录与语言设置均保存在浏览器本地存储中。' },
  ],
  ko: [
    { q: '3D 지도에서 명소 이름을 보려면 섬 카테고리를 먼저 열어야 하나요?', a: '아니요. 30개 모든 명소 핀과 이름이 지도에 바로 표시되며, 권역 필터는 원하는 지역만 모아볼 때 사용합니다.' },
    { q: '현장 QR 코드를 스캔하면 어떻게 작동하나요?', a: '브랜드 인트로와 온보딩 후 전체화면 교육 애니메이션이 자동 재생되며, 영상을 닫으면 해당 명소의 상세 안내 및 퀴즈 화면으로 이어집니다.' },
    { q: '영상이 인도네시아어인데 외국인 관광객은 자막을 볼 수 있나요?', a: '네! 한국어·영어·일본어·중국어·프랑스어를 선택하면 동영상 자막(CC)이 자동으로 켜지며, 플레이어에서 직접 자막 언어를 바꿀 수도 있습니다.' },
    { q: '건물 카메라 인식 대신 현장 QR 방식을 쓰는 이유는 무엇인가요?', a: '사물 인식은 안정적인 인터넷과 비슷한 사원 등을 구분할 초대형 DB가 필요해 신호가 약한 관광지에서는 오류가 잦기 때문입니다.' },
    { q: '퀘스트와 디지털 메달은 어떻게 획득하나요?', a: '중복 방지 규칙이 적용되어 새 명소를 열거나 10문제 퀴즈를 통과할 때마다 XP와 메달이 자동으로 누적됩니다.' },
    { q: '새로고침해도 진행 기록이 유지되나요?', a: '네, 모든 탐험 기록, XP, 배지, 언어 및 자막 설정은 브라우저 로컬 저장소에 안전하게 보관됩니다.' },
  ],
  fr: [
    { q: 'Faut-il d’abord ouvrir une île pour voir les noms sur la carte 3D ?', a: 'Non. Les 30 destinations et leurs marqueurs apparaissent directement sur la carte. Les filtres régionaux restent optionnels.' },
    { q: 'Que se passe-t-il après le scan d’un Code QR sur place ?', a: 'L’introduction animée s’affiche suivie de la vidéo éducative en plein écran ; à la fermeture, vous accédez à la fiche complète et au quiz.' },
    { q: 'Comment fonctionnent les sous-titres pour les visiteurs étrangers ?', a: 'L’audio étant en indonésien, choisir Français, Anglais, Japonais, Chinois ou Coréen active automatiquement les sous-titres traduits (CC) sur le lecteur.' },
    { q: 'Pourquoi utiliser le QR Code plutôt que la reconnaissance d’objets par caméra ?', a: 'La reconnaissance visuelle exige un réseau stable et une base immense pour ne pas confondre des temples similaires, ce qui échoue en zone isolée.' },
    { q: 'Comment les quêtes et médailles sont-elles calculées ?', a: 'Chaque nouveau lieu visité et chaque quiz de 10 questions réussi créditent des XP (sans doublon) et débloquent les médailles.' },
    { q: 'Ma progression est-elle conservée après actualisation ?', a: 'Oui, toutes vos découvertes, XP, médailles, envois et préférences de langue sont stockés localement dans votre navigateur.' },
  ],
};

export const ONB_SLIDES_I18N: Localized5<
  { badge: string; title: string; speech: string }[]
> = {
  en: [
    {
      badge: 'Step 1 • 3D Map & 6 Regions',
      title: 'Explore 30 Destinations on an Interactive Map',
      speech: 'Tap an island below to preview regional highlights across Indonesia!',
    },
    {
      badge: 'Step 2 • QR Animations & Subtitles',
      title: 'Scan QR Codes at Tourism Sites',
      speech: 'No app download required! Try the QR test button below — subtitles included.',
    },
    {
      badge: 'Step 3 • Avatar & Quiz Missions',
      title: 'Pick Your Avatar & Begin Exploring',
      speech: 'Choose your explorer avatar now — 10-question quizzes & 7 digital medals await!',
    },
  ],
  ja: [
    {
      badge: 'ステップ 1 • 3Dマップ & 6エリア',
      title: '30の観光地をインタラクティブ地図で巡る',
      speech: '下の島をタップして各地の見どころをチェックしてみてください！',
    },
    {
      badge: 'ステップ 2 • 現地QR & 多言語字幕',
      title: '観光地のQRコードをスキャン',
      speech: 'アプリ不要！下のテストボタンでQRスキャン体験をお試しください。',
    },
    {
      badge: 'ステップ 3 • アバター & クイズ任務',
      title: 'アバターを選んで冒険を始めよう',
      speech: '相棒アバターを選んで、10問クイズと7つのメダル獲得に挑戦しましょう！',
    },
  ],
  zh: [
    {
      badge: '第 1 步 • 3D 地图与六大区',
      title: '在互动地图探索 30 个精选目的地',
      speech: '点击下方任意岛屿即可预览当地最具代表性的风貌！',
    },
    {
      badge: '第 2 步 • 扫码动画与多语字幕',
      title: '现场扫描景点二维码',
      speech: '无需下载 App！点击下方测试按钮即可体验扫码播放多语字幕动画。',
    },
    {
      badge: '第 3 步 • 角色与趣味问答',
      title: '挑选探险角色开启千岛之旅',
      speech: '立即挑选专属头像 — 10 题科普问答与 7 枚数字徽章等您解锁！',
    },
  ],
  ko: [
    {
      badge: '1단계 • 3D 지도 & 6대 권역',
      title: '인터랙티브 지도로 30개 명소 탐험',
      speech: '아래 섬을 터치해 각 지역의 대표 관광지를 미리 확인해 보세요!',
    },
    {
      badge: '2단계 • 현장 QR & 다국어 자막',
      title: '관광지 현장에서 QR 스캔',
      speech: '앱 설치 없이 스캔하세요! 아래 버튼으로 다국어 자막 QR 체험이 가능합니다.',
    },
    {
      badge: '3단계 • 캐릭터 & 퀴즈 미션',
      title: '캐릭터를 선택하고 여행 시작하기',
      speech: '탐험가 아바타를 선택하세요 — 10문제 퀴즈와 7종 메달이 기다립니다!',
    },
  ],
  fr: [
    {
      badge: 'Étape 1 • Carte 3D & 6 Régions',
      title: 'Explorez 30 Lieux sur la Carte Interactive',
      speech: 'Touchez une île ci-dessous pour découvrir les trésors de chaque région !',
    },
    {
      badge: 'Étape 2 • Animations QR & Sous-titres',
      title: 'Scannez les Codes QR sur Site',
      speech: 'Sans installation ! Essayez le bouton test ci-dessous pour simuler un scan.',
    },
    {
      badge: 'Étape 3 • Avatar & Quêtes Quiz',
      title: 'Choisissez Votre Avatar et Démarrez',
      speech: 'Choisissez votre explorateur — quiz de 10 questions et 7 médailles vous attendent !',
    },
  ],
};

export const ONB_SPOTLIGHTS_I18N: Record<
  RegionId,
  Localized5<{ shortLabel: string; greeting: string }>
> = {
  sumatera: {
    en: { shortLabel: 'Sumatra', greeting: 'World’s largest volcanic caldera lake in North Sumatra!' },
    ja: { shortLabel: 'スマトラ', greeting: '世界最大のカルデラ火山湖が北スマトラに！' },
    zh: { shortLabel: '苏门答腊', greeting: '北苏门答腊世界最大的火山破火山口湖！' },
    ko: { shortLabel: '수마트라', greeting: '북수마트라의 세계 최대 화산 칼데라 호수!' },
    fr: { shortLabel: 'Sumatra', greeting: 'Le plus grand lac de caldeira volcanique au monde !' },
  },
  jawa: {
    en: { shortLabel: 'Java', greeting: 'Trace grand relief stories at Borobudur Temple!' },
    ja: { shortLabel: 'ジャワ', greeting: 'ボロブドゥール遺跡の荘厳なレリーフ物語へ！' },
    zh: { shortLabel: '爪哇岛', greeting: '探寻婆罗浮屠浮雕承载的古代智慧！' },
    ko: { shortLabel: '자바', greeting: '보로부두르 사원의 장엄한 부조 이야기를 따라가 보세요!' },
    fr: { shortLabel: 'Java', greeting: 'Suivez les bas-reliefs sacrés du temple de Borobudur !' },
  },
  kalimantan: {
    en: { shortLabel: 'Kalimantan', greeting: 'Dive with sea turtles around the Derawan Islands!' },
    ja: { shortLabel: 'カリマンタン', greeting: 'デラワン諸島の珊瑚礁とウミガメに出会おう！' },
    zh: { shortLabel: '加里曼丹', greeting: '畅游德拉旺群岛与海龟伴游的珊瑚海域！' },
    ko: { shortLabel: '칼리만탄', greeting: '데라완 제도의 맑은 바다와 산호초를 탐험하세요!' },
    fr: { shortLabel: 'Kalimantan', greeting: 'Plongez parmi les coraux et tortues de Derawan !' },
  },
  sulawesi: {
    en: { shortLabel: 'Sulawesi', greeting: 'See iconic Tongkonan roofs & Toraja customs!' },
    ja: { shortLabel: 'スラウェシ', greeting: 'トラジャの象徴的なトンコナン建築と伝統に触れよう！' },
    zh: { shortLabel: '苏拉威西', greeting: '欣赏标志性的托拉雅船形屋与民俗文化！' },
    ko: { shortLabel: '술라웨시', greeting: '타나 토라자의 상징 통코난 지붕과 전통 문화를 만나보세요!' },
    fr: { shortLabel: 'Sulawesi', greeting: 'Découvrez les toits Tongkonan et rites de Tana Toraja !' },
  },
  'bali-nusa-tenggara': {
    en: { shortLabel: 'Bali & Nusra', greeting: 'Meet prehistoric Komodo dragons in East Nusa Tenggara!' },
    ja: { shortLabel: 'バリ・ヌスラ', greeting: '野生のコモドドラゴンが生息する秘境へ！' },
    zh: { shortLabel: '巴厘与努沙', greeting: '探访东努沙登加拉史前科莫多巨蜥家园！' },
    ko: { shortLabel: '발리·누사', greeting: '동누사틍가라에서 고대 코모도왕도깨비를 만나보세요!' },
    fr: { shortLabel: 'Bali & Nusra', greeting: 'Rencontrez les dragons préhistoriques de Komodo !' },
  },
  'maluku-papua': {
    en: { shortLabel: 'Maluku & Papua', greeting: 'Emerald karst lagoons of Raja Ampat in Southwest Papua!' },
    ja: { shortLabel: 'マルク・パプア', greeting: '南西パプア・ラジャアンパットの翡翠の海と岩礁！' },
    zh: { shortLabel: '马鲁古与巴布亚', greeting: '西南巴布亚翡翠般的四王群岛喀斯特群峰！' },
    ko: { shortLabel: '말루쿠·파푸아', greeting: '남서파푸아 라자암팟의 에메랄드 카르스트 라군!' },
    fr: { shortLabel: 'Moluques & Papouasie', greeting: 'Lagons émeraude et karsts de Raja Ampat en Papouasie !' },
  },
};
