import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppProgressState,
  Badge,
  Destination,
  ExplorationSource,
  LocalReminder,
  SavedItemType,
  UserPreferences,
  VisitorMemoryUpload,
} from '../types/models';
import {
  BADGES,
  DESTINATIONS,
  LEVEL_THRESHOLDS,
  QUESTS,
} from '../services/dataService';
import {
  BadgeEvaluation,
  LevelCalculationResult,
  calculateLevelInfo,
  evaluateBadges,
  syncQuestsFromExplorations,
} from '../services/progressionService';
import {
  clearProgressState,
  loadProgressState,
  saveProgressState,
} from '../services/storageService';

export interface BadgeToast {
  id: string;
  badge: Badge;
}

interface AppContextValue {
  state: AppProgressState;
  levelInfo: LevelCalculationResult;
  badgeEvaluations: BadgeEvaluation[];
  exploredSlugs: string[];
  toasts: BadgeToast[];
  isIntroReady: boolean;
  scanSequence: number;
  isQrScanEntry: boolean;
  consumeQrScanEntry: () => void;
  requestScanIntro: () => void;
  dismissToast: (id: string) => void;
  recordExploration: (destination: Destination, source: ExplorationSource) => void;
  completeDestinationQuiz: (
    destinationSlug: string,
  ) => { xpAwarded: number; alreadyCompleted: boolean };
  addVisitorUpload: (
    payload: Omit<VisitorMemoryUpload, 'id' | 'user_id' | 'uploaded_at'>,
  ) => { upload: VisitorMemoryUpload; xpAwarded: number };
  removeVisitorUpload: (uploadId: string) => void;
  isItemSaved: (itemType: SavedItemType, itemSlug: string) => boolean;
  toggleSavedItem: (itemType: SavedItemType, itemSlug: string) => boolean;
  addLocalReminder: (
    eventId: string,
    eventTitle: string,
    eventDate: string,
    leadTime: LocalReminder['leadTime'],
  ) => void;
  removeLocalReminder: (eventId: string) => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  updateProfile: (name: string, avatar?: string) => void;
  resetDemoProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

interface AppProviderProps {
  children: React.ReactNode;
  isIntroReady?: boolean;
  scanSequence?: number;
  isQrScanEntry?: boolean;
  onConsumeQrScanEntry?: () => void;
  onRequestScanIntro?: () => void;
}

export const AppProvider: React.FC<AppProviderProps> = ({
  children,
  isIntroReady = true,
  scanSequence = 1,
  isQrScanEntry = false,
  onConsumeQrScanEntry,
  onRequestScanIntro,
}) => {
  const [state, setState] = useState<AppProgressState>(() => loadProgressState());
  const [toasts, setToasts] = useState<BadgeToast[]>([]);
  const stateRef = useRef(state);
  stateRef.current = state;
  const seenBadgeIdsRef = useRef<Set<string>>(
    new Set(state.unlockedBadges.map((ub) => ub.badge_id)),
  );

  const requestScanIntro = useCallback(() => {
    onRequestScanIntro?.();
  }, [onRequestScanIntro]);

  const consumeQrScanEntry = useCallback(() => {
    onConsumeQrScanEntry?.();
  }, [onConsumeQrScanEntry]);

  useEffect(() => {
    saveProgressState(state);
  }, [state]);

  useEffect(() => {
    const currentIds = new Set(state.unlockedBadges.map((ub) => ub.badge_id));
    const newlyUnlockedBadges = state.unlockedBadges
      .filter((ub) => !seenBadgeIdsRef.current.has(ub.badge_id))
      .map((ub) => BADGES.find((b) => b.id === ub.badge_id))
      .filter((b): b is Badge => Boolean(b));

    seenBadgeIdsRef.current = currentIds;

    if (newlyUnlockedBadges.length > 0) {
      setToasts((prev) => [
        ...prev,
        ...newlyUnlockedBadges.map((badge) => ({
          id: `${badge.id}-${Date.now()}`,
          badge,
        })),
      ]);
    }
  }, [state.unlockedBadges]);

  useEffect(() => {
    const root = document.documentElement;
    const { textSize, contrast, reducedMotion, language } = state.user.preferences;
    root.lang = language;
    root.setAttribute('data-text-size', textSize);
    root.setAttribute('data-contrast', contrast);
    root.setAttribute('data-motion', reducedMotion);
  }, [state.user.preferences]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  /** Shared transition helper that syncs quest progress, level thresholds, and newly earned badges */
  const applyProgressTransition = useCallback(
    (draft: AppProgressState, baseXpAwarded = 0) => {
      const questSync = syncQuestsFromExplorations(draft, QUESTS, DESTINATIONS);
      const xpAwarded = baseXpAwarded + questSync.xpGainedNow;
      const totalXp = draft.user.total_xp + xpAwarded;
      const levelCalc = calculateLevelInfo(totalXp, LEVEL_THRESHOLDS);

      const withQuests: AppProgressState = {
        ...draft,
        user: {
          ...draft.user,
          total_xp: totalXp,
          level: levelCalc.level,
          title: levelCalc.title,
        },
        userQuests: questSync.userQuests,
      };

      const badgeRes = evaluateBadges(withQuests, QUESTS, DESTINATIONS, BADGES);
      return {
        xpAwarded,
        nextState: {
          ...withQuests,
          unlockedBadges: [...withQuests.unlockedBadges, ...badgeRes.newlyUnlocked],
        },
      };
    },
    [],
  );

  const recordExploration = useCallback(
    (destination: Destination, source: ExplorationSource) => {
      setState((prev) => {
        // Anti-duplication rule (PRD 18.2 #8): do not record duplicate exploration for same destination slug
        const alreadyExplored = prev.explorations.some(
          (e) => e.destination_slug === destination.slug,
        );
        if (alreadyExplored) {
          return prev;
        }

        const nextExplorations = [
          {
            id: `exp-${destination.slug}-${Date.now()}`,
            user_id: prev.user.id,
            destination_id: destination.id,
            destination_slug: destination.slug,
            explored_at: new Date().toISOString(),
            source,
          },
          ...prev.explorations,
        ];

        const result = applyProgressTransition(
          { ...prev, explorations: nextExplorations },
          0,
        );
        return result.nextState;
      });
    },
    [applyProgressTransition],
  );

  const completeDestinationQuiz = useCallback(
    (destinationSlug: string) => {
      const current = stateRef.current;
      if (current.completedQuizzes.includes(destinationSlug)) {
        return { xpAwarded: 0, alreadyCompleted: true };
      }

      const baseQuizXp = 60;
      const computed = applyProgressTransition(
        {
          ...current,
          completedQuizzes: [...current.completedQuizzes, destinationSlug],
        },
        baseQuizXp,
      );

      setState((prev) => {
        if (prev.completedQuizzes.includes(destinationSlug)) {
          return prev;
        }
        return applyProgressTransition(
          {
            ...prev,
            completedQuizzes: [...prev.completedQuizzes, destinationSlug],
          },
          baseQuizXp,
        ).nextState;
      });

      return { xpAwarded: computed.xpAwarded, alreadyCompleted: false };
    },
    [applyProgressTransition],
  );

  const isItemSaved = useCallback(
    (itemType: SavedItemType, itemSlug: string) =>
      state.savedItems.some(
        (s) => s.itemType === itemType && s.itemSlug === itemSlug,
      ),
    [state.savedItems],
  );

  const toggleSavedItem = useCallback((itemType: SavedItemType, itemSlug: string) => {
    let added = false;
    setState((prev) => {
      const exists = prev.savedItems.some(
        (s) => s.itemType === itemType && s.itemSlug === itemSlug,
      );
      if (exists) {
        added = false;
        return {
          ...prev,
          savedItems: prev.savedItems.filter(
            (s) => !(s.itemType === itemType && s.itemSlug === itemSlug),
          ),
        };
      }
      added = true;
      return {
        ...prev,
        savedItems: [
          ...prev.savedItems,
          {
            user_id: prev.user.id,
            itemType,
            itemSlug,
            savedAt: new Date().toISOString(),
          },
        ],
      };
    });
    return added;
  }, []);

  const addLocalReminder = useCallback(
    (
      eventId: string,
      eventTitle: string,
      eventDate: string,
      leadTime: LocalReminder['leadTime'],
    ) => {
      setState((prev) => {
        const filtered = prev.reminders.filter((r) => r.eventId !== eventId);
        return {
          ...prev,
          reminders: [
            ...filtered,
            {
              id: `rem-${eventId}`,
              user_id: prev.user.id,
              eventId,
              eventTitle,
              eventDate,
              leadTime,
              createdAt: new Date().toISOString(),
            },
          ],
        };
      });
    },
    [],
  );

  const removeLocalReminder = useCallback((eventId: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.eventId !== eventId),
    }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setState((prev) => {
      const nextLanguage = patch.language ?? prev.user.preferences.language;
      const languageChanged =
        patch.language !== undefined && patch.language !== prev.user.preferences.language;
      const nextSubtitleLanguage =
        patch.subtitleLanguage ??
        (languageChanged ? patch.language : prev.user.preferences.subtitleLanguage ?? nextLanguage);
      const nextCaptionsEnabled =
        patch.captionsEnabled !== undefined
          ? patch.captionsEnabled
          : languageChanged
            ? nextLanguage !== 'id'
            : prev.user.preferences.captionsEnabled;

      return {
        ...prev,
        user: {
          ...prev.user,
          preferences: {
            ...prev.user.preferences,
            ...patch,
            language: nextLanguage,
            subtitleLanguage: nextSubtitleLanguage,
            captionsEnabled: nextCaptionsEnabled,
          },
        },
      };
    });
  }, []);

