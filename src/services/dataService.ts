import regionsData from '../data/regions.json';
import destinationsRaw from '../data/destinations.json';
import questsData from '../data/quests.json';
import eventsData from '../data/events.json';
import configData from '../data/config.json';
import type {
  Badge,
  CulturalEvent,
  Destination,
  LevelThreshold,
  Quest,
  RegionId,
  RegionInfo,
} from '../types/models';
import { resolveMediaUrl } from '../utils/mediaUrl';

export const QR_BASE_DOMAIN = 'https://nusanimatour.vercel.app';

export const REGIONS = regionsData as RegionInfo[];

// Resolve /aset/* media paths to Cloudflare R2 (when VITE_R2_PUBLIC_URL is set) or keep clean local fallback
export const DESTINATIONS: Destination[] = (destinationsRaw as Destination[]).map(
  (dest) => ({
    ...dest,
    qr_url: dest.qr_url?.trim() || `${QR_BASE_DOMAIN}/destinasi/${dest.slug}`,
    video_url: resolveMediaUrl(dest.video_url),
    thumbnail_url: resolveMediaUrl(dest.thumbnail_url),
    image_gallery: Array.isArray(dest.image_gallery)
      ? dest.image_gallery.map((g) => ({
          ...g,
          url: resolveMediaUrl(g.url),
        }))
      : [],
  }),
);

export const QUESTS = questsData as Quest[];
export const EVENTS = eventsData as CulturalEvent[];
export const LEVEL_THRESHOLDS = configData.levelThresholds as LevelThreshold[];
export const BADGES = configData.badges as Badge[];

export function getRegionById(id: string | undefined): RegionInfo | undefined {
  return REGIONS.find((r) => r.id === id);
}

export function getDestinationBySlug(slug: string | undefined): Destination | undefined {
  if (!slug) return undefined;
  const clean = slug.trim().toLowerCase();
  return DESTINATIONS.find(
    (d) =>
      d.slug === clean ||
      (Array.isArray(d.legacySlugs) && d.legacySlugs.includes(clean)),
  );
}

export function getDestinationsByRegion(regionId: RegionId): Destination[] {
  return DESTINATIONS.filter((d) => d.regionId === regionId);
}

export function getAllDestinationCategories(): string[] {
  const set = new Set<string>();
  DESTINATIONS.forEach((d) => d.category.forEach((c) => set.add(c)));
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
}

export function filterDestinations(
  query: string,
  regionId: RegionId | 'all' = 'all',
  category = 'all',
): Destination[] {
  const q = query.trim().toLowerCase();
  return DESTINATIONS.filter((d) => {
    if (regionId !== 'all' && d.regionId !== regionId) return false;
    if (category !== 'all' && !d.category.includes(category)) return false;
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.slug.toLowerCase().includes(q) ||
      d.region.toLowerCase().includes(q) ||
      d.province.toLowerCase().includes(q) ||
      d.category.some((c) => c.toLowerCase().includes(q)) ||
      d.summary.toLowerCase().includes(q)
    );
  });
}

export function getNearbyDestinations(
  current: Destination,
  limit = 3,
): Destination[] {
  return DESTINATIONS.filter((d) => d.slug !== current.slug)
    .map((d) => {
      const dLat = d.latitude - current.latitude;
      const dLon = d.longitude - current.longitude;
      return { dest: d, distSq: dLat * dLat + dLon * dLon };
    })
    .sort((a, b) => a.distSq - b.distSq)
    .slice(0, limit)
    .map((item) => item.dest);
}

export function getEventById(id: string | undefined): CulturalEvent | undefined {
  return EVENTS.find((e) => e.id === id);
}

export function getEventsForDestination(slug: string): CulturalEvent[] {
  return EVENTS.filter((e) => e.destinationSlug === slug);
}

export function getAllEventCategories(): string[] {
  const set = new Set<string>();
  EVENTS.forEach((e) => set.add(e.category));
  return Array.from(set);
}

export function getAllEventProvinces(): string[] {
  const set = new Set<string>();
  EVENTS.forEach((e) => set.add(e.province));
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
}
