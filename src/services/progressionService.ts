import type {
  AppProgressState,
  Badge,
  CulturalEvent,
  Destination,
  EventStatus,
  ExplorationRecord,
  LevelThreshold,
  Quest,
  RegionId,
  UserBadge,
  UserQuestProgress,
} from '../types/models';

export interface LevelCalculationResult {
  level: number;
  title: string;
  perks: string;
  currentXp: number;
  currentLevelMinXp: number;
  nextLevelMinXp: number | null;
  xpToNextLevel: number;
  progressPercent: number;
}

export function calculateLevelInfo(
  totalXp: number,
  thresholds: LevelThreshold[],
): LevelCalculationResult {
  const sorted = [...thresholds].sort((a, b) => a.minXp - b.minXp);
  if (sorted.length === 0) {
    return {
      level: 1,
      title: 'Penjelajah Pemula',
      perks: '',
      currentXp: totalXp,
      currentLevelMinXp: 0,
      nextLevelMinXp: null,
      xpToNextLevel: 0,
      progressPercent: 100,
    };
  }

  let current = sorted[0];
  let next: LevelThreshold | null = null;

  for (let i = 0; i < sorted.length; i += 1) {
    if (totalXp >= sorted[i].minXp) {
      current = sorted[i];
      next = sorted[i + 1] ?? null;
    } else {
      break;
    }
  }

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      perks: current.perks,
      currentXp: totalXp,
      currentLevelMinXp: current.minXp,
      nextLevelMinXp: null,
      xpToNextLevel: 0,
      progressPercent: 100,
    };
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const gained = Math.max(0, totalXp - current.minXp);
  const progressPercent = Math.min(100, Math.round((gained / span) * 100));

  return {
    level: current.level,
    title: current.title,
    perks: current.perks,
    currentXp: totalXp,
    currentLevelMinXp: current.minXp,
    nextLevelMinXp: next.minXp,
    xpToNextLevel: Math.max(0, next.minXp - totalXp),
    progressPercent,
  };
}

export function getUniqueExploredDestinations(
  explorations: ExplorationRecord[],
  destinations: Destination[],
): Destination[] {
  const bySlug = new Map(destinations.map((d) => [d.slug, d]));
  const seen = new Set<string>();
  const result: Destination[] = [];
  explorations.forEach((rec) => {
    if (!seen.has(rec.destination_slug)) {
      const found = bySlug.get(rec.destination_slug);
      if (found) {
        seen.add(rec.destination_slug);
        result.push(found);
      }
    }
  });
  return result;
}

export function getExploredRegions(
  explorations: ExplorationRecord[],
  destinations: Destination[],
): RegionId[] {
  const uniqueDests = getUniqueExploredDestinations(explorations, destinations);
  return Array.from(new Set(uniqueDests.map((d) => d.regionId)));
}

export function computeQuestProgressCount(
  quest: Quest,
  uniqueExploredDestinations: Destination[],
  completedQuizzesCount = 0,
): number {
  if (quest.ruleType === 'total_destinations') {
    return uniqueExploredDestinations.length;
  }
  if (quest.ruleType === 'region_destinations' && quest.regionId) {
    return uniqueExploredDestinations.filter((d) => d.regionId === quest.regionId)
      .length;
  }
  if (quest.ruleType === 'category_destinations' && quest.categoryMatch) {
    const match = quest.categoryMatch.toLowerCase();
    return uniqueExploredDestinations.filter((d) =>
      d.category.some((c) => c.toLowerCase() === match),
    ).length;
  }
  if (quest.ruleType === 'completed_quizzes') {
    return completedQuizzesCount;
  }
  return 0;
}

export interface QuestSyncResult {
  userQuests: Record<string, UserQuestProgress>;
  xpGainedNow: number;
  newlyCompletedQuests: Quest[];
}

