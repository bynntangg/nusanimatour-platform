import type { MascotPose } from '../../components/NusaMascot';
import type { Localized5 } from './regionsQuestsBadges';

export interface LocalizedMascotStep {
  title: string;
  body: string;
  pose: MascotPose;
  poseLabel: string;
}

export interface LocalizedMascotPageGuide {
  heading: string;
  teaser: string;
  steps: LocalizedMascotStep[];
}

export interface LocalizedMascotQa {
  id: string;
  question: string;
  answer: string;
  pose: MascotPose;
  poseLabel: string;
  route?: string;
  routeLabel?: string;
}

export interface LocalizedMascotTour {
  route: string;
  title: string;
  explanation: string;
  pose: MascotPose;
  poseLabel: string;
}

export interface LocalizedMascotPack {
  teaserHome: string;
  tourStops: LocalizedMascotTour[];
  qaTopics: LocalizedMascotQa[];
  guides: Record<'home' | 'explore' | 'detail' | 'destinasi' | 'qr' | 'quest' | 'events' | 'default', LocalizedMascotPageGuide>;
}

export const MASCOT_I18N: Localized5<LocalizedMascotPack> = {
  en: {
    teaserHome: 'Hi! I’m Nusa. Tap me for an interactive guide!',
    tourStops: [
      {
        route: '/',
        title: '1. Home',
        explanation: 'Your main gateway to NUSANIMATOUR! Explore 4 core pillars, search destinations, or launch Explore Now.',
        pose: 'welcome',
        poseLabel: 'Warm Greeting',
      },
      {
        route: '/explore',
        title: '2. 3D Map Explore',
        explanation: 'Rotate and zoom the 3D Indonesia Globe! All 30 destination pins appear directly—tap any pin or label.',
        pose: 'pointing',
        poseLabel: 'Pointing to 3D Map',
      },
      {
        route: '/qr',
        title: '3. QR Code Hub',
        explanation: 'Every destination has a permanent QR link. Visitors scan on site to launch video animations & multi-language subtitles.',
        pose: 'camera',
        poseLabel: 'Scanning QR Code',
      },
      {
        route: '/quest',
        title: '4. NUSANIMATOUR QUEST',
        explanation: 'Each unique spot & quiz passed awards XP without duplication to unlock digital medals & climb ranks!',
        pose: 'celebrate',
        poseLabel: 'Celebrating Progress',
      },
    ],
    qaTopics: [
      {
        id: 'qa-globe',
        question: 'How do I use the 3D Map?',
        answer: 'Open Explore, drag to rotate, or pinch / press + - to zoom. Click any of the 30 labels directly or pick from the side selector.',
        pose: 'pointing',
        poseLabel: 'Guiding 3D Map',
        route: '/explore',
        routeLabel: 'Open 3D Map',
      },
      {
        id: 'qa-qr',
        question: 'How do QR Codes & Subtitles work together?',
        answer: 'Scanning a site QR opens fullscreen educational animation. Switch language in the top navbar anytime to auto-enable video subtitles!',
        pose: 'camera',
        poseLabel: 'QR & Subtitle Demo',
        route: '/qr',
        routeLabel: 'View All QR Codes',
      },
      {
        id: 'qa-scan-revision',
        question: 'Why scan QR codes instead of camera building scan?',
        answer: 'Object recognition needs reliable mobile internet and massive visual databases to tell similar temples apart—QR works smoothly on site.',
        pose: 'magnifying',
        poseLabel: 'Explaining Design',
        route: '/qr',
        routeLabel: 'Read QR Explanation',
      },
      {
        id: 'qa-media',
        question: 'How do I upload my own travel photos or clips?',
        answer: 'Open any destination detail page and scroll to "Upload Visit Photos & Animations" to add memories (+20 XP on first upload!).',
        pose: 'reading',
        poseLabel: 'Reading Upload Guide',
        route: '/destinasi/raja-ampat',
        routeLabel: 'View Sample Detail',
      },
      {
        id: 'qa-quest',
        question: 'How do I earn Digital Medals & Rank up?',
        answer: 'Visit distinct destinations and pass 10-question quizzes in Destination Detail or Quest Arena to gain XP and medals!',
        pose: 'celebrate',
        poseLabel: 'Medal Celebration',
        route: '/quest',
        routeLabel: 'Open Quests',
      },
      {
        id: 'qa-a11y',
        question: 'Where can I change language, subtitles, text size & contrast?',
        answer: 'Tap the Language button in the top header (or center mobile button) anytime, or open Settings for text size, high contrast & motion.',
        pose: 'magnifying',
        poseLabel: 'Accessibility Settings',
        route: '/pengaturan',
        routeLabel: 'Open Settings',
      },
    ],
    guides: {
      home: {
        heading: 'Welcome to NUSANIMATOUR!',
        teaser: 'Hi! I’m Nusa. Tap me for an interactive guide!',
        steps: [
          { title: 'Start with Explore Now', body: 'Click Explore Now or type a place in search to dive into 30 Indonesian destinations.', pose: 'welcome', poseLabel: 'Waving Hello' },
          { title: 'Switch Language & Subtitles', body: 'Use the Language button on the yellow top bar to translate all pages and enable video subtitles.', pose: 'pointing', poseLabel: 'Showing Controls' },
          { title: 'Track Explorer Progress', body: 'Check your level, XP, and medals right inside the dashboard stats card.', pose: 'celebrate', poseLabel: 'Cheering You On' },
        ],
      },
      explore: {
        heading: '3D Map Exploration Guide',
        teaser: 'Drag the globe, tap pins directly, or filter by island!',
        steps: [
          { title: '30 Direct Destination Pins', body: 'All 30 labels and markers display directly without needing to unlock islands first.', pose: 'magnifying', poseLabel: 'Observing 30 Pins' },
          { title: 'Rotate, Zoom & Tap', body: 'Drag to spin, pinch or click +/- to zoom, and tap any label to watch its video & facts.', pose: 'pointing', poseLabel: 'Pointing to Pins' },
          { title: 'Quick Selector & 2D Mode', body: 'Use the dropdown list on the right (or below on mobile) or switch to 2D Map anytime.', pose: 'reading', poseLabel: 'Reading Options' },
        ],
      },
      detail: {
        heading: 'Destination Detail Guide',
        teaser: 'Animation & subtitles at top, plus quiz, gallery & GPS!',
        steps: [
          { title: 'Animation + Multi-Language CC', body: 'Click CC on the player to toggle subtitles or switch languages while watching the Indonesian animation.', pose: 'camera', poseLabel: 'Video & Subtitles' },
          { title: 'Insights, Quiz & Upload', body: 'Read history & local culture, pass the 10-question quiz (+60 XP), or upload your visit photos (+20 XP).', pose: 'reading', poseLabel: 'Reading & Quiz' },
          { title: 'GPS Map & Nearby Places', body: 'Inspect WGS-84 coordinates, open Google Maps navigation, or hop to 3 nearby spots.', pose: 'pointing', poseLabel: 'Navigation Guide' },
        ],
      },
      destinasi: {
        heading: '30 Destinations Catalog Guide',
        teaser: 'Search, filter by region/theme, or save favorites!',
        steps: [
          { title: 'Search & Smart Filter', body: 'Use Search or the Filter button to sort by Sumatra, Java, Kalimantan, Sulawesi, Bali-Nusra, or Maluku-Papua.', pose: 'magnifying', poseLabel: 'Searching Places' },
          { title: 'Bookmark & Open', body: 'Tap the bookmark icon to save spots or click View Destination to start watching.', pose: 'pointing', poseLabel: 'Opening Card' },
        ],
      },
      qr: {
        heading: 'QR Code System Guide',
        teaser: 'Every spot has a unique QR Code. Try simulating one here!',
        steps: [
          { title: 'One QR = One Destination', body: 'Each QR encodes a permanent /destinasi/{slug} URL ready for signage SVG export.', pose: 'camera', poseLabel: 'Holding QR Scanner' },
          { title: 'Quick Simulation Shortcuts', body: 'Tap any QR simulation button or paste a URL to test the full QR arrival experience.', pose: 'pointing', poseLabel: 'Testing QR Flow' },
        ],
      },
      quest: {
        heading: 'NUSANIMATOUR QUEST Guide',
        teaser: 'Explore spots & pass quizzes to earn medals and XP!',
        steps: [
          { title: 'Exploration Challenges & Quizzes', body: 'Complete regional/category challenges and pass quizzes in the Arena to collect 7 digital medals.', pose: 'celebrate', poseLabel: 'Challenge Ready' },
          { title: 'Anti-Duplication Rules', body: 'XP is awarded once per destination or quiz so leaderboard rankings remain fair.', pose: 'magnifying', poseLabel: 'Fair Scoring' },
        ],
      },
      events: {
        heading: 'Event Discovery Guide',
        teaser: 'Filter upcoming cultural events or set local reminders!',
        steps: [
          { title: 'Status & Period Filters', body: 'Browse Upcoming, Ongoing, or 2027 Curated events across every Indonesian region.', pose: 'magnifying', poseLabel: 'Browsing Events' },
          { title: 'Event Details & Reminders', body: 'Click any event title or Event Details to see ticket info and save a local reminder.', pose: 'pointing', poseLabel: 'Saving Reminder' },
        ],
      },
      default: {
        heading: 'Hi! I’m Nusa, Your NUSANIMATOUR Guide',
        teaser: 'Click me anytime to understand features!',
        steps: [
          { title: 'Passport, Settings & Help', body: 'Customize language, subtitles, text size, contrast, and pick your explorer character in Profile.', pose: 'reading', poseLabel: 'Reading Guide' },
          { title: 'Start Interactive Tour', body: 'Switch to the Web Tour tab above for a 4-stop guided tour across the platform.', pose: 'celebrate', poseLabel: 'Ready to Tour!' },
        ],
      },
    },
  },
  ja: {
    teaserHome: 'こんにちは！ヌサです。クリックで案内します！',
    tourStops: [
      { route: '/', title: '1. ホーム', explanation: 'NUSANIMATOURの玄関口です。特徴確認・検索・3D探索をすぐ開始できます。', pose: 'welcome', poseLabel: 'あいさつ' },
      { route: '/explore', title: '2. 3Dマップ探索', explanation: '3D地球儀を回転・拡大して全30観光地を直接選択できます！', pose: 'pointing', poseLabel: '3Dマップ案内' },
      { route: '/qr', title: '3. QRコードハブ', explanation: '各地点の専用QRを現地で読み取ると多言語字幕付きアニメが起動します。', pose: 'camera', poseLabel: 'QRスキャン' },
      { route: '/quest', title: '4. クエスト', explanation: '観光地巡りとクイズ合格でXPや7個のメダルを獲得しよう！', pose: 'celebrate', poseLabel: '達成のお祝い' },
    ],
    qaTopics: [
      { id: 'qa-globe', question: '3Dマップの操作方法は？', answer: 'ドラッグで回転、+/-やピンチで拡大縮小できます。30か所の名前から直接開けます。', pose: 'pointing', poseLabel: 'マップ説明', route: '/explore', routeLabel: '3Dマップへ' },
      { id: 'qa-qr', question: 'QRコードと動画字幕の使い方', answer: '日本語などの外国語を選ぶと、インドネシア語解説動画に翻訳字幕(CC)が自動表示されます。', pose: 'camera', poseLabel: 'QR＆字幕説明', route: '/qr', routeLabel: 'QR一覧へ' },
      { id: 'qa-scan-revision', question: 'なぜ建物認識ではなくQR方式？', answer: '屋外認識は不安定な通信や似た寺院の誤認が起きやすいため、確実なQR方式を採用しています。', pose: 'magnifying', poseLabel: '設計理由', route: '/qr', routeLabel: '詳細を見る' },
      { id: 'qa-media', question: '旅の写真や動画を追加するには？', answer: '観光地詳細ページ下部のアップロード欄から思い出の写真・動画を投稿できます(+20 XP)。', pose: 'reading', poseLabel: '投稿ガイド', route: '/destinasi/raja-ampat', routeLabel: '詳細例を見る' },
      { id: 'qa-quest', question: 'メダルと順位を上げる方法', answer: '新しい観光地を巡り、10問クイズに合格すると自動でXPとメダルが付与されます。', pose: 'celebrate', poseLabel: 'ランクアップ', route: '/quest', routeLabel: 'クエストへ' },
      { id: 'qa-a11y', question: '文字サイズや言語の変更場所', answer: '上部ナビの言語ボタンからいつでも変更でき、設定ページでは文字拡大や高コントラストも調整可能です。', pose: 'magnifying', poseLabel: '設定案内', route: '/pengaturan', routeLabel: '設定を開く' },
    ],
    guides: {
      home: { heading: 'ホームへようこそ！', teaser: 'こんにちは！ヌサです。クリックで案内します！', steps: [{ title: '今すぐ探索へ', body: '検索バーまたは探索ボタンから30スポットをチェックしましょう。', pose: 'welcome', poseLabel: '歓迎' }, { title: '多言語・動画字幕対応', body: '黄色バーの言語ボタンでサイト全体と動画字幕を日本語等に切り替えられます。', pose: 'pointing', poseLabel: '言語機能' }, { title: '進捗を確認', body: '統計カードでレベルと獲得XPを一目で把握できます。', pose: 'celebrate', poseLabel: '応援' }] },
      explore: { heading: '3Dマップの使い方', teaser: '地球儀を動かしてピンを直接クリック！', steps: [{ title: '30スポット直接表示', body: '島カテゴリーを開かなくても全観光地がマップに表示されます。', pose: 'magnifying', poseLabel: '全30地点' }, { title: '回転・ズーム', body: 'ドラッグやピンチ/+/-で拡大し、ピンを押すと詳細を開けます。', pose: 'pointing', poseLabel: '操作方法' }, { title: 'クイック選択', body: '右パネルのプルダウンや2Dモードも活用できます。', pose: 'reading', poseLabel: '補助パネル' }] },
      detail: { heading: '観光地詳細ページ案内', teaser: '上の動画はCC字幕対応、下にクイズ・地図も！', steps: [{ title: 'アニメ & 多言語字幕', body: 'プレイヤーのCCボタンで字幕のON/OFFや字幕言語を選択できます。', pose: 'camera', poseLabel: '字幕対応動画' }, { title: '解説・クイズ・写真投稿', body: '歴史文化を読み、10問クイズ(+60 XP)や旅写真アップロード(+20 XP)を楽しもう。', pose: 'reading', poseLabel: '学習＆体験' }, { title: 'GPS座標と周辺案内', body: '正確な座標確認やGoogleマップ連携で移動も安心です。', pose: 'pointing', poseLabel: 'ルート案内' }] },
      destinasi: { heading: '観光地一覧ガイド', teaser: '検索や地域・テーマで絞り込めます！', steps: [{ title: '検索 & フィルター', body: '6地域と自然・文化・海洋などのジャンルから素早く探せます。', pose: 'magnifying', poseLabel: '絞り込み' }, { title: '保存 & 詳細表示', body: 'お気に入り登録や詳細ボタンでアニメを視聴できます。', pose: 'pointing', poseLabel: '閲覧方法' }] },
      qr: { heading: 'QRシステムガイド', teaser: '現地スキャンを体験してみよう！', steps: [{ title: '1観光地1QR', body: '恒久リンク入りQRのSVGダウンロードも可能です。', pose: 'camera', poseLabel: 'QR管理' }, { title: 'シミュレーション', body: '下のテストボタンでカメラ無しでもQR起動の流れを試せます。', pose: 'pointing', poseLabel: '体験テスト' }] },
      quest: { heading: 'クエスト案内', teaser: 'クイズと探索でメダルを集めよう！', steps: [{ title: 'ミッション達成', body: '指定条件の観光地巡りやクイズ3勝でメダルが解放されます。', pose: 'celebrate', poseLabel: 'チャレンジ' }, { title: '公平なスコア集計', body: '同じスポットで重複加算されず公平に順位を競えます。', pose: 'magnifying', poseLabel: '集計ルール' }] },
      events: { heading: 'イベント案内ガイド', teaser: 'インドネシア各地の祭りを検索・リマインド！', steps: [{ title: '期間・状態フィルター', body: '開催中・予定・2027年注目行事を地域別に絞り込めます。', pose: 'magnifying', poseLabel: '検索' }, { title: 'ローカル通知登録', body: '詳細ポップアップからお気に入り保存や開催リマインダーを設定できます。', pose: 'pointing', poseLabel: '通知設定' }] },
      default: { heading: 'ガイドのヌサにお任せ！', teaser: 'いつでもクリックでサポートします！', steps: [{ title: 'プロフィール & 設定', body: 'キャラクター選択、文字サイズ、高コントラスト、言語設定が可能です。', pose: 'reading', poseLabel: 'ガイド確認' }, { title: 'サイトツアー', body: '上のタブから4ステップのツアーを始められます。', pose: 'celebrate', poseLabel: 'ツアー開始' }] },
    },
  },
  zh: {
    teaserHome: '你好！我是向导努沙，点击查看互动导览！',
    tourStops: [
      { route: '/', title: '1. 首页', explanation: 'NUSANIMATOUR 的主入口，可搜索景点、了解四大功能或开启 3D 地图探索。', pose: 'welcome', poseLabel: '热情欢迎' },
      { route: '/explore', title: '2. 3D 地图探索', explanation: '旋转缩放 3D 地球，全部 30 个景点直接显示，点击地标即可进入！', pose: 'pointing', poseLabel: '指向3D地图' },
      { route: '/qr', title: '3. 二维码中心', explanation: '每个景点都有永久二维码，扫码即看科普动画并支持多语字幕。', pose: 'camera', poseLabel: '扫描二维码' },
      { route: '/quest', title: '4. 探险任务', explanation: '点亮新景点、通关10题问答即可防重复获得XP与数字奖章！', pose: 'celebrate', poseLabel: '庆祝成就' },
    ],
    qaTopics: [
      { id: 'qa-globe', question: '如何使用 3D 地图？', answer: '进入“3D探索”，拖动旋转地球、按钮或双指缩放，直接点击地标或从右侧下拉菜单选择景点。', pose: 'pointing', poseLabel: '地图指引', route: '/explore', routeLabel: '打开 3D 地图' },
      { id: 'qa-qr', question: '二维码与视频字幕怎么配合使用？', answer: '切换中文等非印尼语界面时，播放印尼语解说动画会自动开启对应语言字幕(CC)，也可在视频栏自由切换。', pose: 'camera', poseLabel: '二维码与字幕', route: '/qr', routeLabel: '查看全部二维码' },
      { id: 'qa-scan-revision', question: '为何采用扫码而非直接拍建筑识别？', answer: '拍照识别需高速稳定网络且易混淆相似古迹；景区信号有限，扫码一景一码更加精准稳定。', pose: 'magnifying', poseLabel: '方案说明', route: '/qr', routeLabel: '查看详情' },
      { id: 'qa-media', question: '如何上传自己的旅行照片与视频？', answer: '进入景点详情页的“上传打卡照片与旅行短片”区域即可提交（首次上传奖励 +20 XP）。', pose: 'reading', poseLabel: '上传指南', route: '/destinasi/raja-ampat', routeLabel: '查看示例页' },
      { id: 'qa-quest', question: '怎样获取成就奖章和提升排名？', answer: '探索不同景点并完成10道科普问答，系统自动累加积分并点亮徽章。', pose: 'celebrate', poseLabel: '积分攻略', route: '/quest', routeLabel: '前往任务页' },
      { id: 'qa-a11y', question: '在哪里切换语言、字幕、字号与对比度？', answer: '点击顶部黄色导航栏的“语言”按钮可快速切换语种与字幕；“设置”页支持调整大字号和高对比度。', pose: 'magnifying', poseLabel: '设置说明', route: '/pengaturan', routeLabel: '打开设置' },
    ],
    guides: {
      home: { heading: '欢迎来到 NUSANIMATOUR！', teaser: '你好！我是向导努沙，点击查看互动导览！', steps: [{ title: '开启 3D 探索', body: '点击立即探索或输入景点名称直接跳转。', pose: 'welcome', poseLabel: '热情挥手' }, { title: '多语言与视频字幕', body: '点击顶部“语言”按钮可切换全站文本及视频同期字幕。', pose: 'pointing', poseLabel: '指向菜单' }, { title: '随时查看数据', body: '在仪表盘卡片中追踪已开景点、任务与经验值。', pose: 'celebrate', poseLabel: '点赞鼓励' }] },
      explore: { heading: '3D 立体地图指南', teaser: '拖动地球仪并点击景点坐标！', steps: [{ title: '30 地标直接呈现', body: '无需先展开岛屿分类，所有景点标记直接可见。', pose: 'magnifying', poseLabel: '观察30景点' }, { title: '旋转缩放交互', body: '支持鼠标拖拽、触控缩放及 +/- 缩放控制，点击直达详情。', pose: 'pointing', poseLabel: '指引坐标' }, { title: '下拉选择与 2D 切换', body: '可配合旁侧筛选清单或随时切换为轻量 2D 平面图。', pose: 'reading', poseLabel: '查阅清单' }] },
      detail: { heading: '景点详情攻略', teaser: '顶部动画带字幕，下方含问答与导航！', steps: [{ title: '双语/多语字幕视频', body: '在视频工具栏点击 CC 随时开启/关闭或切换字幕语言。', pose: 'camera', poseLabel: '字幕说明' }, { title: '历史科普、问答与打卡', body: '阅读图文资料、挑战10题问答(+60 XP)或上传游记照片(+20 XP)。', pose: 'reading', poseLabel: '深度探索' }, { title: '精准定位导航', body: '提供经纬度坐标及 Google Maps 一键路线指引与周边推荐。', pose: 'pointing', poseLabel: '位置导航' }] },
      destinasi: { heading: '目的地目录导览', teaser: '按区域、主题快速检索30处名胜！', steps: [{ title: '关键词与智能筛选', body: '点击筛选弹窗选择六大群岛或生态、文化、海岛类别。', pose: 'magnifying', poseLabel: '条件筛选' }, { title: '收藏与打开', body: '可一键收藏心仪景点并直接播放科普介绍。', pose: 'pointing', poseLabel: '打开详情' }] },
      qr: { heading: '二维码扫码指南', teaser: '每处景点配专属码，支持即时模拟体验！', steps: [{ title: '一景一码永久链接', body: '支持导出高清 SVG 矢量二维码用于景区导览牌。', pose: 'camera', poseLabel: '景区扫码' }, { title: '模拟扫码测试', body: '无需真实相机，点击模拟按钮或粘贴网址即可测试全屏体验。', pose: 'pointing', poseLabel: '测试体验' }] },
      quest: { heading: '探险任务指南', teaser: '完成答题与打卡，赢取7枚奖章！', steps: [{ title: '6 大主题挑战', body: '探索不同地域或通过3场科普问答解锁“千岛问答冠军”徽章。', pose: 'celebrate', poseLabel: '迎接挑战' }, { title: '防重复公正计分', body: '系统自动对已打卡景点去重计分，让排行榜公平透明。', pose: 'magnifying', poseLabel: '规则解读' }] },
      events: { heading: '文化活动指南', teaser: '发掘各地节庆与 2027 精选盛会！', steps: [{ title: '状态与时间筛选', body: '按即将举行、进行中及未来几个月快速查找节日活动。', pose: 'magnifying', poseLabel: '筛选日程' }, { title: '详情与本地提醒', body: '点击活动标题查看门票指引并添加浏览器本地提醒。', pose: 'pointing', poseLabel: '设置提醒' }] },
      default: { heading: '你好！努沙随时为你带路', teaser: '点击呼出全站帮助指南！', steps: [{ title: '护照、无障碍与语言', body: '可在个人主页更换探险形象，在设置中自由调节字号与语言字幕。', pose: 'reading', poseLabel: '阅读指南' }, { title: '开始四站式导览', body: '切换到顶部“全站导览”标签快速熟悉主要页面。', pose: 'celebrate', poseLabel: '准备出发' }] },
    },
  },
  ko: {
    teaserHome: '안녕하세요! 안내 캐릭터 누사입니다. 클릭해 보세요!',
    tourStops: [
      { route: '/', title: '1. 홈', explanation: 'NUSANIMATOUR의 시작 화면입니다. 검색, 통계 확인 및 탐험을 바로 시작하세요.', pose: 'welcome', poseLabel: '반가운 인사' },
      { route: '/explore', title: '2. 3D 지도 탐험', explanation: '인도네시아 3D 지구본을 회전·확대해 30개 명소를 바로 선택해 보세요!', pose: 'pointing', poseLabel: '3D 지도 안내' },
      { route: '/qr', title: '3. QR 코드 허브', explanation: '각 명소의 고유 QR을 스캔하면 다국어 자막이 지원되는 교육 애니메이션이 열립니다.', pose: 'camera', poseLabel: 'QR 스캔' },
      { route: '/quest', title: '4. 퀘스트 & 메달', explanation: '중복 없이 새 명소를 탐방하고 퀴즈를 통과해 XP와 메달을 모으세요!', pose: 'celebrate', poseLabel: '성과 축하' },
    ],
    qaTopics: [
      { id: 'qa-globe', question: '3D 지도는 어떻게 사용하나요?', answer: '드래그로 회전하고 핀치 또는 +/- 버튼으로 확대축소해 30개 핀 중 원하는 곳을 바로 클릭하세요.', pose: 'pointing', poseLabel: '지도 사용법', route: '/explore', routeLabel: '3D 지도 열기' },
      { id: 'qa-qr', question: 'QR 코드와 동영상 자막 연동 방법', answer: '한국어 등 외국어를 선택하면 인도네시아어 영상 재생 시 번역 자막(CC)이 자동으로 켜집니다.', pose: 'camera', poseLabel: 'QR & 자막 안내', route: '/qr', routeLabel: 'QR 목록 보기' },
      { id: 'qa-scan-revision', question: '건물 촬영 대신 QR 스캔을 쓰는 이유', answer: '사물 인식은 인터넷과 방대한 DB가 필요해 오지가 많은 관광지에서는 정확한 QR 방식이 훨씬 안정적입니다.', pose: 'magnifying', poseLabel: '설계 배경', route: '/qr', routeLabel: '설명 보기' },
      { id: 'qa-media', question: '여행 사진과 영상을 올리는 방법', answer: '명소 상세 페이지의 업로드 카드에 직접 사진을 올리면 첫 업로드 보너스 +20 XP를 드립니다.', pose: 'reading', poseLabel: '업로드 가이드', route: '/destinasi/raja-ampat', routeLabel: '예시 보기' },
      { id: 'qa-quest', question: '메달 획득 및 랭킹 올리는 법', answer: '서로 다른 명소를 열고 10문제 퀴즈를 통과하면 XP와 디지털 메달이 자동 누적됩니다.', pose: 'celebrate', poseLabel: '랭킹 팁', route: '/quest', routeLabel: '퀘스트 가기' },
      { id: 'qa-a11y', question: '언어, 자막, 글자 크기 변경 위치', answer: '상단 노란 내비바의 언어 버튼으로 즉시 변경 가능하며, 설정 페이지에서 고대비와 글씨 크기도 조절합니다.', pose: 'magnifying', poseLabel: '환경 설정', route: '/pengaturan', routeLabel: '설정 열기' },
    ],
    guides: {
      home: { heading: 'NUSANIMATOUR에 오신 것을 환영합니다!', teaser: '안녕하세요! 안내 캐릭터 누사입니다. 클릭해 보세요!', steps: [{ title: '탐험 시작하기', body: '검색창이나 Explore Now 버튼으로 30개 명소를 바로 확인하세요.', pose: 'welcome', poseLabel: '환영 인사' }, { title: '언어 및 자막 변경', body: '상단 언어 버튼을 눌러 웹사이트 전체 번역과 영상 자막을 간편하게 켜보세요.', pose: 'pointing', poseLabel: '언어 버튼' }, { title: '진행률 확인', body: '대시보드 통계 카드에서 레벨, XP, 획득 메달을 확인할 수 있습니다.', pose: 'celebrate', poseLabel: '응원하기' }] },
      explore: { heading: '3D 지도 탐험 가이드', teaser: '지구본을 돌리고 명소 핀을 직접 눌러보세요!', steps: [{ title: '30개 명소 직접 표시', body: '섬 메뉴를 먼저 열지 않아도 모든 명소가 지도에 바로 표시됩니다.', pose: 'magnifying', poseLabel: '30개 지점 확인' }, { title: '회전 및 확대·축소', body: '드래그, 두 손가락 핀치, +/- 버튼으로 원하는 섬을 자세히 살펴보세요.', pose: 'pointing', poseLabel: '핀 선택' }, { title: '빠른 선택 패널 & 2D 모드', body: '옆 선택 상자나 2D 지도 보기로도 손쉽게 이동할 수 있습니다.', pose: 'reading', poseLabel: '보조 도구' }] },
      detail: { heading: '명소 상세 페이지 안내', teaser: '영상 자막부터 10문제 퀴즈, 지도까지 한곳에!', steps: [{ title: '다국어 자막 지원 영상', body: '플레이어 하단 CC 버튼으로 한국어 등 자막 표시와 언어를 언제든 제어하세요.', pose: 'camera', poseLabel: '자막 제어' }, { title: '해설·퀴즈·방문 업로드', body: '역사 문화 정보를 읽고 퀴즈(+60 XP)나 사진 업로드(+20 XP)에 참여하세요.', pose: 'reading', poseLabel: '학습 및 기록' }, { title: '위치 확인 및 길찾기', body: '정확한 WGS-84 좌표 복사 및 Google 지도 경로 안내를 지원합니다.', pose: 'pointing', poseLabel: '위치 안내' }] },
      destinasi: { heading: '명소 디렉토리 안내', teaser: '지역별·테마별 검색 및 필터링!', steps: [{ title: '검색 & 필터 팝업', body: '6대 권역과 자연·문화·해양 카테고리로 원하는 곳만 골라보세요.', pose: 'magnifying', poseLabel: '검색 안내' }, { title: '저장 & 상세 보기', body: '북마크로 찜하고 상세 보기를 눌러 영상을 감상하세요.', pose: 'pointing', poseLabel: '카드 사용법' }] },
      qr: { heading: 'QR 코드 시스템 가이드', teaser: '모든 명소별 고유 QR을 여기서 테스트하세요!', steps: [{ title: '1 QR = 1 관광지', body: '영구 링크가 담긴 QR SVG 파일을 다운로드해 현장 안내판에 활용할 수 있습니다.', pose: 'camera', poseLabel: 'QR 기능' }, { title: '시뮬레이션 테스트', body: '카메라 없이도 아래 단축 버튼으로 QR 접속 흐름을 바로 체험할 수 있습니다.', pose: 'pointing', poseLabel: '모의 테스트' }] },
      quest: { heading: '퀘스트 & 배지 가이드', teaser: '퀴즈와 탐험으로 디지털 메달을 모으세요!', steps: [{ title: '도전 과제 & 퀴즈 아레나', body: '권역 챌린지를 깨고 퀴즈 3종을 통과해 챔피언 메달을 열어보세요.', pose: 'celebrate', poseLabel: '도전 시작' }, { title: '중복 방지 점수 시스템', body: '같은 장소를 반복해도 중복 계산되지 않아 랭킹이 공정하게 유지됩니다.', pose: 'magnifying', poseLabel: '공정 룰' }] },
      events: { heading: '문화 행사 가이드', teaser: '예정된 인도네시아 축제 일정을 확인하세요!', steps: [{ title: '상태 및 기간 필터', body: '진행 중, 예정됨 및 2027 주요 일정을 쉽게 골라볼 수 있습니다.', pose: 'magnifying', poseLabel: '일정 탐색' }, { title: '상세 정보 & 알림 설정', body: '행사명을 눌러 입장 안내를 보고 브라우저 로컬 알림을 등록하세요.', pose: 'pointing', poseLabel: '알림 등록' }] },
      default: { heading: '안내자 누사가 도와드릴게요!', teaser: '언제든 클릭해 안내를 확인하세요!', steps: [{ title: '여권 & 접근성 설정', body: '프로필 캐릭터 변경과 설정 화면의 글자·언어·자막 옵션을 활용해 보세요.', pose: 'reading', poseLabel: '기능 안내' }, { title: '웹 투어 시작하기', body: '위 웹 투어 탭을 누르면 4단계 핵심 가이드가 진행됩니다.', pose: 'celebrate', poseLabel: '투어 준비 완료' }] },
    },
  },
  fr: {
    teaserHome: 'Salut ! Je suis Nusa. Cliquez pour le guide !',
    tourStops: [
      { route: '/', title: '1. Accueil', explanation: 'Porte d’entrée de NUSANIMATOUR : recherche rapide, 4 piliers et statistiques de progression.', pose: 'welcome', poseLabel: 'Accueil chaleureux' },
      { route: '/explore', title: '2. Carte 3D Explorer', explanation: 'Faites pivoter et zoomez sur le globe 3D ! Les 30 destinations sont directement cliquables.', pose: 'pointing', poseLabel: 'Carte 3D' },
      { route: '/qr', title: '3. Centre Codes QR', explanation: 'Chaque site possède un QR permanent lançant animations éducatives et sous-titres.', pose: 'camera', poseLabel: 'Scanner QR' },
      { route: '/quest', title: '4. Quêtes NUSANIMATOUR', explanation: 'Gagnez des XP sans doublons, débloquez 7 médailles et grimpez au classement !', pose: 'celebrate', poseLabel: 'Succès & Médailles' },
    ],
    qaTopics: [
      { id: 'qa-globe', question: 'Comment utiliser la carte 3D ?', answer: 'Glissez pour pivoter, pincez ou utilisez + / - pour zoomer. Touchez directement un repère parmi les 30.', pose: 'pointing', poseLabel: 'Navigation 3D', route: '/explore', routeLabel: 'Ouvrir Carte 3D' },
      { id: 'qa-qr', question: 'Comment fonctionnent les QR Codes & Sous-titres ?', answer: 'Passer le site en français (ou autre langue) active automatiquement les sous-titres traduits (CC) sur les vidéos indonésiennes !', pose: 'camera', poseLabel: 'QR & Sous-titres', route: '/qr', routeLabel: 'Voir les Codes QR' },
      { id: 'qa-scan-revision', question: 'Pourquoi des Codes QR au lieu d’un scan photo des bâtiments ?', answer: 'La reconnaissance visuelle nécessite un débit élevé constant et des bases immenses pour différencier les temples, ce qui échoue hors réseau.', pose: 'magnifying', poseLabel: 'Choix technique', route: '/qr', routeLabel: 'Lire l’explication' },
      { id: 'qa-media', question: 'Comment publier mes photos ou clips de voyage ?', answer: 'Ouvrez la fiche d’une destination et utilisez la section « Partager vos photos et clips de visite » (+20 XP au 1er envoi !).', pose: 'reading', poseLabel: 'Guide d’envoi', route: '/destinasi/raja-ampat', routeLabel: 'Voir exemple' },
      { id: 'qa-quest', question: 'Comment gagner des Médailles & XP ?', answer: 'Visitez des lieux différents et réussissez les quiz de 10 questions sur place ou dans l’Arène Quêtes.', pose: 'celebrate', poseLabel: 'Classement', route: '/quest', routeLabel: 'Ouvrir Quêtes' },
      { id: 'qa-a11y', question: 'Où régler langue, sous-titres, taille du texte et contraste ?', answer: 'Cliquez sur le bouton Langue en haut à droite à tout moment, ou allez dans Paramètres pour la lisibilité.', pose: 'magnifying', poseLabel: 'Accessibilité', route: '/pengaturan', routeLabel: 'Paramètres' },
    ],
    guides: {
      home: { heading: 'Bienvenue sur NUSANIMATOUR !', teaser: 'Salut ! Je suis Nusa. Cliquez pour le guide !', steps: [{ title: 'Commencer l’exploration', body: 'Cliquez sur Explorer maintenant ou recherchez directement un site.', pose: 'welcome', poseLabel: 'Bienvenue' }, { title: 'Bouton Langue & Sous-titres', body: 'Changez la langue en haut pour tout traduire et activer les sous-titres vidéo.', pose: 'pointing', poseLabel: 'Contrôle langue' }, { title: 'Suivez votre progression', body: 'Suivez vos lieux découverts, quêtes et XP dans le tableau de bord.', pose: 'celebrate', poseLabel: 'Encouragements' }] },
      explore: { heading: 'Guide de la Carte 3D', teaser: 'Faites tourner le globe et touchez un repère !', steps: [{ title: '30 lieux affichés directement', body: 'Tous les marqueurs apparaissent sans étape intermédiaire.', pose: 'magnifying', poseLabel: '30 marqueurs' }, { title: 'Rotation, Zoom & Clic', body: 'Glissez, pincez ou zoomez avec +/- et sélectionnez un lieu.', pose: 'pointing', poseLabel: 'Pointer sur carte' }, { title: 'Liste rapide & Carte 2D', body: 'Utilisez le sélecteur latéral ou passez en Carte 2D quand vous le souhaitez.', pose: 'reading', poseLabel: 'Options carte' }] },
      detail: { heading: 'Guide de la Fiche Destination', teaser: 'Vidéo avec sous-titres en haut, quiz et GPS ensuite !', steps: [{ title: 'Vidéo + Sous-titres CC', body: 'Activez/désactivez CC ou changez la langue des sous-titres pendant la lecture.', pose: 'camera', poseLabel: 'Sous-titres vidéo' }, { title: 'Culture, Quiz & Souvenirs', body: 'Découvrez histoire et traditions, réussissez le quiz (+60 XP) ou partagez vos photos (+20 XP).', pose: 'reading', poseLabel: 'Récits & Quiz' }, { title: 'GPS & Alentours', body: 'Consultez les coordonnées WGS-84, lancez l’itinéraire ou visitez 3 sites voisins.', pose: 'pointing', poseLabel: 'Navigation' }] },
      destinasi: { heading: 'Guide du Catalogue', teaser: 'Filtrez par région ou catégorie !', steps: [{ title: 'Recherche & Filtres', body: 'Triez par île et par thème (Nature, Culture, Marin, Histoire...).', pose: 'magnifying', poseLabel: 'Recherche' }, { title: 'Favoris & Fiche', body: 'Ajoutez à vos favoris et ouvrez l’animation éducative.', pose: 'pointing', poseLabel: 'Ouvrir fiche' }] },
      qr: { heading: 'Guide du Système QR', teaser: 'Testez la simulation de scan ici !', steps: [{ title: '1 QR = 1 Destination', body: 'Exportez chaque QR en SVG pour la signalétique terrain.', pose: 'camera', poseLabel: 'Scan QR' }, { title: 'Raccourcis de test', body: 'Essayez les boutons de simulation sans caméra ci-dessous.', pose: 'pointing', poseLabel: 'Test interactif' }] },
      quest: { heading: 'Guide des Quêtes', teaser: 'Gagnez des XP et collectionnez 7 médailles !', steps: [{ title: 'Défis & Arène Quiz', body: 'Relevez les défis régionaux et validez 3 quiz pour la médaille Champion.', pose: 'celebrate', poseLabel: 'Défis prêts' }, { title: 'Anti-duplication', body: 'Chaque lieu ne crédite des XP qu’une fois pour un classement équitable.', pose: 'magnifying', poseLabel: 'Score juste' }] },
      events: { heading: 'Guide des Événements', teaser: 'Découvrez festivals et agendas locaux !', steps: [{ title: 'Filtres par statut & période', body: 'Explorez les événements en cours, à venir ou du calendrier 2027.', pose: 'magnifying', poseLabel: 'Filtrage agenda' }, { title: 'Détails & Rappels', body: 'Ouvrez la fiche d’un festival pour voir les accès et enregistrer un rappel.', pose: 'pointing', poseLabel: 'Rappel local' }] },
      default: { heading: 'Nusa est là pour vous guider !', teaser: 'Cliquez à tout moment pour obtenir de l’aide !', steps: [{ title: 'Passeport & Accessibilité', body: 'Personnalisez votre avatar, la taille de police et la langue dans Profil/Paramètres.', pose: 'reading', poseLabel: 'Guide' }, { title: 'Visite guidée en 4 étapes', body: 'Ouvrez l’onglet Visite guidée ci-dessus pour parcourir les fonctions clés.', pose: 'celebrate', poseLabel: 'En route !' }] },
    },
  },
};
