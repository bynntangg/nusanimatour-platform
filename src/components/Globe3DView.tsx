import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { Destination, RegionId, RegionInfo } from '../types/models';
import { detectWebGLSupport } from '../utils/webgl';
import { REGION_COASTS, REGION_FILL_COLORS } from '../utils/indonesiaGeo';
import { useApp } from '../context/AppContext';
import { t } from '../services/i18n';

interface Globe3DViewProps {
  regions: RegionInfo[];
  destinations: Destination[];
  selectedRegionId: RegionId | 'all';
  reducedMotion: boolean;
  onSelectDestination: (dest: Destination) => void;
  onResetGlobe: () => void;
  onWebGLUnavailable: () => void;
}

interface ProjectedLabelItem {
  dest: Destination;
  mx: number;
  my: number;
  lx: number;
  ly: number;
  fontSizePx: number;
  compact: boolean;
  showLabel: boolean;
}

const INDONESIA_CENTER = { lat: -2.0, lon: 118.0, distance: 1.84 };
const MIN_ZOOM_DIST = 1.11;
const MAX_ZOOM_DIST = 4.2;

function latLonToVec3(lat: number, lon: number, radius = 1): THREE.Vector3 {
  const phi = ((lon + 180) * Math.PI) / 180;
  const theta = ((90 - lat) * Math.PI) / 180;
  const x = -radius * Math.cos(phi) * Math.sin(theta);
  const y = radius * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

/**
 * Recursively subdivides a (lon, lat) triangle so every edge stays short enough
 * to conform smoothly to the spherical globe without chord slicing.
 */
function appendSphericalTriangle(
  positions: number[],
  normals: number[],
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  radius: number,
  depth = 0,
) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  const d20 = Math.hypot(p0[0] - p2[0], p0[1] - p2[1]);
  const maxSpan = Math.max(d01, d12, d20);

  if (maxSpan > 1.15 && depth < 3) {
    const m01: [number, number] = [(p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5];
    const m12: [number, number] = [(p1[0] + p2[0]) * 0.5, (p1[1] + p2[1]) * 0.5];
    const m20: [number, number] = [(p2[0] + p0[0]) * 0.5, (p2[1] + p0[1]) * 0.5];
    appendSphericalTriangle(positions, normals, p0, m01, m20, radius, depth + 1);
    appendSphericalTriangle(positions, normals, m01, p1, m12, radius, depth + 1);
    appendSphericalTriangle(positions, normals, m20, m12, p2, radius, depth + 1);
    appendSphericalTriangle(positions, normals, m01, m12, m20, radius, depth + 1);
    return;
  }

  [p0, p1, p2].forEach(([lon, lat]) => {
    const v = latLonToVec3(lat, lon, radius);
    positions.push(v.x, v.y, v.z);
    const n = v.clone().normalize();
    normals.push(n.x, n.y, n.z);
  });
}

/**
 * Builds crisp 3D vector island fills + coastline curves on the globe sphere so zooming in
 * to any island stays razor-sharp without raster texture pixelation or blur.
 */
function buildVectorArchipelago(): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const coastMat = new THREE.LineBasicMaterial({
    color: 0xd1fae5,
    transparent: true,
    opacity: 0.92,
  });
  materials.push(coastMat);

  (Object.keys(REGION_COASTS) as RegionId[]).forEach((regionId) => {
    const cfg = REGION_COASTS[regionId];
    const fill = REGION_FILL_COLORS[regionId] ?? '#3b8c66';
    const positions: number[] = [];
    const normals: number[] = [];

    cfg.polys.forEach((poly) => {
      if (poly.length < 3) return;
      const contour = poly.map(([lat, lon]) => new THREE.Vector2(lon, lat));
      const faces = THREE.ShapeUtils.triangulateShape(contour, []);
      faces.forEach(([i0, i1, i2]) => {
        const a = contour[i0];
        const b = contour[i1];
        const c = contour[i2];
        if (!a || !b || !c) return;
        appendSphericalTriangle(
          positions,
          normals,
          [a.x, a.y],
          [b.x, b.y],
          [c.x, c.y],
          1.0018,
        );
      });

      // Subdivided coastline polyline loop hugging sphere curvature
      const coastPts: THREE.Vector3[] = [];
      for (let i = 0; i < poly.length; i++) {
        const [latA, lonA] = poly[i];
        const [latB, lonB] = poly[(i + 1) % poly.length];
        const segSteps = Math.max(
          1,
          Math.ceil(Math.hypot(latB - latA, lonB - lonA) / 0.45),
        );
        for (let s = 0; s < segSteps; s++) {
          const t = s / segSteps;
          coastPts.push(
            latLonToVec3(latA + (latB - latA) * t, lonA + (lonB - lonA) * t, 1.003),
          );
        }
      }
      if (coastPts.length >= 3) {
        const lineGeo = new THREE.BufferGeometry().setFromPoints(coastPts);
        geometries.push(lineGeo);
        group.add(new THREE.LineLoop(lineGeo, coastMat));
      }
    });

    if (positions.length > 0) {
      const meshGeo = new THREE.BufferGeometry();
      meshGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      meshGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      const meshMat = new THREE.MeshStandardMaterial({
        color: fill,
        roughness: 0.68,
        metalness: 0.06,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      geometries.push(meshGeo);
      materials.push(meshMat);
      group.add(new THREE.Mesh(meshGeo, meshMat));
    }
  });

  return {
    group,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

function drawLandPolygons(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  const toXY = (lat: number, lon: number): [number, number] => [
    ((lon + 180) / 360) * w,
    ((90 - lat) / 180) * h,
  ];

  const drawPoly = (
    coords: [number, number][],
    fill: string,
    stroke?: string,
    strokeW = 1.6,
    halo?: string,
  ) => {
    ctx.beginPath();
    coords.forEach(([lat, lon], idx) => {
      const [x, y] = toXY(lat, lon);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();

    if (halo) {
      ctx.strokeStyle = halo;
      ctx.lineWidth = 10;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = strokeW;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  };

  const bgLand = '#1f493f';
  drawPoly(
    [
      [35, 65], [55, 70], [68, 100], [65, 140], [50, 142], [35, 128],
      [22, 114], [10, 105], [14, 100], [20, 94], [24, 72],
    ],
    bgLand,
  );
  drawPoly([[12, 99], [7, 100], [1.3, 103.8], [2.5, 104.2], [7, 102], [11, 100.5]], '#245246');
  drawPoly(
    [
      [-12, 130], [-11, 142], [-20, 149], [-34, 151], [-38, 144],
      [-35, 135], [-34, 115], [-22, 114], [-15, 124],
    ],
    bgLand,
  );
  drawPoly([[18, 120], [14, 122], [7, 126], [6, 122], [12, 121], [16, 119.5]], bgLand);
  drawPoly(
    [[36, -6], [36, 32], [12, 49], [-28, 32], [-34, 18], [5, 8], [15, -17]],
    '#1a3a33',
  );
  drawPoly(
    [[60, -140], [50, -60], [20, -88], [10, -76], [-20, -40], [-52, -68], [-20, -74], [18, -104], [48, -124]],
    '#1a3a33',
  );

  // Neighboring Papua New Guinea context (east of 141E); Nusantara itself is rendered as pure 3D vector geometry above
  drawPoly([[-2.55, 141.0], [-6.2, 147.0], [-9.8, 148.5], [-9.1, 141.0]], '#235547');
}

function createEarthTexture(maxTexSize: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  const texW = maxTexSize >= 4096 ? 4096 : 2048;
  canvas.width = texW;
  canvas.height = texW / 2;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#072a36');
    grad.addColorStop(0.5, '#0b4456');
    grad.addColorStop(1, '#072a36');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.08)';
    ctx.lineWidth = texW >= 4096 ? 1.4 : 1.0;
    for (let lon = -180; lon <= 180; lon += 15) {
      const x = ((lon + 180) / 360) * canvas.width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let lat = -75; lat <= 75; lat += 15) {
      const y = ((90 - lat) / 180) * canvas.height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    drawLandPolygons(ctx, canvas.width, canvas.height);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

interface RectBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function boxesOverlap(a: RectBox, b: RectBox): boolean {
  return !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);
}

/**
 * Tight local collision resolver: keeps labels close to their pins without long
 * crisscrossing lines, and cleanly defers overcrowded overview pills to marker hover/zoom.
 */
function resolveLabelPositions(
  rawPoints: { dest: Destination; mx: number; my: number }[],
  width: number,
  height: number,
  camDistance: number,
  selectedRegionId: RegionId | 'all',
): ProjectedLabelItem[] {
  if (rawPoints.length === 0) return [];

  const isNarrow = width < 540;
  const isOverview = selectedRegionId === 'all' && camDistance > 1.66;
  const compact = isNarrow && rawPoints.length > 8;
  const fontSizePx = compact ? 8 : isOverview ? 9 : 10;

  const avgY = rawPoints.reduce((acc, p) => acc + p.my, 0) / rawPoints.length;

  // Reserve a small zone around each pin dot so labels never cover a pin
  const placedBoxes: RectBox[] = rawPoints.map(({ mx, my }) => ({
    x1: mx - 8,
    y1: my - 8,
    x2: mx + 8,
    y2: my + 8,
  }));

  const topSafeY = isNarrow ? 54 : 50;
  const bottomSafeY = height - 18;

  const sorted = [...rawPoints].sort((a, b) => a.my - b.my || a.mx - b.mx);
  const results: ProjectedLabelItem[] = [];

  sorted.forEach(({ dest, mx, my }) => {
    const rawW = dest.name.length * (fontSizePx * 0.54) + 12;
    const pillW = compact ? Math.min(96, rawW) : rawW;
    const lines = compact && rawW > 96 ? 2 : 1;
    const pillH = lines === 2 ? 22 : fontSizePx + 8;

    const isNorth = my <= avgY;
    const localOffsets: [number, number][] = isNorth
      ? [
          [0, -19],
          [20, -15],
          [-20, -15],
          [0, 19],
          [28, 0],
          [-28, 0],
          [0, -31],
          [32, -22],
          [-32, -22],
          ...(isOverview ? [] : ([[0, -44], [44, -18], [-44, -18]] as [number, number][])),
        ]
      : [
          [0, 19],
          [20, 15],
          [-20, 15],
          [0, -19],
          [28, 0],
          [-28, 0],
          [0, 31],
          [32, 22],
          [-32, 22],
          ...(isOverview ? [] : ([[0, 44], [44, 18], [-44, 18]] as [number, number][])),
        ];

    let chosenBox: RectBox | null = null;
    let chosenX = mx;
    let chosenY = my + (isNorth ? -19 : 19);

    for (const [dx, dy] of localOffsets) {
      const cx = Math.max(pillW / 2 + 6, Math.min(width - pillW / 2 - 6, mx + dx));
      const cy = Math.max(topSafeY, Math.min(bottomSafeY, my + dy));
      const box: RectBox = {
        x1: cx - pillW / 2 - 2,
        y1: cy - pillH / 2 - 2,
        x2: cx + pillW / 2 + 2,
        y2: cy + pillH / 2 + 2,
      };
      if (!placedBoxes.some((b) => boxesOverlap(box, b))) {
        chosenBox = box;
        chosenX = cx;
        chosenY = cy;
        break;
      }
    }

    if (chosenBox) {
      placedBoxes.push(chosenBox);
    }

    results.push({
      dest,
      mx,
      my,
      lx: chosenX,
      ly: chosenY,
      fontSizePx,
      compact,
      showLabel: Boolean(chosenBox) || !isOverview,
    });
  });

  return results;
}

export const Globe3DView: React.FC<Globe3DViewProps> = ({
  regions,
  destinations,
  selectedRegionId,
  reducedMotion,
  onSelectDestination,
  onResetGlobe,
  onWebGLUnavailable,
}) => {
  const { state } = useApp();
  const lang = state.user.preferences.language;
  const containerRef = useRef<HTMLDivElement>(null);
  const targetViewRef = useRef({ ...INDONESIA_CENTER });
  const currentViewRef = useRef({ ...INDONESIA_CENTER });
  const draggingRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchDistanceRef = useRef<number | null>(null);

  const [labels, setLabels] = useState<ProjectedLabelItem[]>([]);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [zoomedFar, setZoomedFar] = useState(false);
  const zoomedFarRef = useRef(false);

  useEffect(() => {
    if (selectedRegionId === 'all') {
      targetViewRef.current = { ...INDONESIA_CENTER };
      return;
    }
    const region = regions.find((r) => r.id === selectedRegionId);
    if (region) {
      targetViewRef.current = {
        lat: region.centerLat,
        lon: region.centerLon,
        distance: 1.46,
      };
    }
  }, [selectedRegionId, regions]);

  useEffect(() => {
    if (!detectWebGLSupport()) {
      onWebGLUnavailable();
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      onWebGLUnavailable();
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 420;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.03, 30);

    const ambient = new THREE.AmbientLight(0xdff5f0, 1.38);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.38);
    keyLight.position.set(4, 3, 4);
    scene.add(keyLight);

    const earthGeo = new THREE.SphereGeometry(1, 96, 64);
    const earthTex = createEarthTexture(renderer.capabilities.maxTextureSize || 2048);
    earthTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() ?? 1);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.72,
      metalness: 0.08,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earthMesh);

    const vectorArchipelago = buildVectorArchipelago();
    scene.add(vectorArchipelago.group);

    const atmoGeo = new THREE.SphereGeometry(1.032, 96, 64);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    scene.add(atmoMesh);

    let animId = 0;
    const camDir = new THREE.Vector3();

    const getEffectiveDistance = (baseDist: number, w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      if (aspect >= 1.18) return baseDist;
      const aspectBoost = Math.min(1.42, 1.18 / Math.max(0.72, aspect));
      // Blend framing boost back to 1.0 when zoomed in so mobile can inspect islands up close
      const zoomBlend = Math.max(0, Math.min(1, (baseDist - 1.32) / 0.55));
      const effectiveBoost = 1 + (aspectBoost - 1) * zoomBlend;
      return Math.max(MIN_ZOOM_DIST, baseDist * effectiveBoost);
    };

    const updateProjections = () => {
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      const effDist = getEffectiveDistance(currentViewRef.current.distance, w, h);
      const minDot = Math.max(0.14, Math.min(0.86, 0.95 / Math.max(1.08, effDist)));
      camera.getWorldPosition(camDir).normalize();

      const visibleDests =
        selectedRegionId === 'all'
          ? destinations
          : destinations.filter((d) => d.regionId === selectedRegionId);

      const raw: { dest: Destination; mx: number; my: number }[] = [];
      visibleDests.forEach((dest) => {
        const worldPos = latLonToVec3(dest.latitude, dest.longitude, 1.012);
        const dot = worldPos.clone().normalize().dot(camDir);
        const projected = worldPos.clone().project(camera);
        if (dot > minDot && projected.z < 1) {
          raw.push({
            dest,
            mx: (projected.x * 0.5 + 0.5) * w,
            my: (-projected.y * 0.5 + 0.5) * h,
          });
        }
      });

      setLabels(
        resolveLabelPositions(
          raw,
          w,
          h,
          currentViewRef.current.distance,
          selectedRegionId,
        ),
      );
      const nextFar = currentViewRef.current.distance > 2.35;
      if (nextFar !== zoomedFarRef.current) {
        zoomedFarRef.current = nextFar;
        setZoomedFar(nextFar);
      }
    };

    const tick = () => {
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      const lerpSpeed = reducedMotion ? 1 : 0.12;
      const cur = currentViewRef.current;
      const tgt = targetViewRef.current;

      cur.lat += (tgt.lat - cur.lat) * lerpSpeed;
      cur.lon += (tgt.lon - cur.lon) * lerpSpeed;
      cur.distance += (tgt.distance - cur.distance) * lerpSpeed;

      const effectiveDist = getEffectiveDistance(cur.distance, w, h);
      const camVec = latLonToVec3(cur.lat, cur.lon, effectiveDist);
      camera.position.copy(camVec);
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      updateProjections();
      animId = window.requestAnimationFrame(tick);
    };

    tick();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 420;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    window.addEventListener('resize', handleResize);
    const preventNativePinch = (ev: TouchEvent) => {
      if (ev.touches.length >= 2) {
        ev.preventDefault();
      }
    };
    container.addEventListener('touchmove', preventNativePinch, { passive: false });
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => handleResize())
        : null;
    ro?.observe(container);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('touchmove', preventNativePinch);
      ro?.disconnect();
      vectorArchipelago.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      earthTex.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      renderer.dispose();
    };
  }, [destinations, selectedRegionId, reducedMotion, onWebGLUnavailable]);

  const getPinchDistance = (pointers: Map<number, { x: number; y: number }>) => {
    const pts = Array.from(pointers.values());
    if (pts.length < 2) return null;
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore environments where pointer capture is unavailable
    }

    if (activePointersRef.current.size >= 2) {
      pinchDistanceRef.current = getPinchDistance(activePointersRef.current);
      draggingRef.current.active = false;
    } else {
      pinchDistanceRef.current = null;
      draggingRef.current = { active: true, x: e.clientX, y: e.clientY };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size >= 2) {
      const nextDist = getPinchDistance(activePointersRef.current);
      if (nextDist !== null && pinchDistanceRef.current !== null && pinchDistanceRef.current > 0) {
        const ratio = pinchDistanceRef.current / Math.max(1, nextDist);
        zoomByScale(Math.pow(ratio, 1.35));
      }
      pinchDistanceRef.current = nextDist;
      return;
    }

    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.x;
    const dy = e.clientY - draggingRef.current.y;
    draggingRef.current.x = e.clientX;
    draggingRef.current.y = e.clientY;

    const factor = Math.max(0.018, (targetViewRef.current.distance - 0.98) * 0.14);
    targetViewRef.current.lon -= dx * factor;
    targetViewRef.current.lat = Math.max(
      -65,
      Math.min(65, targetViewRef.current.lat + dy * factor),
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore capture release error
      }
    }

    if (activePointersRef.current.size < 2) {
      pinchDistanceRef.current = null;
    }

    if (activePointersRef.current.size === 1) {
      const [remaining] = Array.from(activePointersRef.current.values());
      draggingRef.current = { active: true, x: remaining.x, y: remaining.y };
    } else if (activePointersRef.current.size === 0) {
      draggingRef.current.active = false;
    }
  };

  const zoomByScale = (scaleFactor: number) => {
    const clearance = Math.max(0.02, targetViewRef.current.distance - 1.0);
    const nextDist = 1.0 + clearance * scaleFactor;
    targetViewRef.current.distance = Math.max(
      MIN_ZOOM_DIST,
      Math.min(MAX_ZOOM_DIST, nextDist),
    );
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    zoomByScale(e.deltaY > 0 ? 1.2 : 0.82);
  };

  const handleReset = () => {
    targetViewRef.current = { ...INDONESIA_CENTER };
    onResetGlobe();
  };

  return (
    <div
      className={`globe-shell ${zoomedFar ? 'zoomed-far' : ''}`}
      role="region"
      aria-label="Globe 3D Interaktif Indonesia"
    >
      <div
        style={{ position: 'relative', touchAction: 'none' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        <div
          ref={containerRef}
          className="globe-canvas-wrap"
          aria-label="Kanvas Globe 3D Indonesia — seret 1 jari untuk memutar, cubit 2 jari atau gulir untuk zoom"
        />

        {/* Short subtle solid stems only when a label is offset from its pin */}
        <svg className="globe-leader-svg" aria-hidden="true">
          {labels.map((item) => {
            if (!item.showLabel) return null;
            const dist = Math.hypot(item.lx - item.mx, item.ly - item.my);
            if (dist < 15) return null;
            return (
              <line
                key={`line-${item.dest.slug}`}
                x1={item.mx}
                y1={item.my}
                x2={item.lx}
                y2={item.ly}
                stroke="rgba(254, 243, 199, 0.48)"
                strokeWidth="1"
              />
            );
          })}
        </svg>

        {/* Direct 30 destination markers and focused name labels */}
        <div className="globe-pin-layer">
          {labels.map((item) => {
            const isHovered = hoveredSlug === item.dest.slug;
            const visible = item.showLabel || isHovered;
            const lx = item.showLabel ? item.lx : item.mx;
            const ly = item.showLabel ? item.ly : Math.max(46, item.my - 20);
            return (
              <React.Fragment key={item.dest.slug}>
                <button
                  type="button"
                  className="globe-marker-dot"
                  style={{ left: `${item.mx}px`, top: `${item.my}px` }}
                  aria-label={`Marker ${item.dest.name}`}
                  title={`${item.dest.name} — ${item.dest.province}`}
                  onMouseEnter={() => setHoveredSlug(item.dest.slug)}
                  onMouseLeave={() => setHoveredSlug((s) => (s === item.dest.slug ? null : s))}
                  onFocus={() => setHoveredSlug(item.dest.slug)}
                  onBlur={() => setHoveredSlug((s) => (s === item.dest.slug ? null : s))}
                  onClick={() => onSelectDestination(item.dest)}
                />
                {visible && (
                  <Link
                    to={`/destinasi/${item.dest.slug}?source=map`}
                    className={`globe-label-link ${item.compact ? 'compact' : ''} ${isHovered ? 'hovered' : ''}`}
                    style={{
                      left: `${lx}px`,
                      top: `${ly}px`,
                      fontSize: `${isHovered ? 10.5 : item.fontSizePx}px`,
                    }}
                    onMouseEnter={() => setHoveredSlug(item.dest.slug)}
                    onMouseLeave={() => setHoveredSlug((s) => (s === item.dest.slug ? null : s))}
                  >
                    {item.dest.name}
                  </Link>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="globe-hud-top">
          <span
            className="badge globe-hud-hint"
            style={{
              background: 'rgba(15, 23, 20, 0.86)',
              color: '#f7f3e9',
              borderColor: 'rgba(199, 164, 91, 0.45)',
            }}
          >
            {t(lang, 'globeHudHint')}
          </span>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleReset}
          >
            <RotateCcw size={15} aria-hidden="true" />
            {t(lang, 'globeResetView')}
          </button>
        </div>

        <div className="globe-zoom-stack">
          <button
            type="button"
            className="icon-btn"
            aria-label={t(lang, 'globeZoomIn')}
            onClick={() => zoomByScale(0.66)}
          >
            <ZoomIn size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label={t(lang, 'globeZoomOut')}
            onClick={() => zoomByScale(1.48)}
          >
            <ZoomOut size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