  const updateProfile = useCallback((name: string, avatar?: string) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        name: name.trim() || prev.user.name,
        avatar: avatar ?? prev.user.avatar,
      },
    }));
  }, []);

  const addVisitorUpload = useCallback(
    (payload: Omit<VisitorMemoryUpload, 'id' | 'user_id' | 'uploaded_at'>) => {
      const firstUploadForDest = !(state.visitorUploads ?? []).some(
        (u) => u.destination_slug === payload.destination_slug,
      );
      const xpAwarded = firstUploadForDest ? 20 : 0;
      const newUpload: VisitorMemoryUpload = {
        ...payload,
        id: `upl-${payload.destination_slug}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        user_id: state.user.id,
        uploaded_at: new Date().toISOString(),
      };

      setState((prev) => {
        const alreadyHadForDest = (prev.visitorUploads ?? []).some(
          (u) => u.destination_slug === payload.destination_slug,
        );
        const gained = alreadyHadForDest ? 0 : 20;
        const totalXp = prev.user.total_xp + gained;
        const levelCalc = calculateLevelInfo(totalXp, LEVEL_THRESHOLDS);
        return {
          ...prev,
          user: {
            ...prev.user,
            total_xp: totalXp,
            level: levelCalc.level,
            title: levelCalc.title,
          },
          visitorUploads: [newUpload, ...(prev.visitorUploads ?? [])],
        };
      });

      return { upload: newUpload, xpAwarded };
    },
    [state.visitorUploads, state.user.id],
  );

  const removeVisitorUpload = useCallback((uploadId: string) => {
    setState((prev) => {
      const target = (prev.visitorUploads ?? []).find((u) => u.id === uploadId);
      if (target && !target.persisted_locally && target.data_url.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(target.data_url);
        } catch {
          // Ignore object URL revoke failure
        }
      }
      return {
        ...prev,
        visitorUploads: (prev.visitorUploads ?? []).filter((u) => u.id !== uploadId),
      };
    });
  }, []);

  const resetDemoProgress = useCallback(() => {
    (state.visitorUploads ?? []).forEach((u) => {
      if (!u.persisted_locally && u.data_url.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(u.data_url);
        } catch {
          // Ignore object URL revoke failure
        }
      }
    });
    const fresh = clearProgressState();
    setState(fresh);
    setToasts([]);
  }, [state.visitorUploads]);

  const levelInfo = useMemo(
    () => calculateLevelInfo(state.user.total_xp, LEVEL_THRESHOLDS),
    [state.user.total_xp],
  );

  const badgeEvaluations = useMemo(
    () => evaluateBadges(state, QUESTS, DESTINATIONS, BADGES).evaluations,
    [state],
  );

  const exploredSlugs = useMemo(
    () => Array.from(new Set(state.explorations.map((e) => e.destination_slug))),
    [state.explorations],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      levelInfo,
      badgeEvaluations,
      exploredSlugs,
      toasts,
      isIntroReady,
      scanSequence,
      isQrScanEntry,
      consumeQrScanEntry,
      requestScanIntro,
      dismissToast,
      recordExploration,
      completeDestinationQuiz,
      addVisitorUpload,
      removeVisitorUpload,
      isItemSaved,
      toggleSavedItem,
      addLocalReminder,
      removeLocalReminder,
      updatePreferences,
      updateProfile,
      resetDemoProgress,
    }),
    [
      state,
      levelInfo,
      badgeEvaluations,
      exploredSlugs,
      toasts,
      isIntroReady,
      scanSequence,
      isQrScanEntry,
      consumeQrScanEntry,
      requestScanIntro,
      dismissToast,
      recordExploration,
      completeDestinationQuiz,
      addVisitorUpload,
      removeVisitorUpload,
      isItemSaved,
      toggleSavedItem,
      addLocalReminder,
      removeLocalReminder,
      updatePreferences,
      updateProfile,
      resetDemoProgress,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useOptionalApp(): AppContextValue | null {
  return useContext(AppContext);
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