export function syncQuestsFromExplorations(
  state: AppProgressState,
  quests: Quest[],
  destinations: Destination[],
): QuestSyncResult {
  const uniqueDests = getUniqueExploredDestinations(state.explorations, destinations);
  const completedQuizzesCount = (state.completedQuizzes ?? []).length;
  const nextUserQuests: Record<string, UserQuestProgress> = { ...state.userQuests };
  const newlyCompletedQuests: Quest[] = [];
  let xpGainedNow = 0;
  const nowIso = new Date().toISOString();

  quests.forEach((quest) => {
    if (!quest.status) return;
    const rawCount = computeQuestProgressCount(quest, uniqueDests, completedQuizzesCount);
    const cappedProgress = Math.min(quest.target, rawCount);
    const existing = nextUserQuests[quest.id];
    const completed = rawCount >= quest.target;

    if (existing?.reward_claimed) {
      nextUserQuests[quest.id] = {
        ...existing,
        progress: Math.max(existing.progress, cappedProgress),
      };
      return;
    }

    if (completed) {
      xpGainedNow += quest.reward_xp;
      newlyCompletedQuests.push(quest);
      nextUserQuests[quest.id] = {
        id: existing?.id ?? `uq-${quest.id}`,
        user_id: state.user.id,
        quest_id: quest.id,
        progress: quest.target,
        completed_at: nowIso,
        reward_claimed: true,
      };
    } else {
      nextUserQuests[quest.id] = {
        id: existing?.id ?? `uq-${quest.id}`,
        user_id: state.user.id,
        quest_id: quest.id,
        progress: cappedProgress,
        completed_at: null,
        reward_claimed: false,
      };
    }
  });

  return {
    userQuests: nextUserQuests,
    xpGainedNow,
    newlyCompletedQuests,
  };
}

export interface BadgeEvaluation {
  badge: Badge;
  unlocked: boolean;
  unlockedAt: string | null;
  currentValue: number;
  targetValue: number;
}

export function evaluateBadges(
  state: AppProgressState,
  quests: Quest[],
  destinations: Destination[],
  badges: Badge[],
): {
  evaluations: BadgeEvaluation[];
  newlyUnlocked: UserBadge[];
} {
  const uniqueDests = getUniqueExploredDestinations(state.explorations, destinations);
  const existingMap = new Map(state.unlockedBadges.map((u) => [u.badge_id, u]));
  const questMap = new Map(quests.map((q) => [q.id, q]));
  const newlyUnlocked: UserBadge[] = [];
  const nowIso = new Date().toISOString();

  const evaluations: BadgeEvaluation[] = badges.map((badge) => {
    let currentValue = 0;
    let targetValue = 1;
    let meets = false;

    if (badge.questId) {
      const quest = questMap.get(badge.questId);
      const uq = state.userQuests[badge.questId];
      targetValue = quest?.target ?? 1;
      currentValue = uq?.progress ?? 0;
      meets = Boolean(uq?.completed_at);
    } else if (badge.minDestinations) {
      targetValue = badge.minDestinations;
      currentValue = Math.min(targetValue, uniqueDests.length);
      meets = uniqueDests.length >= targetValue;
    }

    const existing = existingMap.get(badge.id);
    if (existing) {
      return {
        badge,
        unlocked: true,
        unlockedAt: existing.unlocked_at,
        currentValue: targetValue,
        targetValue,
      };
    }

    if (meets) {
      const entry: UserBadge = {
        user_id: state.user.id,
        badge_id: badge.id,
        unlocked_at: nowIso,
      };
      newlyUnlocked.push(entry);
      return {
        badge,
        unlocked: true,
        unlockedAt: nowIso,
        currentValue: targetValue,
        targetValue,
      };
    }

    return {
      badge,
      unlocked: false,
      unlockedAt: null,
      currentValue,
      targetValue,
    };
  });

  return { evaluations, newlyUnlocked };
}

export function computeEventStatus(
  event: CulturalEvent,
  now: Date = new Date(),
): EventStatus {
  if (event.explicitCancelled) {
    return 'Dibatalkan';
  }

  const startDateStr = event.event_date;
  const endDateStr = event.end_date ?? event.event_date;
  const startTimeStr = event.startTime || '00:00';
  const endTimeStr = event.endTime || '23:59';

  const start = new Date(`${startDateStr}T${startTimeStr}:00`);
  const end = new Date(`${endDateStr}T${endTimeStr}:00`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 'Akan Datang';
  }

  if (now.getTime() > end.getTime()) {
    return 'Selesai';
  }
  if (now.getTime() >= start.getTime() && now.getTime() <= end.getTime()) {
    return 'Sedang Berlangsung';
  }
  return 'Akan Datang';
}
