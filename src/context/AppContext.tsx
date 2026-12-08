import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AppProgressState,
  Badge,
  Destination,
  ExplorationSource,
  LocalReminder,
  SavedItemType,
  UserPreferences,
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
  dismissToast: (id: string) => void;
  recordExploration: (destination: Destination, source: ExplorationSource) => void;
  completeDestinationQuiz: (
    destinationSlug: string,
  ) => { xpAwarded: number; alreadyCompleted: boolean };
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

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppProgressState>(() => loadProgressState());
  const [toasts, setToasts] = useState<BadgeToast[]>([]);

  useEffect(() => {
    saveProgressState(state);
  }, [state]);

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

  const recordExploration = useCallback(
    (destination: Destination, source: ExplorationSource) => {
      let unlockedNow: Badge[] = [];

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

        const draft: AppProgressState = {
          ...prev,
          explorations: nextExplorations,
        };

        // Sync Quest progression and award quest XP once
        const questSync = syncQuestsFromExplorations(draft, QUESTS, DESTINATIONS);
        const totalXp = draft.user.total_xp + questSync.xpGainedNow;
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
        if (badgeRes.newlyUnlocked.length > 0) {
          unlockedNow = badgeRes.newlyUnlocked
            .map((ub) => BADGES.find((b) => b.id === ub.badge_id))
            .filter((b): b is Badge => Boolean(b));
        }

        return {
          ...withQuests,
          unlockedBadges: [...withQuests.unlockedBadges, ...badgeRes.newlyUnlocked],
        };
      });

      if (unlockedNow.length > 0) {
        setToasts((prev) => [
          ...prev,
          ...unlockedNow.map((badge) => ({
            id: `${badge.id}-${Date.now()}`,
            badge,
          })),
        ]);
      }
    },
    [],
  );

  const completeDestinationQuiz = useCallback((destinationSlug: string) => {
    if (state.completedQuizzes.includes(destinationSlug)) {
      return { xpAwarded: 0, alreadyCompleted: true };
    }

    const baseQuizXp = 60;
    let totalAwarded = baseQuizXp;
    let unlockedNow: Badge[] = [];

    setState((prev) => {
      if (prev.completedQuizzes.includes(destinationSlug)) {
        totalAwarded = 0;
        return prev;
      }

      const draft: AppProgressState = {
        ...prev,
        completedQuizzes: [...prev.completedQuizzes, destinationSlug],
      };

      const questSync = syncQuestsFromExplorations(draft, QUESTS, DESTINATIONS);
      totalAwarded = baseQuizXp + questSync.xpGainedNow;
      const totalXp = draft.user.total_xp + totalAwarded;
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
      if (badgeRes.newlyUnlocked.length > 0) {
        unlockedNow = badgeRes.newlyUnlocked
          .map((ub) => BADGES.find((b) => b.id === ub.badge_id))
          .filter((b): b is Badge => Boolean(b));
      }

      return {
        ...withQuests,
        unlockedBadges: [...withQuests.unlockedBadges, ...badgeRes.newlyUnlocked],
      };
    });

    if (unlockedNow.length > 0) {
      setToasts((prev) => [
        ...prev,
        ...unlockedNow.map((badge) => ({
          id: `${badge.id}-${Date.now()}`,
          badge,
        })),
      ]);
    }

    return { xpAwarded: totalAwarded, alreadyCompleted: false };
  }, [state.completedQuizzes]);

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
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        preferences: {
          ...prev.user.preferences,
          ...patch,
        },
      },
    }));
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

  const resetDemoProgress = useCallback(() => {
    const fresh = clearProgressState();
    setState(fresh);
    setToasts([]);
  }, []);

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
      dismissToast,
      recordExploration,
      completeDestinationQuiz,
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
      dismissToast,
      recordExploration,
      completeDestinationQuiz,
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

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
