export type LanguageCode = 'id' | 'en' | 'ja' | 'zh' | 'ko' | 'fr';
export type TextSizeSetting = 'normal' | 'large' | 'xlarge';
export type ContrastSetting = 'standard' | 'high';
export type ReducedMotionSetting = 'system' | 'reduce' | 'no-preference';

export interface UserPreferences {
  language: LanguageCode;
  subtitleLanguage?: LanguageCode;
  textSize: TextSizeSetting;
  contrast: ContrastSetting;
  reducedMotion: ReducedMotionSetting;
  audioNarration: boolean;
  captionsEnabled: boolean;
  transcriptExpanded: boolean;
  notificationsEnabled: boolean;
  simulateOfflineMedia: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  total_xp: number;
  level: number;
  title: string;
  preferences: UserPreferences;
}

export type RegionId =
  | 'sumatera'
  | 'jawa'
  | 'kalimantan'
  | 'sulawesi'
  | 'bali-nusa-tenggara'
  | 'maluku-papua';

export interface RegionInfo {
  id: RegionId;
  name: string;
  tagline: string;
  description: string;
  centerLat: number;
  centerLon: number;
  accentColor: string;
  badgeCode: string;
  highlightProvinces: string[];
}

export interface EditorialSource {
  label: string;
  reference: string;
  year: string;
  note?: string;
}

export interface DestinationAccessibility {
  wheelchairInfo: string;
  guidingPathInfo: string;
  terrainLevel: 'Mudah' | 'Sedang' | 'Menantang';
  notes: string;
}

export interface StorytellingChapter {
  id: string;
  title: string;
  durationSec: number;
  caption: string;
  narration: string;
  visualScene: 'heritage' | 'volcano' | 'marine' | 'forest' | 'culture' | 'lake';
  highlightFact: string;
}

export interface GalleryImage {
  url: string;
  alt: string;
  caption: string;
}

export interface Destination {
  id: number;
  slug: string;
  legacySlugs?: string[];
  name: string;
  regionId: RegionId;
  region: string;
  province: string;
  latitude: number;
  longitude: number;
  category: string[];
  summary: string;
  description: string;
  highlights: string[];
  history: string;
  culture: string;
  activities: string[];
  bestTime: string;
  accessTips: string;
  video_url: string;
  thumbnail_url: string;
  image_gallery: GalleryImage[];
  qr_url: string;
  status: boolean;
  facilities: string[];
  accessibility: DestinationAccessibility;
  sources: EditorialSource[];
  storytelling: {
    title: string;
    chapters: StorytellingChapter[];
  };
}

export type ExplorationSource = 'map' | 'qr' | 'search' | 'recommendation';

export interface ExplorationRecord {
  id: string;
  user_id: string;
  destination_id: number;
  destination_slug: string;
  explored_at: string;
  source: ExplorationSource;
}

export type QuestRuleType =
  | 'total_destinations'
  | 'region_destinations'
  | 'category_destinations'
  | 'completed_quizzes';

export interface DestinationEducationBrief {
  historyPoint: string;
  demographyPoint: string;
  infoPoint: string;
}

export type QuizTopic =
  | 'Informasi'
  | 'Sejarah'
  | 'Demografi'
  | 'Kategori'
  | 'Aktivitas'
  | 'Pesona Unik'
  | 'Waktu Kunjungan'
  | 'Eksplorasi'
  | 'Fasilitas'
  | 'Geografi';

export interface DestinationQuizQuestion {
  id: string;
  topic: QuizTopic;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  characterId: string;
  level: number;
  xp: number;
  medals: number;
  exploredCount: number;
  isCurrentUser?: boolean;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  target: number;
  reward_xp: number;
  status: boolean;
  ruleType: QuestRuleType;
  regionId?: RegionId;
  categoryMatch?: string;
  targetLabel: string;
}

export interface UserQuestProgress {
  id: string;
  user_id: string;
  quest_id: string;
  progress: number;
  completed_at: string | null;
  reward_claimed: boolean;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  image: string;
  accentColor: string;
  questId?: string;
  minDestinations?: number;
  requirementLabel: string;
}

export interface UserBadge {
  user_id: string;
  badge_id: string;
  unlocked_at: string;
}

export type EventCategory =
  | 'Festival Budaya'
  | 'Festival Kuliner'
  | 'Pertunjukan Seni'
  | 'Kegiatan Olahraga'
  | 'Pameran Pariwisata'
  | 'Tradisi Lokal';

export type EventStatus =
  | 'Akan Datang'
  | 'Sedang Berlangsung'
  | 'Selesai'
  | 'Dibatalkan';

export interface CulturalEvent {
  id: string;
  title: string;
  regionId: RegionId;
  region: string;
  province: string;
  destinationSlug: string;
  destination: string;
  event_date: string;
  end_date?: string;
  startTime: string;
  endTime: string;
  location: string;
  organizer: string;
  category: EventCategory;
  image_url: string;
  explicitCancelled?: boolean;
  cancellationReason?: string;
  description: string;
  ticketInformation: string;
  officialUrl?: string;
  source: string;
  lastUpdated: string;
  isDemo: boolean;
}

export type SavedItemType = 'destination' | 'event';

export interface SavedItem {
  user_id: string;
  itemType: SavedItemType;
  itemSlug: string;
  savedAt: string;
}

export interface LocalReminder {
  id: string;
  user_id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  leadTime: '1_hour' | '1_day' | '3_days';
  createdAt: string;
}

export interface VisitorMemoryUpload {
  id: string;
  user_id: string;
  destination_slug: string;
  destination_name: string;
  media_type: 'image' | 'animation';
  file_name: string;
  mime_type: string;
  data_url: string;
  persisted_locally: boolean;
  caption: string;
  visit_source: ExplorationSource;
  uploaded_at: string;
}

export interface LevelThreshold {
  level: number;
  minXp: number;
  title: string;
  perks: string;
}

export interface AppProgressState {
  schemaVersion: number;
  user: User;
  explorations: ExplorationRecord[];
  userQuests: Record<string, UserQuestProgress>;
  unlockedBadges: UserBadge[];
  completedQuizzes: string[];
  savedItems: SavedItem[];
  reminders: LocalReminder[];
  visitorUploads: VisitorMemoryUpload[];
}
