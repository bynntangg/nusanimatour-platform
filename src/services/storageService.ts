import type { AppProgressState, UserPreferences } from '../types/models';

export const STORAGE_KEY = 'nusanimatour_prototype_v2';
export const CURRENT_SCHEMA_VERSION = 2;

export const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'id',
  textSize: 'normal',
  contrast: 'standard',
  reducedMotion: 'system',
  audioNarration: false,
  captionsEnabled: true,
  transcriptExpanded: true,
  notificationsEnabled: true,
  simulateOfflineMedia: false,
};

export function createDefaultState(): AppProgressState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    user: {
      id: 'explorer-demo-01',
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
  };
}

export function loadProgressState(): AppProgressState {
  const fallback = createDefaultState();
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppProgressState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.user) {
      return fallback;
    }

    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      user: {
        ...fallback.user,
        ...parsed.user,
        preferences: {
          ...DEFAULT_PREFERENCES,
          ...(parsed.user.preferences ?? {}),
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
    };
  } catch {
    return fallback;
  }
}

export function saveProgressState(state: AppProgressState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode errors safely
  }
}

export function clearProgressState(): AppProgressState {
  const fresh = createDefaultState();
  saveProgressState(fresh);
  return fresh;
}
