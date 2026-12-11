import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Box,
  ChevronDown,
  ChevronUp,
  Flame,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  Snowflake,
  Wind,
} from 'lucide-react';

type LabSceneMode = 'geometry' | 'matter';
type SolidKind = 'cube' | 'rect_prism' | 'tri_prism' | 'pyramid' | 'cylinder';
type FinishKind = 'matte' | 'metallic' | 'glass';

interface SolidSpec {
  id: SolidKind;
  name: string;
  faces: number;
  edges: number;
  vertices: number;
  summary: string;
  formulaNote: string;
}

const SOLID_SPECS: Record<SolidKind, SolidSpec> = {
  cube: {
    id: 'cube',
    name: 'Küp',
    faces: 6,
    edges: 12,
    vertices: 8,
    summary: '6 eş karesel yüzeyden oluşur; tüm ayrıt uzunlukları eşittir.',
    formulaNote: 'Açınım: 6 eş kare · Yüzey Alanı = 6 × a²',
  },
  rect_prism: {
    id: 'rect_prism',
    name: 'Kare Dik Prizma',
    faces: 6,
    edges: 12,
    vertices: 8,
    summary: 'Alt ve üst tabanı kare, 4 yan yüzeyi ise eş dikdörtgenlerden oluşur.',
    formulaNote: 'Açınım: 2 kare + 4 eş dikdörtgen',
  },
  tri_prism: {
    id: 'tri_prism',
    name: 'Üçgen Dik Prizma',
    faces: 5,
    edges: 9,
    vertices: 6,
    summary: 'Karşılıklı 2 üçgen taban ve 3 dikdörtgen yan yüzeye sahiptir.',
    formulaNote: 'Açınım: 2 üçgen + 3 dikdörtgen',
  },
  pyramid: {
    id: 'pyramid',
    name: 'Kare Piramit',
    faces: 5,
    edges: 8,
    vertices: 5,
    summary: 'Tabanı kare, yan yüzleri tepe noktasında birleşen 4 eş üçgendir.',
    formulaNote: 'Açınım: 1 kare taban + 4 üçgen yan yüz',
  },
  cylinder: {
    id: 'cylinder',
    name: 'Dik Dairesel Silindir',
    faces: 3,
    edges: 2,
    vertices: 0,
    summary: 'Alt ve üstü daire, yan yüzeyi açıldığında dikdörtgen olan cisimdir.',
    formulaNote: 'Açınım: 2 daire + 1 dikdörtgen (köşesiz)',
  },
};

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createGridTexture(anisotropy: number, accentHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(15,23,42,0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 250);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

const _dummy = new THREE.Object3D();
const _vec3 = new THREE.Vector3();

export const Geometry3DAndMatterLab: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [sceneMode, setSceneMode] = useState<LabSceneMode>('geometry');
  const [solidKind, setSolidKind] = useState<SolidKind>('cube');
  const [finishKind, setFinishKind] = useState<FinishKind>('matte');
  const [explodePct, setExplodePct] = useState<number>(0);
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [temperatureC, setTemperatureC] = useState<number>(25);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [contextLost, setContextLost] = useState<boolean>(false);

  // Synced refs so React controls drive Three.js without re-creating renderer
  const stateRef = useRef({
    sceneMode,
    solidKind,
    finishKind,
    explodeTarget: explodePct / 100,
    explodeCurrent: explodePct / 100,
    wireframe,
    temperatureC,
    resetCameraFlag: false,
  });

  useEffect(() => {
    stateRef.current.sceneMode = sceneMode;
    stateRef.current.solidKind = solidKind;
    stateRef.current.finishKind = finishKind;
    stateRef.current.explodeTarget = explodePct / 100;
    stateRef.current.wireframe = wireframe;
    stateRef.current.temperatureC = temperatureC;
  }, [sceneMode, solidKind, finishKind, explodePct, wireframe, temperatureC]);

  const matterInfo =
    temperatureC <= 0
      ? {
          state: 'Katı (Buz)',
          desc: 'Tanecikler düzenli kristal kafes içinde yalnızca titreşim hareketi yapar; belirli şekil ve hacme sahiptir.',
          color: 'text-sky-400',
          Icon: Snowflake,
        }
      : temperatureC < 100
      ? {
          state: 'Sıvı (Su)',
          desc: 'Tanecikler birbiri üzerinden kayarak öteleme, dönme ve titreşim hareketi yapar; kabın şeklini alır.',
          color: 'text-emerald-400',
          Icon: Box,
        }
      : {
          state: 'Gaz (Su Buharı)',
          desc: 'Tanecikler arasındaki boşluk çok artmıştır; her yöne çok hızlı ve serbestçe yayılırlar.',
          color: 'text-amber-400',
          Icon: Wind,
        };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initW = container.clientWidth || 900;
    const initH = container.clientHeight || 500;
    renderer.setSize(initW, initH);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onContextRestored
    );

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a');
    scene.fog = new THREE.Fog('#0f172a', 14, 34);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(44, initW / initH, 0.1, 100);
    camera.position.set(4.8, 3.8, 5.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3;
    controls.maxDistance = 15;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 1.0, 0);

    // Three-Point Lighting
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.7);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1db, 1.65);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.7);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Ground Stage Plane & Subtle Grid
    const floorGeo = new THREE.CircleGeometry(12, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x162033,
      roughness: 0.85,
      metalness: 0.1,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const gridHelper = new THREE.GridHelper(12, 12, 0x334155, 0x1e293b);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const texPrimary = createGridTexture(maxAniso, '#f59e0b');
    const texSecondary = createGridTexture(maxAniso, '#0ea5e9');
    const texCap = createGridTexture(maxAniso, '#10b981');

    // =========================================================
    // GROUP 1: COMPOSITE 3D GEOMETRIC SOLIDS WITH UNFOLD/EXPLODE
    // =========================================================
    const geometryRoot = new THREE.Group();
    scene.add(geometryRoot);

    interface PartTransform {
      mesh: THREE.Mesh;
      basePos: THREE.Vector3;
      explodeDir: THREE.Vector3;
      baseRot: THREE.Euler;
      explodeRot: THREE.Euler;
    }

    let activeParts: PartTransform[] = [];
    let builtSolidKey = '';
    let builtFinishKey = '';
    let builtWireframe = false;

    const makeMaterial = (tex: THREE.CanvasTexture, finish: FinishKind, wf: boolean) => {
      if (finish === 'metallic') {
        return new THREE.MeshPhysicalMaterial({
          map: tex,
          roughness: 0.22,
          metalness: 0.88,
          clearcoat: 0.6,
          side: THREE.DoubleSide,
          wireframe: wf,
        });
      }
      if (finish === 'glass') {
        return new THREE.MeshPhysicalMaterial({
          map: tex,
          roughness: 0.12,
          metalness: 0.05,
          transparent: true,
          opacity: isSoftwareGl ? 0.52 : 0.72,
          transmission: isSoftwareGl ? 0 : 0.65,
          thickness: 0.4,
          ior: 1.5,
          side: THREE.DoubleSide,
          wireframe: wf,
        });
      }
      return new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.48,
        metalness: 0.12,
        side: THREE.DoubleSide,
        wireframe: wf,
      });
    };

    const rebuildSolid = (kind: SolidKind, finish: FinishKind, wf: boolean) => {
      // Dispose old parts
      activeParts.forEach((p) => {
        p.mesh.geometry.dispose();
        (p.mesh.material as THREE.Material).dispose();
      });
      while (geometryRoot.children.length > 0) {
        geometryRoot.remove(geometryRoot.children[0]);
      }
      activeParts = [];

      const matA = makeMaterial(texPrimary, finish, wf);
      const matB = makeMaterial(texSecondary, finish, wf);
      const matC = makeMaterial(texCap, finish, wf);

      const addPart = (
        geo: THREE.BufferGeometry,
        mat: THREE.Material,
        basePos: [number, number, number],
        explodeDir: [number, number, number],
        baseRot: [number, number, number] = [0, 0, 0],
        explodeRot: [number, number, number] = [0, 0, 0]
      ) => {
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.position.set(...basePos);
        mesh.rotation.set(...baseRot);
        geometryRoot.add(mesh);
        activeParts.push({
          mesh,
          basePos: new THREE.Vector3(...basePos),
          explodeDir: new THREE.Vector3(...explodeDir),
          baseRot: new THREE.Euler(...baseRot),
          explodeRot: new THREE.Euler(...explodeRot),
        });
      };

      if (kind === 'cube' || kind === 'rect_prism') {
        const w = 1.6;
        const h = kind === 'cube' ? 1.6 : 2.3;
        const t = 0.06;
        const cy = h / 2 + 0.2;
        // Top & bottom caps
        addPart(new THREE.BoxGeometry(w, t, w), matC, [0, cy + h / 2, 0], [0, 1.35, 0]);
        addPart(new THREE.BoxGeometry(w, t, w), matC, [0, cy - h / 2, 0], [0, -0.15, 0]);
        // 4 side panels
        addPart(new THREE.BoxGeometry(w, h, t), matA, [0, cy, w / 2], [0, 0, 1.25], [0, 0, 0], [Math.PI / 2, 0, 0]);
        addPart(new THREE.BoxGeometry(w, h, t), matA, [0, cy, -w / 2], [0, 0, -1.25], [0, 0, 0], [-Math.PI / 2, 0, 0]);
        addPart(new THREE.BoxGeometry(t, h, w), matB, [w / 2, cy, 0], [1.25, 0, 0], [0, 0, 0], [0, 0, -Math.PI / 2]);
        addPart(new THREE.BoxGeometry(t, h, w), matB, [-w / 2, cy, 0], [-1.25, 0, 0], [0, 0, 0], [0, 0, Math.PI / 2]);
      } else if (kind === 'tri_prism') {
        const triShape = new THREE.Shape();
        const r = 1.1;
        for (let i = 0; i < 3; i++) {
          const ang = (i * 2 * Math.PI) / 3 - Math.PI / 2;
          const x = Math.cos(ang) * r;
          const y = Math.sin(ang) * r;
          if (i === 0) triShape.moveTo(x, y);
          else triShape.lineTo(x, y);
        }
        triShape.closePath();
        const capGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015 });
        const len = 2.0;
        addPart(capGeo, matC, [0, 1.3, len / 2], [0, 0, 1.2]);
        addPart(capGeo.clone(), matC, [0, 1.3, -len / 2 - 0.06], [0, 0, -1.2]);
        const sideW = Math.sqrt(3) * r;
        addPart(new THREE.BoxGeometry(sideW, 0.06, len), matB, [0, 1.3 - r * 0.5, 0], [0, -0.3, 0]);
        addPart(new THREE.BoxGeometry(sideW, 0.06, len), matA, [sideW * 0.25, 1.3 + r * 0.25, 0], [1.1, 0.6, 0], [0, 0, -Math.PI / 3], [0, 0, 0]);
        addPart(new THREE.BoxGeometry(sideW, 0.06, len), matA, [-sideW * 0.25, 1.3 + r * 0.25, 0], [-1.1, 0.6, 0], [0, 0, Math.PI / 3], [0, 0, 0]);
      } else if (kind === 'pyramid') {
        const baseW = 1.9;
        addPart(new THREE.BoxGeometry(baseW, 0.07, baseW), matC, [0, 0.24, 0], [0, -0.1, 0]);
        const triGeo = new THREE.ConeGeometry(0.98, 2.0, 3);
        // Build 4 triangular faces cleanly as beveled 4-sided pyramid slices or flat faces
        const faceShape = new THREE.Shape();
        faceShape.moveTo(-baseW / 2, 0);
        faceShape.lineTo(baseW / 2, 0);
        faceShape.lineTo(0, 2.1);
        faceShape.closePath();
        const faceGeo = new THREE.ExtrudeGeometry(faceShape, { depth: 0.05, bevelEnabled: false });
        triGeo.dispose();
        const tilt = 0.44;
        addPart(faceGeo, matA, [0, 0.26, baseW / 2], [0, 0.3, 1.3], [-tilt, 0, 0], [Math.PI / 2 - 0.1, 0, 0]);
        addPart(faceGeo.clone(), matA, [0, 0.26, -baseW / 2], [0, 0.3, -1.3], [tilt, Math.PI, 0], [-Math.PI / 2 + 0.1, Math.PI, 0]);
        addPart(faceGeo.clone(), matB, [baseW / 2, 0.26, 0], [1.3, 0.3, 0], [0, Math.PI / 2, tilt], [0, Math.PI / 2, -Math.PI / 2 + 0.1]);
        addPart(faceGeo.clone(), matB, [-baseW / 2, 0.26, 0], [-1.3, 0.3, 0], [0, -Math.PI / 2, -tilt], [0, -Math.PI / 2, Math.PI / 2 - 0.1]);
      } else {
        // Cylinder (top cap, bottom cap, curved shell)
        const r = 0.95;
        const h = 2.0;
        const cy = h / 2 + 0.25;
        addPart(new THREE.CylinderGeometry(r, r, 0.07, 40), matC, [0, cy + h / 2, 0], [0, 1.3, 0]);
        addPart(new THREE.CylinderGeometry(r, r, 0.07, 40), matC, [0, cy - h / 2, 0], [0, -0.15, 0]);
        addPart(new THREE.CylinderGeometry(r, r, h, 40, 1, true), matA, [0, cy, 0], [0, 0.2, 0]);
      }

      builtSolidKey = kind;
      builtFinishKey = finish;
      builtWireframe = wf;
    };

    // =========================================================
    // GROUP 2: 3D MATTER STATES PARTICLE BEAKER (InstancedMesh)
    // =========================================================
    const matterRoot = new THREE.Group();
    matterRoot.visible = false;
    scene.add(matterRoot);

    const beakerMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beakerWall = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 2.8, 40, 1, true),
      beakerMat
    );
    beakerWall.position.y = 1.45;
    beakerWall.renderOrder = 2;
    matterRoot.add(beakerWall);

    const beakerBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.55, 0.1, 40),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.6 })
    );
    beakerBase.position.y = 0.05;
    matterRoot.add(beakerBase);

    const beakerRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.05, 12, 40),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.7 })
    );
    beakerRim.rotation.x = Math.PI / 2;
    beakerRim.position.y = 2.85;
    matterRoot.add(beakerRim);

    const MOLECULE_COUNT = 48;
    const molGeo = new THREE.SphereGeometry(0.14, 18, 18);
    const molMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.15,
    });
    const molecules = new THREE.InstancedMesh(molGeo, molMat, MOLECULE_COUNT);
    molecules.frustumCulled = false;
    const molSeeds: { x: number; y: number; z: number; px: number; py: number; pz: number; phase: number }[] = [];
    for (let i = 0; i < MOLECULE_COUNT; i++) {
      const ix = i % 4;
      const iz = Math.floor(i / 4) % 4;
      const iy = Math.floor(i / 16);
      molSeeds.push({
        x: (ix - 1.5) * 0.36,
        y: 0.42 + iy * 0.36,
        z: (iz - 1.5) * 0.36,
        px: Math.random() * 2.2 - 1.1,
        py: Math.random() * 2.1 + 0.35,
        pz: Math.random() * 2.2 - 1.1,
        phase: Math.random() * Math.PI * 2,
      });
      molecules.setColorAt(i, new THREE.Color('#38bdf8'));
    }
    molecules.computeBoundingSphere();
    matterRoot.add(molecules);

    rebuildSolid(stateRef.current.solidKind, stateRef.current.finishKind, stateRef.current.wireframe);

    const clock = new THREE.Clock();
    let frameId = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const st = stateRef.current;

      if (st.resetCameraFlag) {
        camera.position.set(4.8, 3.8, 5.8);
        controls.target.set(0, 1.0, 0);
        st.resetCameraFlag = false;
      }

      geometryRoot.visible = st.sceneMode === 'geometry';
      matterRoot.visible = st.sceneMode === 'matter';

      if (st.sceneMode === 'geometry') {
        if (
          st.solidKind !== builtSolidKey ||
          st.finishKind !== builtFinishKey ||
          st.wireframe !== builtWireframe
        ) {
          rebuildSolid(st.solidKind, st.finishKind, st.wireframe);
        }
        st.explodeCurrent = THREE.MathUtils.damp(
          st.explodeCurrent,
          st.explodeTarget,
          6,
          dt
        );
        const k = st.explodeCurrent;
        for (let i = 0; i < activeParts.length; i++) {
          const p = activeParts[i];
          _vec3.copy(p.basePos).addScaledVector(p.explodeDir, k);
          p.mesh.position.copy(_vec3);
          p.mesh.rotation.set(
            THREE.MathUtils.lerp(p.baseRot.x, p.explodeRot.x, k),
            THREE.MathUtils.lerp(p.baseRot.y, p.explodeRot.y, k),
            THREE.MathUtils.lerp(p.baseRot.z, p.explodeRot.z, k)
          );
        }
        geometryRoot.rotation.y += dt * 0.22;
      } else {
        const temp = st.temperatureC;
        const speedFactor = temp <= 0 ? 1 : temp < 100 ? 2.5 : 5.5;
        for (let i = 0; i < MOLECULE_COUNT; i++) {
          const s = molSeeds[i];
          if (temp <= 0) {
            // Solid: fixed lattice + tiny thermal vibration
            _dummy.position.set(
              s.x + Math.sin(t * 14 + s.phase) * 0.025,
              s.y + Math.cos(t * 16 + s.phase) * 0.025,
              s.z + Math.sin(t * 12 + s.phase) * 0.025
            );
            molecules.setColorAt(i, new THREE.Color('#38bdf8'));
          } else if (temp < 100) {
            // Liquid: fluid swirl near lower half of beaker
            const ang = t * 1.1 + s.phase;
            const r = 0.25 + (i % 6) * 0.17;
            _dummy.position.set(
              Math.cos(ang) * r,
              0.35 + ((i * 0.13 + Math.sin(t * 2 + s.phase) * 0.12) % 1.0),
              Math.sin(ang) * r
            );
            molecules.setColorAt(i, new THREE.Color('#10b981'));
          } else {
            // Gas: energetic expansion throughout whole cylinder & above rim
            const spd = speedFactor * 0.7;
            const x = Math.sin(t * spd + s.phase * 2.1) * 1.15;
            const z = Math.cos(t * spd * 1.1 + s.phase * 1.7) * 1.15;
            const y = 0.4 + Math.abs(Math.sin(t * spd * 0.8 + s.phase)) * 2.75;
            _dummy.position.set(x, y, z);
            molecules.setColorAt(i, new THREE.Color('#f59e0b'));
          }
          _dummy.updateMatrix();
          molecules.setMatrixAt(i, _dummy.matrix);
        }
        molecules.instanceMatrix.needsUpdate = true;
        if (molecules.instanceColor) molecules.instanceColor.needsUpdate = true;
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 900;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored
      );
      activeParts.forEach((p) => {
        p.mesh.geometry.dispose();
        (p.mesh.material as THREE.Material).dispose();
      });
      floorGeo.dispose();
      floorMat.dispose();
      beakerWall.geometry.dispose();
      beakerMat.dispose();
      molGeo.dispose();
      molMat.dispose();
      texPrimary.dispose();
      texSecondary.dispose();
      texCap.dispose();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const spec = SOLID_SPECS[solidKind];
  const MatterIcon = matterInfo.Icon;

  return (
    <div className="relative w-full h-[560px] sm:h-[620px] rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 select-none">
      {/* Unobstructed 3D Canvas Container */}
      <div ref={mountRef} className="w-full h-full" />

      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-white text-sm font-bold">
          WebGL bağlamı yeniden yükleniyor...
        </div>
      )}

      {/* Minimal Top-Left Info Overlay (No backdrop-blur over WebGL) */}
      <div className="absolute top-4 left-4 z-10 pointer-events-auto max-w-xs rounded-xl bg-slate-900/90 border border-slate-700/80 px-4 py-3 text-white space-y-1.5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-amber-400">
            {sceneMode === 'geometry'
              ? '3D Geometri & Açınım'
              : '3D Maddenin Halleri'}
          </span>
          <button
            type="button"
            onClick={() => {
              stateRef.current.resetCameraFlag = true;
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 px-2 py-1 text-[11px] font-bold text-slate-200"
            title="Kamerayı Sıfırla"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Sıfırla</span>
          </button>
        </div>

        {sceneMode === 'geometry' ? (
          <>
            <div className="text-base font-black">{spec.name}</div>
            <div className="text-xs text-slate-300">{spec.summary}</div>
            <div className="pt-1 font-mono text-[11px] text-amber-300 tabular-nums">
              Yüzey: {spec.faces} · Ayrıt: {spec.edges} · Köşe: {spec.vertices}
            </div>
            <div className="text-[11px] text-slate-400">{spec.formulaNote}</div>
          </>
        ) : (
          <>
            <div className={`flex items-center gap-1.5 text-base font-black ${matterInfo.color}`}>
              <MatterIcon className="h-4 w-4" />
              <span>{matterInfo.state}</span>
            </div>
            <div className="text-xs text-slate-300">{matterInfo.desc}</div>
            <div className="pt-1 font-mono text-xs text-amber-300 tabular-nums">
              Sıcaklık: {temperatureC}°C · 48 Tanecik
            </div>
          </>
        )}
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[min(920px,95%)] flex flex-col items-center pointer-events-none">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-t-xl bg-slate-900/95 border border-b-0 border-slate-700 px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:text-white"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
          <span>{dockOpen ? 'Kontrolleri Gizle' : 'Kontrolleri Göster'}</span>
          {dockOpen ? (
            <ChevronDown className="h-3.5 w-3.5" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5" />
          )}
        </button>

        {dockOpen && (
          <div className="pointer-events-auto w-full rounded-2xl bg-slate-900/95 border border-slate-700 p-3.5 text-white space-y-3">
            {/* Lab Switcher Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSceneMode('geometry')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                    sceneMode === 'geometry'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>3D Geometrik Cisimler</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSceneMode('matter')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                    sceneMode === 'matter'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Flame className="h-3.5 w-3.5" />
                  <span>Maddenin Halleri (Isı)</span>
                </button>
              </div>

              {sceneMode === 'geometry' && (
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'matte', label: 'Mat' },
                      { id: 'metallic', label: 'Metalik' },
                      { id: 'glass', label: 'Cam' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFinishKind(f.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                        finishKind === f.id
                          ? 'bg-sky-500 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setWireframe((w) => !w)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      wireframe
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    Tel Kafes
                  </button>
                </div>
              )}
            </div>

            {sceneMode === 'geometry' ? (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-800">
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(SOLID_SPECS) as SolidKind[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSolidKind(key)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                        solidKind === key
                          ? 'bg-white text-slate-950'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {SOLID_SPECS[key].name}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2.5 text-xs font-bold tabular-nums min-w-[210px]">
                  <span className="text-amber-300 whitespace-nowrap">
                    Açınım: %{explodePct}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={explodePct}
                    onChange={(e) => setExplodePct(Number(e.target.value))}
                    className="w-28 accent-amber-500"
                  />
                </label>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-800">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTemperatureC(-12)}
                    className="rounded-xl bg-sky-600/30 border border-sky-500/40 px-3 py-1.5 text-xs font-bold text-sky-200 hover:bg-sky-600/50"
                  >
                    Katı (-12°C)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTemperatureC(35)}
                    className="rounded-xl bg-emerald-600/30 border border-emerald-500/40 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-600/50"
                  >
                    Sıvı (35°C)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTemperatureC(120)}
                    className="rounded-xl bg-amber-600/30 border border-amber-500/40 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-600/50"
                  >
                    Gaz (120°C)
                  </button>
                </div>

                <label className="flex items-center gap-2.5 text-xs font-bold tabular-nums min-w-[230px]">
                  <span className="text-amber-300 whitespace-nowrap">
                    Isı: {temperatureC}°C
                  </span>
                  <input
                    type="range"
                    min={-25}
                    max={140}
                    value={temperatureC}
                    onChange={(e) => setTemperatureC(Number(e.target.value))}
                    className="w-32 accent-amber-500"
                  />
                </label>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
