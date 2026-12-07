import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { Destination, RegionId, RegionInfo } from '../types/models';
import { detectWebGLSupport } from '../utils/webgl';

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
}

const INDONESIA_CENTER = { lat: -2.2, lon: 117.5, distance: 1.95 };

function latLonToVec3(lat: number, lon: number, radius = 1): THREE.Vector3 {
  const phi = ((lon + 180) * Math.PI) / 180;
  const theta = ((90 - lat) * Math.PI) / 180;
  const x = -radius * Math.cos(phi) * Math.sin(theta);
  const y = radius * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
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

  const drawPoly = (coords: [number, number][], fill: string, stroke?: string) => {
    ctx.beginPath();
    coords.forEach(([lat, lon], idx) => {
      const [x, y] = toXY(lat, lon);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  };

  const bgLand = '#234c43';
  drawPoly(
    [
      [35, 65], [55, 70], [68, 100], [65, 140], [50, 142], [35, 128],
      [22, 114], [10, 105], [14, 100], [20, 94], [24, 72],
    ],
    bgLand,
  );
  drawPoly([[12, 99], [7, 100], [1.3, 103.8], [2.5, 104.2], [7, 102], [11, 100.5]], '#285a4e');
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
    '#1f4039',
  );
  drawPoly(
    [[60, -140], [50, -60], [20, -88], [10, -76], [-20, -40], [-52, -68], [-20, -74], [18, -104], [48, -124]],
    '#1f4039',
  );

  // Nusantara
  const idFill = '#3b8c66';
  const idStroke = '#d1fae5';

  drawPoly(
    [
      [5.7, 95.3], [4.2, 98.4], [1.5, 101.8], [-1.0, 104.4], [-5.8, 105.9],
      [-5.4, 104.2], [-2.5, 101.0], [1.5, 97.5], [4.8, 95.2],
    ],
    idFill,
    idStroke,
  );
  drawPoly([[-1.6, 105.4], [-2.9, 106.7], [-2.2, 106.9]], idFill, idStroke);
  drawPoly([[-2.5, 107.5], [-3.2, 108.2], [-2.9, 107.4]], idFill, idStroke);
  drawPoly(
    [
      [-6.0, 105.3], [-6.1, 108.5], [-6.7, 111.5], [-7.7, 114.4],
      [-8.7, 114.2], [-8.0, 110.2], [-7.2, 106.3],
    ],
    idFill,
    idStroke,
  );
  drawPoly(
    [
      [1.8, 109.1], [4.4, 115.2], [4.2, 118.2], [1.2, 118.9], [-1.3, 117.0],
      [-3.9, 116.1], [-3.5, 111.5], [-2.4, 110.0],
    ],
    idFill,
    idStroke,
  );
  drawPoly(
    [
      [1.7, 125.1], [0.5, 121.0], [-1.8, 120.5], [-2.5, 122.0], [-4.8, 122.9],
      [-5.5, 120.3], [-5.6, 119.3], [-3.4, 119.2], [-1.2, 119.3], [1.2, 120.8],
      [1.2, 124.2],
    ],
    idFill,
    idStroke,
  );
  drawPoly([[-8.1, 114.4], [-8.8, 115.6], [-8.4, 115.7]], idFill, idStroke);
  drawPoly([[-8.3, 116.0], [-8.9, 116.6], [-8.6, 115.9]], idFill, idStroke);
  drawPoly([[-8.2, 117.0], [-8.9, 119.0], [-8.5, 119.1]], idFill, idStroke);
  drawPoly([[-8.3, 119.8], [-8.8, 122.9], [-8.4, 123.0]], idFill, idStroke);
  drawPoly([[-9.5, 119.1], [-10.2, 120.7], [-9.9, 119.2]], idFill, idStroke);
  drawPoly([[-9.2, 123.5], [-10.4, 124.6], [-8.8, 126.9], [-8.4, 124.8]], idFill, idStroke);
  drawPoly([[1.8, 127.6], [0.8, 128.7], [-0.4, 128.1], [0.6, 127.4]], idFill, idStroke);
  drawPoly([[-2.9, 128.1], [-3.7, 130.7], [-3.2, 130.9], [-2.8, 129.0]], idFill, idStroke);
  drawPoly([[-3.2, 126.1], [-3.8, 127.1], [-3.6, 126.0]], idFill, idStroke);
  drawPoly(
    [
      [-0.5, 130.4], [-1.5, 134.2], [-2.6, 140.9], [-8.9, 141.0],
      [-8.3, 137.8], [-5.2, 136.5], [-3.8, 133.2], [-2.2, 132.1], [-1.1, 131.1],
    ],
    idFill,
    idStroke,
  );
  drawPoly([[-2.6, 140.9], [-6.2, 147.0], [-9.8, 148.5], [-8.9, 141.0]], '#275c4c');
}

function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#072a36');
    grad.addColorStop(0.5, '#0b4456');
    grad.addColorStop(1, '#072a36');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.08)';
    ctx.lineWidth = 1;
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
  return texture;
}

