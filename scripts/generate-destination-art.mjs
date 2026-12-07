import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const destinations = JSON.parse(
  fs.readFileSync(path.join(root, 'src/data/destinations.json'), 'utf8'),
);
const regions = JSON.parse(
  fs.readFileSync(path.join(root, 'src/data/regions.json'), 'utf8'),
);

const outDir = path.join(root, 'public/assets/destinations');
fs.mkdirSync(outDir, { recursive: true });

const regionMap = Object.fromEntries(regions.map((r) => [r.id, r]));

const scenePalettes = {
  heritage: ['#fef3c7', '#d97706', '#451a03', '#78350f'],
  volcano: ['#fde68a', '#ea580c', '#1e293b', '#334155'],
  marine: ['#e0f2fe', '#0284c7', '#0c4a6e', '#0d9488'],
  forest: ['#dcfce7', '#16a34a', '#064e3b', '#14532d'],
  culture: ['#ffedd5', '#b45309', '#431407', '#0f766e'],
  lake: ['#ccfbf1', '#0d9488', '#134e4a', '#115e59'],
};

function escXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function buildSceneShapes(scene, id, accent) {
  if (scene === 'heritage') {
    return `
      <ellipse cx="480" cy="390" rx="340" ry="60" fill="rgba(255,255,255,0.12)" />
      <rect x="250" y="295" width="300" height="40" rx="6" fill="#573b26" />
      <rect x="290" y="255" width="220" height="42" rx="6" fill="#6b4b32" />
      <rect x="330" y="218" width="140" height="40" rx="6" fill="#7c593c" />
      <path d="M372 218 L400 140 L428 218 Z" fill="#8f6847" />
      <circle cx="348" cy="204" r="14" fill="#6b4b32" />
      <circle cx="452" cy="204" r="14" fill="#6b4b32" />
      <circle cx="400" cy="134" r="10" fill="${accent}" />
    `;
  }
  if (scene === 'volcano') {
    return `
      <path d="M40 360 L250 185 L320 235 L430 135 L540 235 L635 170 L760 360 Z" fill="#2c3e50" opacity="0.88" />
      <path d="M350 360 L430 135 L510 360 Z" fill="#1e293b" />
      <ellipse cx="430" cy="136" rx="28" ry="8" fill="#fb923c" />
      <path d="M412 128 Q430 92 448 128" fill="none" stroke="#fed7aa" stroke-width="5" stroke-linecap="round" opacity="0.7" />
      <ellipse cx="400" cy="378" rx="350" ry="38" fill="${accent}" opacity="0.28" />
    `;
  }
  if (scene === 'marine') {
    return `
      <path d="M0 285 Q180 250 360 285 T760 285 L800 450 L0 450 Z" fill="#0369a1" opacity="0.82" />
      <path d="M110 280 Q150 205 215 245 Q265 185 315 280 Z" fill="#134e3a" />
      <path d="M510 280 Q560 195 620 250 Q670 210 705 280 Z" fill="#0f766e" />
      <path d="M0 330 Q200 305 400 330 T800 330 L800 450 L0 450 Z" fill="#0284c7" opacity="0.65" />
      <circle cx="230" cy="365" r="22" fill="#f59e0b" opacity="0.75" />
      <circle cx="268" cy="378" r="14" fill="#fb7185" opacity="0.8" />
      <path d="M460 266 L520 266 L505 282 L475 282 Z" fill="#fef3c7" />
      <path d="M490 232 L490 266 L516 254 Z" fill="${accent}" />
    `;
  }
  if (scene === 'forest') {
    return `
      <path d="M0 320 Q200 265 420 315 T800 295 L800 450 L0 450 Z" fill="#14532d" opacity="0.85" />
      <circle cx="170" cy="240" r="68" fill="#15803d" opacity="0.88" />
      <circle cx="240" cy="215" r="76" fill="#166534" opacity="0.92" />
      <circle cx="560" cy="225" r="74" fill="#15803d" opacity="0.88" />
      <circle cx="635" cy="245" r="58" fill="#166534" opacity="0.92" />
      <rect x="232" y="275" width="16" height="90" fill="#451a03" />
      <rect x="554" y="280" width="16" height="85" fill="#451a03" />
      <path d="M0 355 Q260 325 460 365 T800 345 L800 450 L0 450 Z" fill="#0d9488" opacity="0.7" />
    `;
  }
  if (scene === 'culture') {
    return `
      <path d="M0 325 Q220 295 440 325 T800 315 L800 450 L0 450 Z" fill="${accent}" opacity="0.32" />
      <path d="M235 230 Q400 135 565 230 L525 258 L275 258 Z" fill="#7c2d12" />
      <rect x="295" y="258" width="210" height="82" rx="6" fill="#9a3412" />
      <rect x="368" y="280" width="64" height="60" rx="4" fill="#fef3c7" opacity="0.9" />
      <path d="M265 230 L225 182 M535 230 L575 182" stroke="#451a03" stroke-width="8" stroke-linecap="round" />
      <circle cx="400" cy="215" r="16" fill="#f59e0b" />
    `;
  }
  // lake
  return `
    <path d="M0 240 L190 175 L340 225 L520 165 L690 218 L800 190 L800 320 L0 320 Z" fill="#134e4a" opacity="0.8" />
    <ellipse cx="400" cy="242" rx="145" ry="26" fill="#14532d" opacity="0.7" />
    <path d="M0 295 Q200 280 400 295 T800 295 L800 450 L0 450 Z" fill="#0f766e" opacity="0.88" />
    <path d="M120 348 Q260 336 400 348 T680 348" stroke="#99f6e4" stroke-width="3" fill="none" opacity="0.65" />
    <path d="M220 382 Q380 370 560 382" stroke="#ccfbf1" stroke-width="2.5" fill="none" opacity="0.55" />
  `;
}

