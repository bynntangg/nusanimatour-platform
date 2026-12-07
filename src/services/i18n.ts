import type { LanguageCode } from '../types/models';

const DICTIONARY = {
  id: {
    brandTagline: 'Pindai Cerita, Jelajahi Pesona',
    navHome: 'Home',
    navExplore: 'Explore',
    navDestinations: 'Destinasi',
    navQuest: 'Quest',
    navEvents: 'Events',
    navProfile: 'Profile',
    navQr: 'QR Code',
    navSettings: 'Pengaturan',
    navHelp: 'Bantuan',
    skipToContent: 'Lewati ke konten utama',
    exploreNowCta: 'Explore Now',
    qrHubCta: 'QR Code & Pindai',
    exploreButton: 'Lihat Destinasi',
    saveItem: 'Simpan',
    savedItem: 'Tersimpan',
    demoEventBanner: 'Data demonstrasi — bukan informasi event terverifikasi',
    accessibilityQuick: 'Aksesibilitas',
    footerNote:
      'Prototipe NUSANIMATOUR v2.0 — Data contoh destinasi, event, dan video perlu divalidasi sebelum peluncuran publik.',
  },
  en: {
    brandTagline: 'Scan Stories, Explore Wonders',
    navHome: 'Home',
    navExplore: 'Explore',
    navDestinations: 'Destinations',
    navQuest: 'Quest',
    navEvents: 'Events',
    navProfile: 'Profile',
    navQr: 'QR Code',
    navSettings: 'Settings',
    navHelp: 'Help',
    skipToContent: 'Skip to main content',
    exploreNowCta: 'Explore Now',
    qrHubCta: 'QR Codes & Scan',
    exploreButton: 'View Destination',
    saveItem: 'Save',
    savedItem: 'Saved',
    demoEventBanner: 'Demonstration data — not verified live event information',
    accessibilityQuick: 'Accessibility',
    footerNote:
      'NUSANIMATOUR Prototype v2.0 — Sample destination, event, and media records require validation before public launch.',
  },
} as const;

export type TranslationKey = keyof typeof DICTIONARY.id;

export function t(lang: LanguageCode, key: TranslationKey): string {
  return DICTIONARY[lang]?.[key] ?? DICTIONARY.id[key];
}
