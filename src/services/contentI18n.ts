import type {
  Badge,
  CulturalEvent,
  Destination,
  LanguageCode,
  Quest,
  RegionInfo,
} from '../types/models';
import {
  DESTINATIONS_WEST_I18N,
  type DestinationTranslationEntry,
} from '../data/translations/destinationsWestI18n';
import { DESTINATIONS_EAST_I18N } from '../data/translations/destinationsEastI18n';
import { EVENTS_I18N } from '../data/translations/eventsI18n';
import {
  BADGE_I18N,
  CHARACTER_I18N,
  CURATED_DEMOGRAPHY_I18N,
  DEMOGRAPHY_REGION_I18N,
  LEVEL_I18N,
  QUEST_I18N,
  REGION_I18N,
  type Localized5,
} from '../data/translations/regionsQuestsBadges';

export const ALL_DESTINATIONS_I18N: Record<string, Localized5<DestinationTranslationEntry>> = {
  ...DESTINATIONS_WEST_I18N,
  ...DESTINATIONS_EAST_I18N,
};

export function getDestinationTranslation(
  slug: string,
  language: LanguageCode,
): DestinationTranslationEntry | null {
  if (language === 'id') return null;
  return ALL_DESTINATIONS_I18N[slug]?.[language] ?? null;
}

export function localizeRegion(region: RegionInfo, language: LanguageCode): RegionInfo {
  if (language === 'id') return region;
  const trRegion = REGION_I18N[region.id]?.[language];
  if (!trRegion) return region;
  return {
    ...region,
    name: trRegion.name,
    tagline: trRegion.tagline,
    description: trRegion.description,
  };
}

export function getLocalizedRegionName(regionId: RegionInfo['id'], fallbackName: string, language: LanguageCode): string {
  if (language === 'id') return fallbackName;
  return REGION_I18N[regionId]?.[language]?.name ?? fallbackName;
}

export function localizeDestination(dest: Destination, language: LanguageCode): Destination {
  if (language === 'id') return dest;
  const regionName = getLocalizedRegionName(dest.regionId, dest.region, language);
  const entry = getDestinationTranslation(dest.slug, language);
  if (!entry) {
    return {
      ...dest,
      region: regionName,
    };
  }

  return {
    ...dest,
    name: entry.name ?? dest.name,
    region: regionName,
    province: entry.province ?? dest.province,
    summary: entry.summary,
    description: entry.description,
    highlights: entry.highlights,
    history: entry.history,
    culture: entry.culture,
    activities: entry.activities,
    bestTime: entry.bestTime,
    accessTips: entry.accessTips,
    facilities: entry.facilities,
    accessibility: {
      ...dest.accessibility,
      wheelchairInfo: entry.wheelchairInfo,
      guidingPathInfo: entry.guidingPathInfo,
      notes: entry.accessNotes,
    },
    storytelling: {
      title: entry.storyTitle,
      chapters: dest.storytelling.chapters.map((ch, idx) => {
        const chTr = entry.chapters[idx];
        if (!chTr) return ch;
        return {
          ...ch,
          title: chTr.title,
          caption: chTr.caption,
          narration: chTr.narration,
          highlightFact: chTr.highlightFact,
        };
      }),
    },
  };
}

export function localizeQuest(quest: Quest, language: LanguageCode): Quest {
  if (language === 'id') return quest;
  const entry = QUEST_I18N[quest.id]?.[language];
  if (!entry) return quest;
  return {
    ...quest,
    title: entry.title,
    description: entry.description,
    targetLabel: entry.targetLabel,
  };
}

export function localizeBadge(badge: Badge, language: LanguageCode): Badge {
  if (language === 'id') return badge;
  const entry = BADGE_I18N[badge.id]?.[language];
  if (!entry) return badge;
  return {
    ...badge,
    name: entry.name,
    description: entry.description,
    requirementLabel: entry.requirementLabel,
  };
}

export function getBadgeMetaTranslation(
  badgeId: string,
  language: LanguageCode,
): { tierLabel: string; ribbonText: string; rarityLabel: string } | null {
  if (language === 'id') return null;
  const entry = BADGE_I18N[badgeId]?.[language];
  if (!entry) return null;
  return {
    tierLabel: entry.tierLabel,
    ribbonText: entry.ribbonText,
    rarityLabel: entry.rarityLabel,
  };
}

export function localizeLevelInfo<
  T extends { level: number; title: string; perks?: string },
>(levelInfo: T, language: LanguageCode): T {
  if (language === 'id') return levelInfo;
  const entry = LEVEL_I18N[levelInfo.level]?.[language];
  if (!entry) return levelInfo;
  return {
    ...levelInfo,
    title: entry.title,
    ...(levelInfo.perks !== undefined ? { perks: entry.perks } : {}),
  };
}

export function localizeCharacter<
  T extends { id: string; role: string; specialty: string },
>(char: T, language: LanguageCode): T {
  if (language === 'id') return char;
  const entry = CHARACTER_I18N[char.id]?.[language];
  if (!entry) return char;
  return {
    ...char,
    role: entry.role,
    specialty: entry.specialty,
  };
}

export function localizeEvent(event: CulturalEvent, language: LanguageCode): CulturalEvent {
  if (language === 'id') return event;
  const regionName = getLocalizedRegionName(event.regionId, event.region, language);
  const destEntry = getDestinationTranslation(event.destinationSlug, language);
  const localizedDestination = destEntry?.name ?? event.destination;
  const localizedProvince = destEntry?.province ?? event.province;
  const evtEntry = EVENTS_I18N[event.id]?.[language];

  if (!evtEntry) {
    return {
      ...event,
      region: regionName,
      destination: localizedDestination,
      province: localizedProvince,
    };
  }

  return {
    ...event,
    region: regionName,
    destination: localizedDestination,
    province: localizedProvince,
    title: evtEntry.title,
    description: evtEntry.description,
    location: evtEntry.location,
    organizer: evtEntry.organizer,
    ticketInformation: evtEntry.ticketInformation,
    source: evtEntry.source,
    cancellationReason: evtEntry.cancellationReason ?? event.cancellationReason,
  };
}

export function getLocalizedDemography(
  dest: Destination,
  language: LanguageCode,
  indonesianFallback: string,
): string {
  if (language === 'id') return indonesianFallback;
  const destDemo = ALL_DESTINATIONS_I18N[dest.slug]?.[language]?.demography;
  if (destDemo) return destDemo;
  const curated = CURATED_DEMOGRAPHY_I18N[dest.slug]?.[language];
  if (curated) return curated;
  const regional = DEMOGRAPHY_REGION_I18N[dest.regionId]?.[language];
  if (regional) {
    const prov = ALL_DESTINATIONS_I18N[dest.slug]?.[language]?.province ?? dest.province;
    if (language === 'en') return `${regional} Located in ${prov}.`;
    if (language === 'ja') return `${regional}（${prov}）`;
    if (language === 'zh') return `${regional}（位于${prov}）`;
    if (language === 'ko') return `${regional} (${prov} 소재)`;
    return `${regional} Situé dans la province de ${prov}.`;
  }
  return indonesianFallback;
}