destinations.forEach((dest) => {
  const region = regionMap[dest.regionId] || { accentColor: '#134e3a', name: dest.region };
  const primaryScene = dest.storytelling?.chapters?.[0]?.visualScene || 'heritage';
  const [skyTop, sunCol, deepCol] = scenePalettes[primaryScene] || scenePalettes.heritage;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" role="img" aria-label="${escXml(dest.name)}">
  <defs>
    <linearGradient id="sky-${escXml(dest.id)}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${skyTop}" />
      <stop offset="65%" stop-color="${sunCol}" stop-opacity="0.35" />
      <stop offset="100%" stop-color="${deepCol}" stop-opacity="0.85" />
    </linearGradient>
    <linearGradient id="sun-${escXml(dest.id)}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fde68a" />
      <stop offset="100%" stop-color="${sunCol}" />
    </linearGradient>
  </defs>
  <rect width="800" height="450" fill="url(#sky-${escXml(dest.id)})" />
  <circle cx="620" cy="112" r="52" fill="url(#sun-${escXml(dest.id)})" opacity="0.9" />
  <circle cx="620" cy="112" r="72" fill="#fef3c7" opacity="0.22" />
  ${buildSceneShapes(primaryScene, dest.id, region.accentColor)}
  <rect x="28" y="26" width="160" height="30" rx="15" fill="rgba(19,78,58,0.88)" />
  <text x="108" y="46" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#fef3c7">${escXml(region.name.toUpperCase())}</text>
  <rect x="28" y="388" width="744" height="42" rx="10" fill="rgba(15,23,20,0.72)" />
  <text x="46" y="414" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="700" fill="#ffffff">${escXml(dest.name)}</text>
  <text x="754" y="414" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" fill="#fde68a">${escXml(dest.province)}</text>
</svg>`;

  fs.writeFileSync(path.join(outDir, `${dest.id}.svg`), svg, 'utf8');
});

console.log(`Generated ${destinations.length} SVG artworks. Regions represented: ${new Set(destinations.map((d) => d.regionId)).size}`);
