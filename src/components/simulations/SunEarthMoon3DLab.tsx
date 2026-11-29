import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Play,
  Pause,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Sun,
  Globe2,
  Moon,
} from 'lucide-react';

type CelestialKey = 'sun' | 'earth' | 'moon';

interface CelestialInfo {
  title: string;
  subtitle: string;
  facts: string[];
  accent: string;
}

const CELESTIAL_FACTS: Record<CelestialKey, CelestialInfo> = {
  sun: {
    title: 'Güneş',
    subtitle: 'Orta Büyüklükte Yıldız • Isı ve Işık Kaynağımız',
    facts: [
      'Küre şeklindedir ve katmanlı yapıya sahiptir (çekirdek, ışık küre, renk küre, taç küre).',
      'Kendi ekseni etrafında saat yönünün tersine (batıdan doğuya) yaklaşık 25 günde döner.',
      'Dünya’dan yaklaşık 150 milyon km uzaklıkta olduğu için gökyüzünde Ay ile benzer büyüklükte görünür.',
    ],
    accent: 'text-amber-400',
  },
  earth: {
    title: 'Dünya',
    subtitle: 'Yaşam Barındıran Gezegen • 23,5° Eksen Eğikliği',
    facts: [
      'Kendi ekseni etrafında 24 saatte döner (gece ve gündüz oluşur).',
      'Güneş etrafında eliptik yörüngede 365 gün 6 saatte dolanır (mevsimler oluşur).',
      'Yüzeyinin yaklaşık %71’i sularla, %29’u karalarla kaplıdır ve koruyucu atmosferi vardır.',
    ],
    accent: 'text-sky-400',
  },
  moon: {
    title: 'Ay',
    subtitle: 'Dünya’nın Tek Doğal Uydusu • Kraterli Yüzey',
    facts: [
      'Işık kaynağı değildir; Güneş’ten aldığı ışığı Dünya’ya yansıtır.',
      'Kendi ekseni ve Dünya etrafındaki dönüş süresi eşit (~27,3 gün) olduğu için hep aynı yüzünü görürüz.',
      'Evrelerini (Yeni Ay, İlk Dördün, Dolunay, Son Dördün) yaklaşık 29,5 günde tamamlar.',
    ],
    accent: 'text-slate-200',
  },
};

function getLunarPhaseInfo(lunarDay: number): { name: string; illuminationPct: number; eclipseNote: string | null } {
  const normalized = ((lunarDay % 29.5) + 29.5) % 29.5;
  const angle = (normalized / 29.5) * Math.PI * 2;
  const illuminationPct = Math.round(((1 - Math.cos(angle)) / 2) * 100);

  let name = 'Yeni Ay';
  if (normalized < 1.8 || normalized >= 27.7) name = 'Yeni Ay';
  else if (normalized < 6.0) name = 'Hilal (Büyüyen)';
  else if (normalized < 9.0) name = 'İlk Dördün';
  else if (normalized < 13.5) name = 'Şişkin Ay (Büyüyen)';
  else if (normalized < 16.0) name = 'Dolunay';
  else if (normalized < 20.5) name = 'Şişkin Ay (Küçülen)';
  else if (normalized < 23.8) name = 'Son Dördün';
  else name = 'Hilal (Küçülen)';

  let eclipseNote: string | null = null;
  if (normalized < 0.7 || normalized > 28.8) {
    eclipseNote = 'Güneş – Ay – Dünya aynı hizada: Güneş Tutulması konumu!';
  } else if (Math.abs(normalized - 14.75) < 0.7) {
    eclipseNote = 'Güneş – Dünya – Ay aynı hizada: Ay Tutulması konumu!';
  }

  return { name, illuminationPct, eclipseNote };
}

function detectSoftwareWebGL(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|softpipe/i.test(renderer);
  } catch {
    return false;
  }
}

function createSunTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#f59e0b');
  grad.addColorStop(0.5, '#f97316');
  grad.addColorStop(1, '#ea580c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Convective plasma cells & darker sunspots
  for (let i = 0; i < 180; i++) {
    const x = (i * 73) % 512;
    const y = ((i * 137) % 220) + 18;
    const r = 4 + (i % 12);
    ctx.fillStyle = i % 11 === 0 ? 'rgba(154, 52, 18, 0.55)' : 'rgba(254, 240, 138, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function createEarthTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = 512;
  rCanvas.height = 256;
  const rCtx = rCanvas.getContext('2d')!;

  // Oceans
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 512, 256);
  rCtx.fillStyle = '#404040'; // oceans smoother
  rCtx.fillRect(0, 0, 512, 256);

  // Polar ice caps
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 22);
  ctx.fillRect(0, 234, 512, 22);
  rCtx.fillStyle = '#d4d4d4';
  rCtx.fillRect(0, 0, 512, 22);
  rCtx.fillRect(0, 234, 512, 22);

  // Stylized continents (Americas, Eurasia/Africa, Australia)
  const continents = [
    { x: 115, y: 85, rx: 38, ry: 45, rot: -0.25, color: '#22c55e' },
    { x: 145, y: 165, rx: 24, ry: 42, rot: 0.15, color: '#16a34a' },
    { x: 270, y: 78, rx: 52, ry: 36, rot: 0.1, color: '#15803d' },
    { x: 280, y: 142, rx: 30, ry: 42, rot: 0.05, color: '#84cc16' },
    { x: 375, y: 88, rx: 58, ry: 34, rot: -0.1, color: '#16a34a' },
    { x: 405, y: 175, rx: 26, ry: 20, rot: 0.2, color: '#ca8a04' },
  ];

  continents.forEach((c) => {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, c.rx, c.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    rCtx.save();
    rCtx.translate(c.x, c.y);
    rCtx.rotate(c.rot);
    rCtx.fillStyle = '#e5e5e5'; // land matte
    rCtx.beginPath();
    rCtx.ellipse(0, 0, c.rx, c.ry, 0, 0, Math.PI * 2);
    rCtx.fill();
    rCtx.restore();
  });

  // Cloud layer
  const cCanvas = document.createElement('canvas');
  cCanvas.width = 512;
  cCanvas.height = 256;
  const cCtx = cCanvas.getContext('2d')!;
  cCtx.clearRect(0, 0, 512, 256);
  for (let i = 0; i < 95; i++) {
    const x = (i * 89) % 512;
    const y = ((i * 53) % 210) + 22;
    const w = 22 + (i % 34);
    const h = 7 + (i % 10);
    cCtx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    cCtx.beginPath();
    cCtx.ellipse(x, y, w, h, 0.1, 0, Math.PI * 2);
    cCtx.fill();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.anisotropy = anisotropy;

  const cloudMap = new THREE.CanvasTexture(cCanvas);
  cloudMap.colorSpace = THREE.SRGBColorSpace;
  cloudMap.anisotropy = anisotropy;

  return { map, roughnessMap, cloudMap };
}

function createMoonTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 256, 128);

  // Lunar maria (dark plains)
  for (let i = 0; i < 14; i++) {
    const x = (i * 47) % 256;
    const y = ((i * 31) % 90) + 18;
    ctx.fillStyle = 'rgba(100, 116, 139, 0.45)';
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + (i % 10), 11 + (i % 8), i * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Craters
  for (let i = 0; i < 45; i++) {
    const x = (i * 67) % 256;
    const y = ((i * 41) % 108) + 10;
    const r = 2 + (i % 5);
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(241, 245, 249, 0.45)';
    ctx.beginPath();
    ctx.arc(x - 0.6, y - 0.6, Math.max(1, r - 1), 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export const SunEarthMoon3DLab: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [lunarDay, setLunarDay] = useState(10.5);
  const [selectedBody, setSelectedBody] = useState<CelestialKey>('earth');
  const [cameraPreset, setCameraPreset] = useState<'overview' | 'earth_moon' | 'top'>('overview');
  const [controlsOpen, setControlsOpen] = useState(false);

  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speedMultiplier);
  const lunarDayRef = useRef(lunarDay);
  const cameraPresetRef = useRef<'overview' | 'earth_moon' | 'top'>(cameraPreset);
  const manualLunarSeekRef = useRef(false);
  const cameraTransitionRef = useRef(false);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  useEffect(() => {
    lunarDayRef.current = lunarDay;
  }, [lunarDay]);

  useEffect(() => {
    cameraPresetRef.current = cameraPreset;
    cameraTransitionRef.current = true;
  }, [cameraPreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(300, container.clientWidth);
    const height = Math.max(360, container.clientHeight);

    const renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const segU = isSoftwareGl ? 28 : 48;
    const segV = isSoftwareGl ? 20 : 36;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050816');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.28;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 250);
    camera.position.set(11, 13, 21);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4.5;
    controls.maxDistance = 48;

    // Lighting: PointLight inside Sun illuminates Earth & Moon dynamically
    const sunLight = new THREE.PointLight('#fff6db', 85, 160, 1.35);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight('#60a5fa', '#0f172a', 0.25);
    scene.add(hemiLight);

    // Starfield Points
    const starCount = isSoftwareGl ? 450 : 1200;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 45 + (i % 55);
      const theta = i * 2.39996;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: '#e2e8f0', size: 0.24, sizeAttenuation: true });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Textures
    const sunTex = createSunTexture(maxAniso);
    const earthTex = createEarthTextures(maxAniso);
    const moonTex = createMoonTexture(maxAniso);

    // 1. SUN GROUP (composite core + corona shell)
    const sunGroup = new THREE.Group();
    const sunCoreGeo = new THREE.SphereGeometry(2.6, segU, segV);
    const sunCoreMat = new THREE.MeshBasicMaterial({ map: sunTex });
    const sunCore = new THREE.Mesh(sunCoreGeo, sunCoreMat);
    sunCore.userData = { celestialKey: 'sun' as CelestialKey };
    sunGroup.add(sunCore);

    const sunCoronaGeo = new THREE.SphereGeometry(3.15, segU, segV);
    const sunCoronaMat = new THREE.MeshBasicMaterial({
      color: '#fb923c',
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const sunCorona = new THREE.Mesh(sunCoronaGeo, sunCoronaMat);
    sunGroup.add(sunCorona);
    scene.add(sunGroup);

    // Earth orbital path ring
    const earthOrbitRadius = 11.5;
    const earthOrbitPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      earthOrbitPoints.push(new THREE.Vector3(Math.cos(a) * earthOrbitRadius, 0, Math.sin(a) * earthOrbitRadius));
    }
    const earthOrbitGeo = new THREE.BufferGeometry().setFromPoints(earthOrbitPoints);
    const earthOrbitMat = new THREE.LineBasicMaterial({ color: '#1e3a8a', transparent: true, opacity: 0.55 });
    const earthOrbitLine = new THREE.LineLoop(earthOrbitGeo, earthOrbitMat);
    scene.add(earthOrbitLine);

    // 2. EARTH GROUP + AXIAL TILT + CLOUDS + ATMOSPHERE
    const earthSystemGroup = new THREE.Group();
    earthSystemGroup.position.set(earthOrbitRadius, 0, 0);
    scene.add(earthSystemGroup);

    const earthTiltGroup = new THREE.Group();
    earthTiltGroup.rotation.z = THREE.MathUtils.degToRad(23.5);
    earthSystemGroup.add(earthTiltGroup);

    const earthGeo = new THREE.SphereGeometry(1.05, segU, segV);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex.map,
      roughnessMap: earthTex.roughnessMap,
      roughness: 0.72,
      metalness: 0.08,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.userData = { celestialKey: 'earth' as CelestialKey };
    earthTiltGroup.add(earthMesh);

    const cloudGeo = new THREE.SphereGeometry(1.09, segU, segV);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: earthTex.cloudMap,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    earthTiltGroup.add(cloudMesh);

    const atmoGeo = new THREE.SphereGeometry(1.18, segU, segV);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    earthTiltGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // Subtle North-South Axis Rod
    const axisGeo = new THREE.CylinderGeometry(0.02, 0.02, 2.7, 8);
    const axisMat = new THREE.MeshBasicMaterial({ color: '#93c5fd', transparent: true, opacity: 0.65 });
    earthTiltGroup.add(new THREE.Mesh(axisGeo, axisMat));

    // 3. MOON ORBIT & MOON GROUP
    const moonOrbitRadius = 2.9;
    const moonOrbitTiltGroup = new THREE.Group();
    moonOrbitTiltGroup.rotation.x = THREE.MathUtils.degToRad(3.2);
    earthSystemGroup.add(moonOrbitTiltGroup);

    const moonOrbitPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      moonOrbitPts.push(new THREE.Vector3(Math.cos(a) * moonOrbitRadius, 0, Math.sin(a) * moonOrbitRadius));
    }
    const moonOrbitGeo = new THREE.BufferGeometry().setFromPoints(moonOrbitPts);
    const moonOrbitMat = new THREE.LineBasicMaterial({ color: '#475569', transparent: true, opacity: 0.6 });
    moonOrbitTiltGroup.add(new THREE.LineLoop(moonOrbitGeo, moonOrbitMat));

    const moonGroup = new THREE.Group();
    const moonGeo = new THREE.SphereGeometry(0.38, segU, segV);
    const moonMat = new THREE.MeshStandardMaterial({
      map: moonTex,
      roughness: 0.92,
      metalness: 0.04,
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    moonMesh.userData = { celestialKey: 'moon' as CelestialKey };
    moonGroup.add(moonMesh);
    moonOrbitTiltGroup.add(moonGroup);

    // Raycaster for clicking Sun, Earth, Moon
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // drag orbit, not click

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects([sunCore, earthMesh, moonMesh], false);
      if (hits.length > 0) {
        const key = hits[0].object.userData?.celestialKey as CelestialKey | undefined;
        if (key) setSelectedBody(key);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(280, Math.round(entry.contentRect.width));
        const h = Math.max(320, Math.round(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Animation loop state
    let earthOrbitAngle = 0.25;
    let lastTime = performance.now();
    let animHandle: number | null = null;
    let timerHandle: ReturnType<typeof setTimeout> | null = null;
    let disposed = false;
    let uiSyncAccum = 0;

    const targetLook = new THREE.Vector3();
    const desiredCamPos = new THREE.Vector3();

    const updatePositions = (dt: number) => {
      if (isPlayingRef.current) {
        const spd = speedRef.current;
        sunCore.rotation.y += dt * 0.22 * spd;
        earthMesh.rotation.y += dt * 1.45 * spd;
        cloudMesh.rotation.y += dt * 1.65 * spd;
        earthOrbitAngle += dt * 0.14 * spd;

        if (!manualLunarSeekRef.current) {
          const nextDay = (lunarDayRef.current + dt * 2.2 * spd) % 29.5;
          lunarDayRef.current = nextDay;
          uiSyncAccum += dt;
          if (uiSyncAccum > 0.12) {
            uiSyncAccum = 0;
            setLunarDay(Number(nextDay.toFixed(1)));
          }
        }
      }
      manualLunarSeekRef.current = false;

      // Earth orbital position
      const ex = Math.cos(earthOrbitAngle) * earthOrbitRadius;
      const ez = Math.sin(earthOrbitAngle) * earthOrbitRadius;
      earthSystemGroup.position.set(ex, 0, ez);

      // Moon orbital angle relative to Sun-Earth line so lunarDay=0 is New Moon (between Sun & Earth)
      const sunToEarthAngle = Math.atan2(ez, ex);
      const newMoonAngle = sunToEarthAngle + Math.PI;
      const phaseOffset = (lunarDayRef.current / 29.5) * Math.PI * 2;
      const moonAngle = newMoonAngle + phaseOffset;

      moonGroup.position.set(
        Math.cos(moonAngle) * moonOrbitRadius,
        0,
        Math.sin(moonAngle) * moonOrbitRadius
      );
      moonMesh.rotation.y = -moonAngle;

      // Camera preset framing
      if (cameraTransitionRef.current) {
        if (cameraPresetRef.current === 'overview') {
          targetLook.set(0, 0, 0);
          desiredCamPos.set(11, 13, 21);
        } else if (cameraPresetRef.current === 'top') {
          targetLook.set(0, 0, 0);
          desiredCamPos.set(0, 29, 0.1);
        } else {
          targetLook.copy(earthSystemGroup.position);
          desiredCamPos.set(ex + 4.8, 3.2, ez + 6.2);
        }

        controls.target.lerp(targetLook, 0.08);
        camera.position.lerp(desiredCamPos, 0.08);
        if (camera.position.distanceTo(desiredCamPos) < 0.18) {
          cameraTransitionRef.current = false;
        }
      } else if (cameraPresetRef.current === 'earth_moon') {
        controls.target.lerp(earthSystemGroup.position, 0.12);
      }
    };

    const scheduleNext = (tickFn: () => void) => {
      if (disposed) return;
      if (isSoftwareGl) {
        // Software rasterizer afterDraw pacing prevents input starvation
        timerHandle = setTimeout(() => {
          if (!disposed) animHandle = requestAnimationFrame(tickFn);
        }, 28);
      } else {
        animHandle = requestAnimationFrame(tickFn);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      updatePositions(dt);
      controls.update();
      renderer.render(scene, camera);
      scheduleNext(tick);
    };

    animHandle = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      if (animHandle !== null) cancelAnimationFrame(animHandle);
      if (timerHandle !== null) clearTimeout(timerHandle);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      sunTex.dispose();
      earthTex.map.dispose();
      earthTex.roughnessMap.dispose();
      earthTex.cloudMap.dispose();
      moonTex.dispose();
      envTarget.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
    };
  }, []);

  const phase = getLunarPhaseInfo(lunarDay);
  const bodyInfo = CELESTIAL_FACTS[selectedBody];

  const jumpToLunarDay = (day: number) => {
    manualLunarSeekRef.current = true;
    lunarDayRef.current = day;
    setLunarDay(day);
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden shadow-lg relative">
      {/* 3D Viewport Canvas Container */}
      <div className="relative h-[500px] sm:h-[560px] w-full">
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Top-Left Compact Lunar Phase Telemetry */}
        <div className="pointer-events-none absolute top-4 left-4 max-w-[270px] rounded-2xl border border-slate-700/80 bg-slate-900/90 px-4 py-3 text-white shadow-lg">
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-400">
            <Sparkles className="h-3 w-3" />
            <span>3D Güneş – Dünya – Ay</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-3 tabular-nums">
            <span className="text-sm font-black text-white">{phase.name}</span>
            <span className="text-xs font-bold text-sky-300">%{phase.illuminationPct} Aydınlık</span>
          </div>
          <div className="text-[11px] text-slate-300 tabular-nums mt-0.5">
            Ay Döngüsü: {lunarDay.toFixed(1)} / 29.5 gün
          </div>
          {phase.eclipseNote && (
            <div className="mt-1.5 rounded-lg bg-amber-500/20 border border-amber-400/50 px-2 py-1 text-[10px] font-bold text-amber-200">
              {phase.eclipseNote}
            </div>
          )}
        </div>

        {/* Top-Right Selected Celestial Fact Card */}
        <div className="absolute top-4 right-4 max-w-[290px] rounded-2xl border border-slate-700/80 bg-slate-900/90 px-4 py-3 text-white shadow-lg">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5">
              {selectedBody === 'sun' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : selectedBody === 'earth' ? (
                <Globe2 className="h-4 w-4 text-sky-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-300" />
              )}
              <span className={`text-sm font-black ${bodyInfo.accent}`}>{bodyInfo.title}</span>
            </div>
            <div className="flex items-center gap-1">
              {(['sun', 'earth', 'moon'] as CelestialKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setSelectedBody(k)}
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold transition ${
                    selectedBody === k
                      ? 'bg-white text-slate-900'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {k === 'sun' ? 'Güneş' : k === 'earth' ? 'Dünya' : 'Ay'}
                </button>
              ))}
            </div>
          </div>
          <div className="text-[10px] font-bold text-slate-400 mb-1.5">{bodyInfo.subtitle}</div>
          <ul className="space-y-1 text-[11px] text-slate-200 leading-snug">
            {bodyInfo.facts.map((f, i) => (
              <li key={i}>• {f}</li>
            ))}
          </ul>
        </div>

        {/* Single Collapsible Bottom Controls Dock */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-col items-center pointer-events-none">
          <div className="pointer-events-auto w-full max-w-3xl rounded-2xl border border-slate-700/80 bg-slate-900/92 text-white shadow-xl overflow-hidden">
            {/* Compact Always-Visible Action Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-3 py-1.5 text-xs font-black text-slate-950 transition"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? 'Duraklat' : 'Oynat'}</span>
                </button>

                <button
                  onClick={() => {
                    setCameraPreset('overview');
                    jumpToLunarDay(10.5);
                    setSpeedMultiplier(1);
                    setIsPlaying(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-200 transition"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Sıfırla</span>
                </button>

                <div className="hidden sm:flex items-center gap-1 rounded-xl bg-slate-800 p-1">
                  {[
                    { id: 'overview', label: 'Genel Bakış' },
                    { id: 'earth_moon', label: 'Dünya–Ay Yakın' },
                    { id: 'top', label: 'Üstten Yörünge' },
                  ].map((cam) => (
                    <button
                      key={cam.id}
                      onClick={() => setCameraPreset(cam.id as any)}
                      className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                        cameraPreset === cam.id ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {cam.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setControlsOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200 transition"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
                <span>Evre & Hız Ayarları</span>
                {controlsOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
              </button>
            </div>

            {/* Expandable Dock Panel */}
            {controlsOpen && (
              <div className="border-t border-slate-800 px-4 py-3 space-y-3 bg-slate-950/60">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-8">
                    <div className="flex justify-between text-[11px] font-bold mb-1 tabular-nums">
                      <span className="text-slate-300">Ay Döngüsü Günü (Evre Kontrolü)</span>
                      <span className="text-amber-400">{lunarDay.toFixed(1)} gün • {phase.name}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={29.5}
                      step={0.1}
                      value={lunarDay}
                      onChange={(e) => jumpToLunarDay(Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>

                  <div className="sm:col-span-4 flex items-center justify-end gap-1.5">
                    <span className="text-[11px] font-bold text-slate-400 mr-1">Hız:</span>
                    {[0.5, 1, 2, 4].map((spd) => (
                      <button
                        key={spd}
                        onClick={() => setSpeedMultiplier(spd)}
                        className={`rounded-lg px-2 py-1 text-[11px] font-bold tabular-nums ${
                          speedMultiplier === spd ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Lunar Phase & Eclipse Presets */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase text-slate-400 mr-1">Hızlı Evreler:</span>
                  {[
                    { label: 'Yeni Ay (Güneş Tutulması)', day: 0 },
                    { label: 'İlk Dördün', day: 7.4 },
                    { label: 'Dolunay (Ay Tutulması)', day: 14.75 },
                    { label: 'Son Dördün', day: 22.1 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        setIsPlaying(false);
                        jumpToLunarDay(preset.day);
                        setCameraPreset('earth_moon');
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-800 hover:border-amber-400 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
