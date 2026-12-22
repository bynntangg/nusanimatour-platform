import { beforeEach, describe, expect, it } from 'vitest';
import {
  BADGES,
  DESTINATIONS,
  EVENTS,
  LEVEL_THRESHOLDS,
  QUESTS,
  REGIONS,
  filterDestinations,
  getDestinationBySlug,
  getDestinationsByRegion,
  getNearbyDestinations,
} from '../services/dataService';
import {
  calculateLevelInfo,
  computeEventStatus,
  evaluateBadges,
  syncQuestsFromExplorations,
} from '../services/progressionService';
import {
  STORAGE_KEY,
  clearProgressState,
  createDefaultState,
  loadProgressState,
  saveProgressState,
} from '../services/storageService';
import {
  computeExplorerLeaderboard,
  getDestinationEducationBrief,
  getDestinationQuiz,
} from '../services/quizService';
import {
  generateQrJpgBlob,
  generateQrMatrix,
  generateQrSvgString,
  renderQrToCanvas,
} from '../utils/qrMatrix';
import { buildMediaBaseUrl, resolveMediaUrl } from '../utils/mediaUrl';
import {
  isQuizSoundEnabled,
  playQuizCompleteSound,
  playQuizCorrectSound,
  playQuizWrongSound,
  setQuizSoundEnabled,
} from '../utils/quizSound';
import { LANGUAGE_OPTIONS, translateCategory } from '../services/i18n';
import {
  localizeDestination,
  localizeEvent,
  localizeQuest,
} from '../services/contentI18n';