// Collision resolver for 30 direct destination labels on globe (PRD v2.0 Section 8.5)
function resolveLabelPositions(
  rawPoints: { dest: Destination; mx: number; my: number }[],
  width: number,
  height: number,
  camDistance: number,
): ProjectedLabelItem[] {
  const fontSizePx = camDistance < 1.65 ? 11 : camDistance < 2.2 ? 10 : 9;
  const placedBoxes: { x1: number; y1: number; x2: number; y2: number }[] = [];
  const candidatesOffsets: [number, number][] = [
    [0, -22],
    [0, 22],
    [48, -16],
    [-48, -16],
    [52, 18],
    [-52, 18],
    [0, -40],
    [0, 40],
    [72, -32],
    [-72, -32],
    [72, 32],
    [-72, 32],
    [0, -58],
    [0, 58],
  ];

  const sorted = [...rawPoints].sort((a, b) => a.my - b.my || a.mx - b.mx);
  const results: ProjectedLabelItem[] = [];

  sorted.forEach(({ dest, mx, my }, idx) => {
    const labelLen = Math.min(18, dest.name.length);
    const pillW = labelLen * (fontSizePx * 0.56) + 14;
    const pillH = fontSizePx + 8;

    let chosenX = mx;
    let chosenY = my + (idx % 2 === 0 ? -22 : 22);

    for (const [dx, dy] of candidatesOffsets) {
      const cx = Math.max(pillW / 2 + 8, Math.min(width - pillW / 2 - 8, mx + dx));
      const cy = Math.max(46, Math.min(height - 20, my + dy));
      const box = {
        x1: cx - pillW / 2 - 2,
        y1: cy - pillH / 2 - 2,
        x2: cx + pillW / 2 + 2,
        y2: cy + pillH / 2 + 2,
      };
      const overlaps = placedBoxes.some(
        (b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2),
      );
      if (!overlaps) {
        chosenX = cx;
        chosenY = cy;
        placedBoxes.push(box);
        break;
      }
    }

    if (placedBoxes.length <= results.length) {
      const fallbackY = Math.max(46, Math.min(height - 20, chosenY));
      placedBoxes.push({
        x1: chosenX - pillW / 2,
        y1: fallbackY - pillH / 2,
        x2: chosenX + pillW / 2,
        y2: fallbackY + pillH / 2,
      });
      chosenY = fallbackY;
    }

    results.push({
      dest,
      mx,
      my,
      lx: chosenX,
      ly: chosenY,
      fontSizePx,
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
  const containerRef = useRef<HTMLDivElement>(null);
  const targetViewRef = useRef({ ...INDONESIA_CENTER });
  const currentViewRef = useRef({ ...INDONESIA_CENTER });
  const draggingRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  const [labels, setLabels] = useState<ProjectedLabelItem[]>([]);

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
        distance: 1.56,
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
    const height = container.clientHeight || 390;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);

    const ambient = new THREE.AmbientLight(0xdff5f0, 1.35);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
    keyLight.position.set(4, 3, 4);
    scene.add(keyLight);

    const earthGeo = new THREE.SphereGeometry(1, 64, 48);
    const earthTex = createEarthTexture();
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.72,
      metalness: 0.08,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earthMesh);

    const atmoGeo = new THREE.SphereGeometry(1.035, 48, 36);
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

    const updateProjections = () => {
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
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
        if (dot > 0.15 && projected.z < 1) {
          raw.push({
            dest,
            mx: (projected.x * 0.5 + 0.5) * w,
            my: (-projected.y * 0.5 + 0.5) * h,
          });
        }
      });

      setLabels(resolveLabelPositions(raw, w, h, currentViewRef.current.distance));
    };

    const tick = () => {
      const lerpSpeed = reducedMotion ? 1 : 0.12;
      const cur = currentViewRef.current;
      const tgt = targetViewRef.current;

      cur.lat += (tgt.lat - cur.lat) * lerpSpeed;
      cur.lon += (tgt.lon - cur.lon) * lerpSpeed;
      cur.distance += (tgt.distance - cur.distance) * lerpSpeed;

      const camVec = latLonToVec3(cur.lat, cur.lon, cur.distance);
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
      const h = container.clientHeight || 390;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    window.addEventListener('resize', handleResize);
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => handleResize())
        : null;
    ro?.observe(container);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      ro?.disconnect();
      earthGeo.dispose();
      earthMat.dispose();
      earthTex.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      renderer.dispose();
    };
  }, [destinations, selectedRegionId, reducedMotion, onWebGLUnavailable]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    draggingRef.current = { active: true, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.x;
    const dy = e.clientY - draggingRef.current.y;
    draggingRef.current.x = e.clientX;
    draggingRef.current.y = e.clientY;

    const factor = targetViewRef.current.distance * 0.14;
    targetViewRef.current.lon -= dx * factor;
    targetViewRef.current.lat = Math.max(
      -55,
      Math.min(55, targetViewRef.current.lat + dy * factor),
    );
  };

  const handlePointerUp = () => {
    draggingRef.current.active = false;
  };

  const adjustZoom = (delta: number) => {
    targetViewRef.current.distance = Math.max(
      1.35,
      Math.min(3.3, targetViewRef.current.distance + delta),
    );
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    adjustZoom(e.deltaY > 0 ? 0.16 : -0.16);
  };

  const handleReset = () => {
    targetViewRef.current = { ...INDONESIA_CENTER };
    onResetGlobe();
  };

  return (
    <div className="globe-shell" role="region" aria-label="Globe 3D Interaktif Indonesia">
      <div style={{ position: 'relative' }}>
        <div
          ref={containerRef}
          className="globe-canvas-wrap"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          aria-label="Kanvas Globe 3D Indonesia — seret untuk memutar, gulir untuk zoom"
        />

        {/* Leader lines connecting offset labels to markers */}
        <svg className="globe-leader-svg" aria-hidden="true">
          {labels.map((item) => (
            <line
              key={`line-${item.dest.slug}`}
              x1={item.mx}
              y1={item.my}
              x2={item.lx}
              y2={item.ly}
              stroke="rgba(247, 243, 233, 0.72)"
              strokeWidth="1.2"
            />
          ))}
        </svg>

        {/* Direct 30 destination markers and clickable name labels (PRD v2.0 8.1 & 8.4) */}
        <div className="globe-pin-layer">
          {labels.map((item) => (
            <React.Fragment key={item.dest.slug}>
              <button
                type="button"
                className="globe-marker-dot"
                style={{ left: `${item.mx}px`, top: `${item.my}px` }}
                aria-label={`Marker ${item.dest.name}`}
                title={`${item.dest.name} — ${item.dest.province}`}
                onClick={() => onSelectDestination(item.dest)}
              />
              <Link
                to={`/destinasi/${item.dest.slug}?source=map`}
                className="globe-label-link"
                style={{
                  left: `${item.lx}px`,
                  top: `${item.ly}px`,
                  fontSize: `${item.fontSizePx}px`,
                }}
              >
                {item.dest.name}
              </Link>
            </React.Fragment>
          ))}
        </div>

        <div className="globe-hud-top">
          <span
            className="badge"
            style={{
              background: 'rgba(15, 23, 20, 0.84)',
              color: '#f7f3e9',
              borderColor: 'rgba(199, 164, 91, 0.45)',
            }}
          >
            Seret untuk memutar • Klik marker atau nama destinasi
          </span>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleReset}
          >
            <RotateCcw size={15} aria-hidden="true" />
            Kembali ke Globe
          </button>
        </div>

        <div className="globe-zoom-stack">
          <button
            type="button"
            className="icon-btn"
            aria-label="Zoom In Globe"
            onClick={() => adjustZoom(-0.24)}
          >
            <ZoomIn size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Zoom Out Globe"
            onClick={() => adjustZoom(0.24)}
          >
            <ZoomOut size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
