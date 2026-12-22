import type { AppProgressState, LanguageCode, UserPreferences } from '../types/models';

export const STORAGE_KEY = 'nusanimatour_v4_clean';
export const CURRENT_SCHEMA_VERSION = 4;

const VALID_LANGUAGES: ReadonlySet<LanguageCode> = new Set([
  'id',
  'en',
  'ja',
  'zh',
  'ko',
  'fr',
]);

function normalizeLang(val: unknown, fallback: LanguageCode = 'id'): LanguageCode {
  return typeof val === 'string' && VALID_LANGUAGES.has(val as LanguageCode)
    ? (val as LanguageCode)
    : fallback;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'id',
  subtitleLanguage: 'id',
  textSize: 'normal',
  contrast: 'standard',
  reducedMotion: 'system',
  audioNarration: false,
  captionsEnabled: false,
  transcriptExpanded: false,
  notificationsEnabled: true,
  simulateOfflineMedia: false,
};

export function createDefaultState(): AppProgressState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    user: {
      id: 'explorer-01',
      name: 'Penjelajah Nusantara',
      email: 'penjelajah@nusanimatour.id',
      avatar: 'nakhoda-samudra',
      total_xp: 0,
      level: 1,
      title: 'Penjelajah Pemula',
      preferences: { ...DEFAULT_PREFERENCES },
    },
    explorations: [],
    userQuests: {},
    unlockedBadges: [],
    completedQuizzes: [],
    savedItems: [],
    reminders: [],
    visitorUploads: [],
  };
}

export function loadProgressState(): AppProgressState {
  const fallback = createDefaultState();
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    // Clear all legacy NUSANIMATOUR storage keys so the platform starts strictly from 0
    for (let i = window.localStorage.length - 1; i >= 0; i -= 1) {
      const k = window.localStorage.key(i);
      if (k && k !== STORAGE_KEY && k.startsWith('nusanimatour')) {
        try {
          window.localStorage.removeItem(k);
        } catch {
          // Ignore storage cleanup errors safely
        }
      }
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppProgressState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.user) {
      return fallback;
    }

    const prefRaw = parsed.user.preferences ?? ({} as Partial<UserPreferences>);
    const normalizedLang = normalizeLang(prefRaw.language, 'id');
    const normalizedSubLang = normalizeLang(prefRaw.subtitleLanguage, normalizedLang);

    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      user: {
        ...fallback.user,
        ...parsed.user,
        preferences: {
          ...DEFAULT_PREFERENCES,
          ...prefRaw,
          language: normalizedLang,
          subtitleLanguage: normalizedSubLang,
        },
      },
      explorations: Array.isArray(parsed.explorations) ? parsed.explorations : [],
      userQuests:
        parsed.userQuests && typeof parsed.userQuests === 'object'
          ? parsed.userQuests
          : {},
      unlockedBadges: Array.isArray(parsed.unlockedBadges)
        ? parsed.unlockedBadges
        : [],
      completedQuizzes: Array.isArray(parsed.completedQuizzes)
        ? parsed.completedQuizzes
        : [],
      savedItems: Array.isArray(parsed.savedItems) ? parsed.savedItems : [],
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
      visitorUploads: Array.isArray(parsed.visitorUploads)
        ? parsed.visitorUploads.filter((u) => u && u.persisted_locally !== false)
        : [],
    };
  } catch {
    return fallback;
  }
}

export function saveProgressState(state: AppProgressState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const persistable: AppProgressState = {
      ...state,
      visitorUploads: (state.visitorUploads ?? []).filter(
        (u) => u.persisted_locally !== false,
      ),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
  } catch {
    // Ignore storage quota or private mode errors safely
  }
}

export function clearProgressState(): AppProgressState {
  const fresh = createDefaultState();
  saveProgressState(fresh);
  return fresh;
}
