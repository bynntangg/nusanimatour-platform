import type { Destination, GalleryImage } from '../types/models';

const SCENE_PALETTES: Record<string, [string, string, string]> = {
  heritage: ['#f7f3e9', '#c7a45b', '#174c3c'],
  volcano: ['#fef3c7', '#b45309', '#1e293b'],
  marine: ['#e0f2fe', '#0284c7', '#0c4a6e'],
  forest: ['#dcfce7', '#15803d', '#14532d'],
  culture: ['#ffedd5', '#c7a45b', '#431407'],
  lake: ['#ccfbf1', '#0f766e', '#134e4a'],
};

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildDestinationSvgDataUrl(
  dest: Pick<Destination, 'name' | 'province' | 'region' | 'slug' | 'storytelling'>,
  variant: 0 | 1 | 2 = 0,
): string {
  const scene =
    dest.storytelling?.chapters?.[variant % Math.max(1, dest.storytelling.chapters.length)]
      ?.visualScene || 'heritage';
  const [sky, accent, deep] = SCENE_PALETTES[scene] || SCENE_PALETTES.heritage;

  const subtitle =
    variant === 0
      ? `${dest.province} • ${dest.region}`
      : variant === 1
        ? `Pesona Budaya & Sejarah ${dest.name}`
        : `Panorama Alam & Eksplorasi ${dest.name}`;

  const shapeLayer =
    variant === 1
      ? `
        <path d="M0 320 Q200 265 400 305 T800 290 L800 450 L0 450 Z" fill="${deep}" opacity="0.88" />
        <path d="M235 235 Q400 135 565 235 L525 262 L275 262 Z" fill="${accent}" opacity="0.92" />
        <rect x="305" y="262" width="190" height="72" rx="6" fill="#26332d" />
      `
      : variant === 2
        ? `
          <path d="M40 340 L215 170 L345 255 L465 130 L615 245 L760 185 L800 340 L800 450 L0 450 Z" fill="${deep}" opacity="0.86" />
          <circle cx="195" cy="118" r="42" fill="${accent}" opacity="0.85" />
        `
        : `
          <path d="M0 290 Q180 235 370 280 T800 260 L800 450 L0 450 Z" fill="${deep}" opacity="0.88" />
          <path d="M120 305 Q290 205 465 285 T720 265 L720 450 L120 450 Z" fill="${accent}" opacity="0.28" />
          <circle cx="620" cy="115" r="48" fill="${accent}" opacity="0.88" />
        `;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="g-${esc(dest.slug)}-${variant}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${sky}" />
        <stop offset="100%" stop-color="${deep}" stop-opacity="0.72" />
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#g-${esc(dest.slug)}-${variant})" />
    ${shapeLayer}
    <rect x="28" y="26" width="180" height="30" rx="15" fill="#174C3C" />
    <text x="118" y="46" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="#F7F3E9">${esc(dest.region.toUpperCase())}</text>
    <rect x="28" y="382" width="744" height="48" rx="10" fill="rgba(23, 76, 60, 0.9)" />
    <text x="48" y="411" font-family="system-ui, sans-serif" font-size="20" font-weight="700" fill="#FFFFFF">${esc(dest.name)}</text>
    <text x="752" y="411" text-anchor="end" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="#F7F3E9">${esc(subtitle)}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function buildDestinationGallery(
  dest: Pick<Destination, 'name' | 'province' | 'region' | 'slug' | 'storytelling'>,
): GalleryImage[] {
  return [
    {
      url: buildDestinationSvgDataUrl(dest, 0),
      alt: `Ilustrasi utama ${dest.name} di ${dest.province}`,
      caption: `Suasana utama ${dest.name} (${dest.province})`,
    },
    {
      url: buildDestinationSvgDataUrl(dest, 1),
      alt: `Ilustrasi budaya dan cerita ${dest.name}`,
      caption: `Jejak cerita dan arsitektur budaya ${dest.name}`,
    },
    {
      url: buildDestinationSvgDataUrl(dest, 2),
      alt: `Ilustrasi bentang alam sekitar ${dest.name}`,
      caption: `Lanskap kawasan sekitar ${dest.name}`,
    },
  ];
}