describe('PRD v2.0 Dataset, QR Matrix, and Quest Engine', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('contains exact 6 regions and 30 v2.0 destination slugs (5 per region)', () => {
    expect(REGIONS).toHaveLength(6);
    expect(DESTINATIONS).toHaveLength(30);
    REGIONS.forEach((r) => {
      expect(getDestinationsByRegion(r.id)).toHaveLength(5);
    });

    const expectedSlugs = [
      'danau-toba',
      'taman-nasional-gunung-leuser',
      'candi-borobudur',
      'bromo',
      'taman-nasional-ujung-kulon',
      'taman-nasional-tanjung-puting',
      'pura-luhur-uluwatu',
      'taman-nasional-komodo',
      'raja-ampat',
      'taman-nasional-teluk-cenderawasih',
    ];
    expectedSlugs.forEach((slug) => {
      const found = getDestinationBySlug(slug);
      expect(found?.slug).toBe(slug);
      expect(typeof found?.video_url).toBe('string');
      expect(typeof found?.thumbnail_url).toBe('string');
      expect(found?.image_gallery).toHaveLength(10);
      expect(
        found?.image_gallery.every(
          (g) =>
            typeof g.url === 'string' &&
            typeof g.alt === 'string' &&
            typeof g.caption === 'string',
        ),
      ).toBe(true);
    });
    // Every destination carries 10 empty carousel slots ready for user photos
    DESTINATIONS.forEach((dest) => {
      expect(dest.image_gallery).toHaveLength(10);
    });
    // Legacy slug alias resolves to canonical v2.0 slug
    expect(getDestinationBySlug('borobudur')?.slug).toBe('candi-borobudur');
  });

  it('generates distinct ECC-M QR codes with quiet zones for all 30 destinations (AT-19)', () => {
    const svgs = new Set<string>();
    DESTINATIONS.forEach((d) => {
      expect(d.qr_url).toBe(`https://nusanimatour.vercel.app/destinasi/${d.slug}`);
      const matrix = generateQrMatrix(d.qr_url);
      expect(matrix.length).toBeGreaterThanOrEqual(21);
      // Top-left 7x7 finder outer corners are dark
      expect(matrix[0][0]).toBe(true);
      expect(matrix[0][6]).toBe(true);
      expect(matrix[6][0]).toBe(true);
      const svg = generateQrSvgString(d.qr_url, 4);
      expect(svg).toContain('<svg');
      svgs.add(svg);
    });
    expect(svgs.size).toBe(30);

    // Raster canvas export renders solid white JPEG background + dark finder/data modules
    const rects: Array<{ fillStyle: string; x: number; y: number; w: number; h: number }> = [];
    const mockCtx = {
      _fillStyle: '',
      set fillStyle(val: string) {
        this._fillStyle = val;
      },
      get fillStyle() {
        return this._fillStyle;
      },
      fillRect(x: number, y: number, w: number, h: number) {
        rects.push({ fillStyle: this._fillStyle, x, y, w, h });
      },
    };
    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: () => mockCtx,
    } as unknown as HTMLCanvasElement;

    const tobaUrl = 'https://nusanimatour.vercel.app/destinasi/danau-toba';
    const matrix = generateQrMatrix(tobaUrl);
    const expectedPx = (matrix.length + 8) * 24;
    expect(renderQrToCanvas(tobaUrl, mockCanvas, 4, 24)).toBe(true);
    expect(mockCanvas.width).toBe(expectedPx);
    expect(mockCanvas.height).toBe(expectedPx);
    expect(rects[0]).toEqual({
      fillStyle: '#FFFFFF',
      x: 0,
      y: 0,
      w: expectedPx,
      h: expectedPx,
    });
    expect(rects[1].fillStyle).toBe('#174C3C');
    expect(typeof generateQrJpgBlob).toBe('function');
  });

  it('filters destinations and resolves 3 nearby recommendations', () => {
    expect(filterDestinations('raja ampat')).toHaveLength(1);
    expect(filterDestinations('', 'sumatera')).toHaveLength(5);
    const rajaAmpat = getDestinationBySlug('raja-ampat')!;
    const nearby = getNearbyDestinations(rajaAmpat, 3);
    expect(nearby).toHaveLength(3);
    expect(nearby.every((n) => n.slug !== rajaAmpat.slug)).toBe(true);
  });

  it('calculates levels and prevents duplicate quest XP on repeated explorations', () => {
    expect(calculateLevelInfo(0, LEVEL_THRESHOLDS).level).toBe(1);
    expect(calculateLevelInfo(200, LEVEL_THRESHOLDS).level).toBe(2);
    expect(calculateLevelInfo(1100, LEVEL_THRESHOLDS).level).toBe(5);

    const state = createDefaultState();
    // 3 Sumatera destinations (including duplicate danau-toba)
    state.explorations = [
      {
        id: 'e1',
        user_id: state.user.id,
        destination_id: 1,
        destination_slug: 'danau-toba',
        explored_at: '2026-12-06T00:00:00Z',
        source: 'qr',
      },
      {
        id: 'e1-dup',
        user_id: state.user.id,
        destination_id: 1,
        destination_slug: 'danau-toba',
        explored_at: '2026-12-06T00:05:00Z',
        source: 'map',
      },
      {
        id: 'e2',
        user_id: state.user.id,
        destination_id: 3,
        destination_slug: 'jam-gadang',
        explored_at: '2026-12-06T00:10:00Z',
        source: 'map',
      },
      {
        id: 'e3',
        user_id: state.user.id,
        destination_id: 5,
        destination_slug: 'pulau-weh',
        explored_at: '2026-12-06T00:15:00Z',
        source: 'search',
      },
    ];

    const sync1 = syncQuestsFromExplorations(state, QUESTS, DESTINATIONS);
    expect(sync1.userQuests['quest-pesona-sumatera'].progress).toBe(3);
    expect(sync1.userQuests['quest-pesona-sumatera'].completed_at).not.toBeNull();
    expect(sync1.userQuests['quest-jelajah-nusantara'].progress).toBe(3); // deduplicated from 4 records
    expect(sync1.xpGainedNow).toBe(180);

    // Second sync with reward_claimed=true awards 0 extra XP
    const stateAfter = {
      ...state,
      userQuests: sync1.userQuests,
    };
    const sync2 = syncQuestsFromExplorations(stateAfter, QUESTS, DESTINATIONS);
    expect(sync2.xpGainedNow).toBe(0);

    const badgeRes = evaluateBadges(stateAfter, QUESTS, DESTINATIONS, BADGES);
    expect(badgeRes.newlyUnlocked.map((b) => b.badge_id)).toContain(
      'badge-pesona-sumatera',
    );
  });

  it('computes event statuses consistently including explicit cancellation', () => {
    const refNow = new Date('2026-12-06T18:30:00');
    const ongoing = EVENTS.find((e) => e.id === 'evt-uluwatu-kecak')!;
    const upcoming = EVENTS.find((e) => e.id === 'evt-borobudur-lantern')!;
    const finished = EVENTS.find((e) => e.id === 'evt-bromo-kasada-sim')!;
    const cancelled = EVENTS.find((e) => e.id === 'evt-sentani-craft-cancelled')!;

    expect(computeEventStatus(ongoing, refNow)).toBe('Sedang Berlangsung');
    expect(computeEventStatus(upcoming, refNow)).toBe('Akan Datang');
    expect(computeEventStatus(finished, refNow)).toBe('Selesai');
    expect(computeEventStatus(cancelled, refNow)).toBe('Dibatalkan');

    // All 25 events (12 demo + 13 curated upcoming 2027) keep complete metadata with empty image_url
    expect(EVENTS).toHaveLength(25);
    expect(EVENTS.filter((ev) => !ev.isDemo)).toHaveLength(13);
    EVENTS.forEach((ev) => {
      expect(ev.image_url).toBe('');
      expect(ev.title.length).toBeGreaterThan(5);
      expect(ev.location.length).toBeGreaterThan(5);
      expect(ev.description.length).toBeGreaterThan(10);
      expect(ev.ticketInformation.length).toBeGreaterThan(5);
      expect(ev.organizer.length).toBeGreaterThan(3);
      expect(ev.source.length).toBeGreaterThan(5);
    });
  });

  it('persists and resets state via localStorage cleanly', () => {
    const state = createDefaultState();
    state.user.total_xp = 450;
    saveProgressState(state);

    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    const restored = loadProgressState();
    expect(restored.user.total_xp).toBe(450);

    const cleared = clearProgressState();
    expect(cleared.user.total_xp).toBe(0);
    expect(cleared.completedQuizzes).toEqual([]);
  });

  it('validates real Indonesia coordinates and builds Kok Bisa brief + 10-question quiz per destination + explorer ranking', () => {
    DESTINATIONS.forEach((dest) => {
      expect(Number.isFinite(dest.latitude)).toBe(true);
      expect(Number.isFinite(dest.longitude)).toBe(true);
      expect(dest.latitude).toBeGreaterThanOrEqual(-11.2);
      expect(dest.latitude).toBeLessThanOrEqual(6.2);
      expect(dest.longitude).toBeGreaterThanOrEqual(94.8);
      expect(dest.longitude).toBeLessThanOrEqual(141.1);

      const brief = getDestinationEducationBrief(dest);
      expect(brief.historyPoint.length).toBeGreaterThan(20);
      expect(brief.demographyPoint.length).toBeGreaterThan(20);
      expect(brief.infoPoint.length).toBeGreaterThan(20);

      const quiz = getDestinationQuiz(dest, DESTINATIONS);
      expect(quiz).toHaveLength(10);
      quiz.forEach((q) => {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.toLowerCase())).size).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
      });
    });

    const boardLow = computeExplorerLeaderboard({
      userId: 'u1',
      userName: 'Explorer',
      characterId: 'nakhoda-samudra',
      xp: 0,
      medals: 0,
      exploredCount: 0,
    });
    expect(boardLow.userRank).toBe(6);

    const boardHigh = computeExplorerLeaderboard({
      userId: 'u1',
      userName: 'Explorer',
      characterId: 'nakhoda-samudra',
      xp: 1500,
      medals: 7,
      exploredCount: 20,
    });
    expect(boardHigh.userRank).toBe(1);
    expect(boardHigh.entries[0].isCurrentUser).toBe(true);
  });

  it('resolves local /aset/* paths cleanly to Supabase Storage or Cloudflare R2 public URLs when configured', () => {
    const supabaseBase = buildMediaBaseUrl({
      VITE_SUPABASE_URL: 'https://demo-proj.supabase.co/',
      VITE_SUPABASE_STORAGE_BUCKET: 'nusanimatour-media',
    });
    expect(supabaseBase).toBe('https://demo-proj.supabase.co/storage/v1/object/public/nusanimatour-media');
    expect(resolveMediaUrl('/aset/video/danau toba.mp4', supabaseBase)).toBe(
      'https://demo-proj.supabase.co/storage/v1/object/public/nusanimatour-media/aset/video/danau%20toba.mp4',
    );
    expect(resolveMediaUrl('/aset/video/danau toba.mp4', '')).toBe('/aset/video/danau toba.mp4');
    expect(
      resolveMediaUrl('/aset/video/danau toba.mp4', 'https://pub-demo.r2.dev/'),
    ).toBe('https://pub-demo.r2.dev/aset/video/danau%20toba.mp4');
    expect(
      resolveMediaUrl('/aset/video/danau%20toba.mp4', 'https://media.nusanimatour.id'),
    ).toBe('https://media.nusanimatour.id/aset/video/danau%20toba.mp4');
    expect(
      resolveMediaUrl('https://cdn.example.com/custom.mp4', supabaseBase),
    ).toBe('https://cdn.example.com/custom.mp4');
    expect(resolveMediaUrl('', supabaseBase)).toBe('');
  });

  it('plays Web Audio sound effects safely for correct, wrong, and completed quiz states and honors mute toggle', () => {
    const startedOscs: number[] = [];
    class MockAudioContext {
      currentTime = 0;
      destination = {};
      state = 'running';
      createOscillator() {
        return {
          type: 'sine',
          frequency: { setValueAtTime: (freq: number) => startedOscs.push(freq) },
          connect: () => undefined,
          start: () => undefined,
          stop: () => undefined,
        };
      }
      createGain() {
        return {
          gain: {
            setValueAtTime: () => undefined,
            exponentialRampToValueAtTime: () => undefined,
          },
          connect: () => undefined,
        };
      }
      resume() {
        return Promise.resolve();
      }
    }

    const prevCtx = (window as unknown as { AudioContext?: unknown }).AudioContext;
    (window as unknown as { AudioContext?: unknown }).AudioContext = MockAudioContext;

    try {
      setQuizSoundEnabled(true);
      expect(isQuizSoundEnabled()).toBe(true);
      expect(playQuizCorrectSound(2)).toBe(true);
      expect(playQuizWrongSound()).toBe(true);
      expect(playQuizCompleteSound(true)).toBe(true);
      expect(playQuizCompleteSound(false)).toBe(true);
      expect(startedOscs.length).toBe(4 + 2 + 4 + 3);

      setQuizSoundEnabled(false);
      expect(isQuizSoundEnabled()).toBe(false);
      expect(playQuizCorrectSound(1)).toBe(false);
      expect(playQuizWrongSound()).toBe(false);
      expect(playQuizCompleteSound(true)).toBe(false);
    } finally {
      (window as unknown as { AudioContext?: unknown }).AudioContext = prevCtx;
    }
  });

  it('keeps local video paths lowercase and URL-safe for Linux/Vercel deployment compatibility', () => {
    const toba = getDestinationBySlug('danau-toba');
    expect(toba?.video_url).toBe('/aset/video/danau-toba.mp4');

    DESTINATIONS.forEach((d) => {
      if (d.video_url && d.video_url.startsWith('/aset/')) {
        expect(d.video_url).toBe(d.video_url.toLowerCase());
        expect(d.video_url).not.toContain(' ');
      }
    });
  });

  it('localizes all destinations, quests, events, and quizzes across 6 languages', () => {
    expect(LANGUAGE_OPTIONS).toHaveLength(6);
    const toba = getDestinationBySlug('danau-toba')!;
    const sumateraQuest = QUESTS.find((q) => q.id === 'quest-pesona-sumatera')!;
    const firstEvent = EVENTS[0];

    LANGUAGE_OPTIONS.forEach(({ code }) => {
      const locDest = localizeDestination(toba, code);
      expect(locDest.name.length).toBeGreaterThan(2);
      expect(locDest.description.length).toBeGreaterThan(20);
      expect(locDest.history.length).toBeGreaterThan(20);

      const locQuest = localizeQuest(sumateraQuest, code);
      expect(locQuest.title.length).toBeGreaterThan(3);

      const locEvent = localizeEvent(firstEvent, code);
      expect(locEvent.title.length).toBeGreaterThan(3);
      expect(locEvent.description.length).toBeGreaterThan(10);

      const quiz = getDestinationQuiz(toba, DESTINATIONS, code);
      expect(quiz).toHaveLength(10);
      quiz.forEach((q) => {
        expect(q.question.length).toBeGreaterThan(8);
        expect(q.options).toHaveLength(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
      });
    });

    expect(localizeDestination(toba, 'en').name).toBe('Lake Toba');
    expect(translateCategory('en', 'Alam')).toBe('Nature');
  });
});
