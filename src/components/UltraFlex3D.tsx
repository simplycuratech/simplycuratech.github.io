import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CUSHION_SWATCHES, formatINR, type CushionSwatch } from '@/data/siteData';

const MODEL_URL = '/assets/3d/ultra_flex_v14_clean_mesh.glb';

const EXPLODE_OFFSETS: Record<string, THREE.Vector3> = {
  Part_Lumbar_Pad_Left: new THREE.Vector3(-0.11, 0.09, 0.12),
  Part_Lumbar_Pad_Center: new THREE.Vector3(0.0, 0.12, 0.15),
  Part_Lumbar_Pad_Right: new THREE.Vector3(0.11, 0.09, 0.12),
  Part_Seat_Pad_Left: new THREE.Vector3(-0.1, 0.11, 0.08),
  Part_Seat_Pad_Right: new THREE.Vector3(0.1, 0.11, 0.08),
  Part_Shell_Back: new THREE.Vector3(0.0, 0.05, -0.12),
  Part_Shell_Seat: new THREE.Vector3(0.0, -0.05, 0.0),
};

const EXPLODE_ROTS: Record<string, THREE.Euler> = {
  Part_Lumbar_Pad_Left: new THREE.Euler(-0.07, -0.16, 0.1),
  Part_Lumbar_Pad_Center: new THREE.Euler(-0.09, 0.0, 0.0),
  Part_Lumbar_Pad_Right: new THREE.Euler(-0.07, 0.16, -0.1),
  Part_Seat_Pad_Left: new THREE.Euler(0.1, -0.09, 0.05),
  Part_Seat_Pad_Right: new THREE.Euler(0.1, 0.09, -0.05),
  Part_Shell_Back: new THREE.Euler(-0.1, 0.0, 0.0),
  Part_Shell_Seat: new THREE.Euler(0.05, 0.0, 0.0),
};

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// Shared cached GLB loader across Home and Adult Foldable Product page
let sharedGlbPromise: Promise<THREE.Group> | null = null;
function loadChairGLB(): Promise<THREE.Group> {
  if (!sharedGlbPromise) {
    const loader = new GLTFLoader();
    sharedGlbPromise = new Promise((resolve, reject) => {
      loader.load(MODEL_URL, (gltf) => resolve(gltf.scene), undefined, reject);
    });
  }
  return sharedGlbPromise;
}

interface PartEntry {
  mesh: THREE.Object3D;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  offset: THREE.Vector3;
  rotOff: THREE.Euler;
}

interface ChairRefs {
  model: THREE.Group;
  parts: PartEntry[];
  fabricMats: THREE.MeshStandardMaterial[];
  pipingMats: THREE.MeshStandardMaterial[];
}

// Convert the baked teal corduroy fabric map once to a bright neutral grayscale map
// so tinting material.color produces accurate Teal / Black / Grey / Slate with ribs intact.
let cachedNeutralFabricMap: THREE.CanvasTexture | null = null;
function getNeutralFabricMap(sourceMap: THREE.Texture | null): THREE.CanvasTexture | null {
  if (!sourceMap) return null;
  if (cachedNeutralFabricMap) return cachedNeutralFabricMap;
  const img = sourceMap.image as HTMLImageElement | HTMLCanvasElement | ImageBitmap | undefined;
  if (!img) return null;
  const w = (img as HTMLImageElement).naturalWidth || (img as HTMLCanvasElement).width || 512;
  const h = (img as HTMLImageElement).naturalHeight || (img as HTMLCanvasElement).height || 512;
  const off = document.createElement('canvas');
  off.width = Math.min(w, 1024);
  off.height = Math.min(h, 1024);
  const ctx = off.getContext('2d');
  if (!ctx) return null;
  try {
    ctx.drawImage(img as CanvasImageSource, 0, 0, off.width, off.height);
    const id = ctx.getImageData(0, 0, off.width, off.height);
    const d = id.data;
    // Measure average luminance so we normalize peak corduroy ridges near white (~240)
    let sum = 0;
    let count = 0;
    for (let i = 0; i < d.length; i += 16) {
      sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      count++;
    }
    const avgLum = Math.max(16, sum / Math.max(1, count));
    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      // Normalize ratio around 228 so multiplying by std.color preserves full saturation
      // and keeps fine vertical corduroy ribs crisp without darkening into mud or grey
      const ratio = lum / avgLum;
      const v = Math.max(135, Math.min(255, Math.round(228 + (ratio - 1) * 145)));
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
    }
    ctx.putImageData(id, 0, 0);
    const tex = new THREE.CanvasTexture(off);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = sourceMap.flipY;
    tex.wrapS = sourceMap.wrapS;
    tex.wrapT = sourceMap.wrapT;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    cachedNeutralFabricMap = tex;
    return tex;
  } catch {
    return null;
  }
}

function cloneAndWireChair(src: THREE.Group, initialSwatch: CushionSwatch): ChairRefs {
  const model = src.clone(true);
  const byName: Record<string, THREE.Object3D> = {};
  const fabricMats: THREE.MeshStandardMaterial[] = [];
  const pipingMats: THREE.MeshStandardMaterial[] = [];

  const applyFabricPhysicalFix = (mat: THREE.MeshStandardMaterial, hex: string) => {
    mat.color.set(hex);
    mat.metalness = 0;
    mat.roughness = 0.94;
    // The source GLB exports KHR_materials_sheen with pure white [1,1,1] sheenColorFactor,
    // which washes dark teal-blue & charcoal cushions out into flat pale grey under studio lights!
    if ((mat as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) {
      const phys = mat as THREE.MeshPhysicalMaterial;
      phys.sheen = 0.22;
      phys.sheenRoughness = 0.78;
      phys.sheenColor = new THREE.Color(hex).lerp(new THREE.Color('#dbe8ef'), 0.22);
      phys.specularIntensity = 0.1;
      phys.envMapIntensity = 0.35;
    }
    mat.needsUpdate = true;
  };

  const handleMat = (m: THREE.Material) => {
    const c = m.clone();
    c.side = THREE.DoubleSide;
    const matName = (c.name || '').toLowerCase();
    if (matName.includes('cushion') && matName.includes('fabric')) {
      const std = c as THREE.MeshStandardMaterial;
      const neutral = getNeutralFabricMap(std.map);
      if (neutral) {
        std.map = neutral;
      }
      applyFabricPhysicalFix(std, initialSwatch.cushionHex);
      fabricMats.push(std);
    } else if (matName.includes('piping') || matName.includes('darkteal')) {
      const std = c as THREE.MeshStandardMaterial;
      std.color.set(initialSwatch.pipingHex);
      std.roughness = 0.45;
      if ((std as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) {
        (std as THREE.MeshPhysicalMaterial).specularIntensity = 0.25;
      }
      std.needsUpdate = true;
      pipingMats.push(std);
    }
    return c;
  };

  model.traverse((ch) => {
    if (ch.name) byName[ch.name] = ch;
    if ((ch as THREE.Mesh).isMesh) {
      const mesh = ch as THREE.Mesh;
      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map(handleMat);
      } else if (mesh.material) {
        mesh.material = handleMat(mesh.material);
      }
    }
  });

  // Glue logo decal to backrest shell & metal hinge pins to seat shell
  if (byName.Part_Shell_Back && byName.SimplyCura_Logo_Decal) {
    byName.Part_Shell_Back.attach(byName.SimplyCura_Logo_Decal);
  }
  if (byName.Part_Shell_Seat && byName.Hinge_Pins_Metal) {
    byName.Part_Shell_Seat.attach(byName.Hinge_Pins_Metal);
  }

  const parts: PartEntry[] = [];
  for (const name of Object.keys(EXPLODE_OFFSETS)) {
    const obj = byName[name];
    if (!obj) continue;
    parts.push({
      mesh: obj,
      basePos: obj.position.clone(),
      baseRot: obj.rotation.clone(),
      offset: EXPLODE_OFFSETS[name],
      rotOff: EXPLODE_ROTS[name] ?? new THREE.Euler(),
    });
  }
  return { model, parts, fabricMats, pipingMats };
}

function CushionColorStrip({
  activeId,
  onSelect,
  compact = false,
}: {
  activeId: string;
  onSelect: (id: string) => void;
  compact?: boolean;
}) {
  const active = CUSHION_SWATCHES.find((s) => s.id === activeId) ?? CUSHION_SWATCHES[0];

  return (
    <div
      role="group"
      aria-label="Cushion color reference switcher"
      className={`pointer-events-auto inline-flex flex-wrap items-center gap-2.5 rounded-[3px] border border-[#0e0b2b]/14 bg-white/95 backdrop-blur-md shadow-[0_10px_28px_rgba(14,11,43,0.1)] ${
        compact ? 'px-3 py-2' : 'px-3.5 py-2.5 sm:px-4'
      }`}
    >
      {/* Active reference product thumbnail */}
      <div className="flex items-center gap-2.5 border-r border-[#2e2874]/12 pr-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f5f5fb] p-1">
          <img
            src={active.refImage}
            alt={`Reference photo of ${active.productName} (${active.colorName})`}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="min-w-0 leading-tight">
          <span className="block text-[11px] font-medium uppercase tracking-wide text-[#524e7e]">
            Ref color
          </span>
          <span className="block truncate text-[13px] font-semibold text-[#1a1550]">
            {active.colorName}
          </span>
          {!compact && (
            <span className="sc-num block text-[11px] font-medium text-[#2e2874]">
              {active.label} · {formatINR(active.price)}
            </span>
          )}
        </div>
      </div>

      {/* Swatch buttons matching real product cushions */}
      <div className="flex items-center gap-2">
        {CUSHION_SWATCHES.map((swatch) => {
          const isSelected = swatch.id === active.id;
          return (
            <button
              key={swatch.id}
              type="button"
              aria-pressed={isSelected}
              title={`${swatch.label} — ${swatch.colorName} (${formatINR(swatch.price)})`}
              aria-label={`Change cushion color to ${swatch.colorName} (${swatch.label})`}
              onClick={() => onSelect(swatch.id)}
              className={`group relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border-2 transition ${
                isSelected
                  ? 'border-[#0e0b2b] bg-white shadow-[0_4px_10px_rgba(14,11,43,0.18)]'
                  : 'border-[#0e0b2b]/12 bg-[#f4f4f9] hover:border-[#0e0b2b]/45'
              }`}
            >
              <span
                className="h-6 w-6 rounded-[1px] border border-[#0e0b2b]/15"
                style={{ backgroundColor: swatch.cushionHex }}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function applyExplode(parts: PartEntry[], assembleP: number) {
  const explodeAmt = 1 - easeInOutCubic(clamp01(assembleP));
  for (const item of parts) {
    item.mesh.position.set(
      item.basePos.x + item.offset.x * explodeAmt,
      item.basePos.y + item.offset.y * explodeAmt,
      item.basePos.z + item.offset.z * explodeAmt
    );
    item.mesh.rotation.set(
      item.baseRot.x + item.rotOff.x * explodeAmt,
      item.baseRot.y + item.rotOff.y * explodeAmt,
      item.baseRot.z + item.rotOff.z * explodeAmt
    );
  }
}

interface DesignSpecBlock {
  tag: string;
  subtitle: string;
  points: readonly string[];
}

const UNIVERSAL_SPECS = {
  bodyMaterial: {
    tag: 'Body Material',
    subtitle: 'High-Strength Polymer Shell',
    points: [
      'Medical-grade, non-toxic & skin-safe',
      'Resistant to deformation over time',
      'Lightweight, high-density polypropylene (PP)',
    ],
  },
  cushionMaterial: {
    tag: 'Cushion Material',
    subtitle: 'Pressure-Optimized Comfort Layer',
    points: [
      'Pressure-relief zones under tailbone',
      'Resists "bottoming out" with prolonged use',
      'High-density foam for lumbar & pelvic support',
    ],
  },
  breathableDesign: {
    tag: 'Breathable Design',
    subtitle: 'Ventilated for All-Day Comfort',
    points: ['Airflow channels reduce heat build-up'],
  },
  coreArchitecture: {
    tag: 'Core Ergonomic Architecture',
    subtitle: 'Supports Natural Spinal Alignment',
    points: [
      'Stabilizes lumbar region during sitting',
      'Encourages gentle anterior pelvic tilt',
      'Contoured shell follows the natural spine S\u2011curve',
    ],
  },
  biomechanicalBenefits: {
    tag: 'Biomechanical Benefits',
    subtitle: 'Designed to Reduce Sitting Stress',
    points: [
      'Lowers intradiscal pressure',
      'Prevents slouched sitting posture',
      'Distributes body weight evenly',
    ],
  },
  flexMovement: {
    tag: 'Flex & Micro-Movement',
    subtitle: 'Engineered 30° Flex · Bionic Shell Shaped',
    points: [
      'Controlled flexibility, natural micro-movements',
      'Prevents stiffness during prolonged sitting',
      'Maintains posture without rigidity',
    ],
  },
  designValidation: {
    tag: 'Design Validation',
    subtitle: 'Ergonomic Principles',
    points: [
      'Spinal biomechanics research',
      'Tested for posture consistency',
      'Designed for long sitting hours',
    ],
  },
  foldablePortable: {
    tag: 'Foldable & Portable',
    subtitle: 'Smart Fold Design',
    points: ['Folds flat for easy storage', 'Travel-friendly & easy to move'],
  },
  weightHandling: {
    tag: 'Weight & Handling',
    subtitle: 'Lightweight Yet Strong',
    points: [
      'Easy to lift and reposition',
      'Stable under daily sitting loads',
      'One design, universal usability',
    ],
  },
  universalCompatibility: {
    tag: 'Universal Compatibility',
    subtitle: 'Fits Almost Any Seat',
    points: [
      'Suitable for home, school, office, travel',
      'For chairs, floor, bed, sofa, car',
    ],
  },
} as const satisfies Record<string, DesignSpecBlock>;

function DesignSpecCard({
  spec,
  compact = false,
  floatClass = 'sc-float-slow',
}: {
  spec: DesignSpecBlock;
  compact?: boolean;
  floatClass?: 'sc-float-slow' | 'sc-float-mid' | 'sc-float-deep';
}) {
  return (
    <div
      className={`${floatClass} rounded-[3px] border border-white/65 bg-white/45 ring-1 ring-[#0e0b2b]/10 shadow-[0_20px_44px_rgba(14,11,43,0.16),0_6px_16px_rgba(14,11,43,0.08)] backdrop-blur-md backdrop-saturate-150 ${
        compact ? 'px-3 py-2 sm:px-3.5 sm:py-2.5' : 'px-3.5 py-2.5 md:px-4 md:py-3.5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
        <span className="inline-block rounded-[2px] bg-[#fdb913] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#0e0b2b] shadow-[0_4px_10px_rgba(118,82,0,0.22)] sm:text-[11px]">
          {spec.tag}
        </span>
        <span className="sc-num text-[11.5px] font-semibold text-[#1f1958] sm:text-[12px]">
          {spec.subtitle}
        </span>
      </div>
      <ul className="mt-1.5 m-0 list-none divide-y divide-[#0e0b2b]/10 p-0 sm:mt-2">
        {spec.points.map((pt) => (
          <li
            key={pt}
            className={`border-l-2 border-[#0e0b2b]/22 pl-2.5 font-medium leading-snug text-[#0e0b2b] first:pt-0.5 last:pb-0 ${
              compact
                ? 'py-0.5 text-[12px] sm:py-1 sm:text-[12.5px]'
                : 'py-1 text-[12.5px] md:py-1.5 md:text-[13.5px]'
            }`}
          >
            {pt}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* =========================================================================
   1. Home Scroll-Choreographed 3D Showcase — Universal Design Explained
      As you scroll across 4 stages (400svh):
        0% -> 25% : Exploded view on RIGHT | Body Material, Cushion, Breathable (LEFT)
       25% -> 50% : Glides to CENTER rotating | Core Architecture (L) + Biomechanical (R)
       50% -> 75% : Center finishing assembly | Flex 30° Bionic Shell (L) + Validation (R)
       75% -> 100%: Glides to LEFT assembled | Foldable, Weight, Compatibility + CTA (RIGHT)
   ========================================================================= */
export function ScrollShowcase3D({ onNavigateProduct }: { onNavigateProduct: () => void }) {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [beat, setBeat] = useState<0 | 1 | 2 | 3>(0);
  const beatRef = useRef<0 | 1 | 2 | 3>(0);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const targetFabricColRef = useRef(new THREE.Color(CUSHION_SWATCHES[0].cushionHex));
  const targetPipingColRef = useRef(new THREE.Color(CUSHION_SWATCHES[0].pipingHex));

  useEffect(() => {
    const canvas = canvasRef.current;
    const track = trackRef.current;
    if (!canvas || !track) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 20);
    camera.position.set(0.0, 0.34, 1.28);
    camera.lookAt(0, 0.19, 0);

    // Bright white gallery studio lighting so white PP shell keeps crisp sculpted contrast
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd0ea, 1.15));
    const key = new THREE.DirectionalLight(0xfffaf2, 1.95);
    key.position.set(1.2, 1.9, 1.6);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xd7e4f8, 0.9);
    fill.position.set(-1.6, 0.8, 1.2);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0x2e2874, 1.15);
    rim.position.set(0.0, 1.1, -1.7);
    scene.add(rim);
    const warmRim = new THREE.DirectionalLight(0xfdb913, 0.38);
    warmRim.position.set(-1.4, -0.2, -1.0);
    scene.add(warmRim);

    const root = new THREE.Group();
    scene.add(root);

    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x2e2874,
      transparent: true,
      opacity: 0.1,
    });
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.28, 48), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.078;
    root.add(shadow);

    let parts: PartEntry[] = [];
    let fabricMats: THREE.MeshStandardMaterial[] = [];
    let pipingMats: THREE.MeshStandardMaterial[] = [];
    const sheenLift = new THREE.Color('#dbe8ef');
    const sheenTarget = new THREE.Color();
    let modelReady = false;
    let targetT = 0;
    let currentT = 0;
    let lastW = 0;
    let lastH = 0;
    let lastDpr = 0;

    function fitCamera(force = false) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const w = Math.round(rect.width || canvas.clientWidth);
      const h = Math.round(rect.height || canvas.clientHeight);
      if (w < 16 || h < 16) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!force && w === lastW && h === lastH && dpr === lastDpr) return;
      lastW = w;
      lastH = h;
      lastDpr = dpr;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      const dist = aspect < 0.72 ? 2.42 : aspect < 1.0 ? 1.96 : aspect < 1.35 ? 1.78 : 1.44;
      camera.position.set(0, aspect < 0.75 ? 0.34 : 0.36, dist);
      camera.lookAt(0, aspect < 0.75 ? 0.08 : 0.18, 0);
    }

    function readScroll() {
      if (!track) return;
      const r = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrollable = Math.max(1, r.height - vh);
      targetT = clamp01(-r.top / scrollable);
    }

    fitCamera(true);
    readScroll();
    const onResize = () => {
      fitCamera();
      readScroll();
    };
    const ro = new ResizeObserver(onResize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', readScroll, { passive: true });

    loadChairGLB()
      .then((src) => {
        if (disposed) return;
        const cloned = cloneAndWireChair(src, CUSHION_SWATCHES[0]);
        parts = cloned.parts;
        fabricMats = cloned.fabricMats;
        pipingMats = cloned.pipingMats;
        root.add(cloned.model);
        applyExplode(parts, 0);
        fitCamera(true);
        modelReady = true;
        setLoaded(true);
      })
      .catch(() => {
        if (!disposed) setError(true);
      });

    let rafId = 0;
    let isInView = true;
    const visObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries.some((entry) => entry.isIntersecting);
        if (isInView) {
          fitCamera();
          readScroll();
        }
      },
      { threshold: 0.01 }
    );
    visObserver.observe(track);

    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop);
      if (!isInView && modelReady) return;

      // Self-heal canvas buffer & camera aspect on every rendered frame if layout changed
      fitCamera();
      if (lastW < 16 || lastH < 16) return;

      if (reducedMotion) currentT = targetT;
      else currentT += (targetT - currentT) * 0.085;

      const t = currentT;
      // 1) Explode -> Smoothly Assemble across Beats 1 & 2 -> Lock Assembled for Beat 3
      const assembleP = clamp01((t - 0.16) / 0.6);
      applyExplode(parts, assembleP);

      // 2) Horizontal glide on tablet/desktop (>= 768px): RIGHT -> CENTER -> LEFT
      const w = lastW;
      const isWide = w >= 768;
      const maxGlide = w >= 1024 ? 0.26 : 0.24;
      let glideX = 0;
      if (isWide) {
        if (t < 0.22) {
          glideX = maxGlide;
        } else if (t < 0.34) {
          glideX = maxGlide * (1 - easeInOutCubic((t - 0.22) / 0.12));
        } else if (t < 0.68) {
          glideX = 0;
        } else if (t < 0.8) {
          glideX = -maxGlide * easeInOutCubic((t - 0.68) / 0.12);
        } else {
          glideX = -maxGlide;
        }
      }
      // On portrait mobile (< 768px), keep the 3D chair softly centered in the upper-middle
      const subtleLift = !isWide ? 0.06 : 0;
      root.position.x = glideX;
      root.position.y = subtleLift;

      // 3) Choreographed 360° scroll rotation across all 4 stages
      const idleFloat = reducedMotion ? 0 : Math.sin(now * 0.0005) * 0.035;
      root.rotation.y = -0.35 + t * (Math.PI * 2 + 0.65) + idleFloat;

      // Smoothly lerp 3D cushion fabric, matched velvet sheen & piping colors
      const colLerp = reducedMotion ? 1 : 0.14;
      sheenTarget.copy(targetFabricColRef.current).lerp(sheenLift, 0.22);
      for (const fm of fabricMats) {
        fm.color.lerp(targetFabricColRef.current, colLerp);
        if ((fm as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) {
          const phys = fm as THREE.MeshPhysicalMaterial;
          if (phys.sheenColor) phys.sheenColor.lerp(sheenTarget, colLerp);
        }
      }
      for (const pm of pipingMats) {
        pm.color.lerp(targetPipingColRef.current, colLerp);
      }

      shadowMat.opacity = 0.06 + 0.1 * assembleP;
      shadow.scale.setScalar(1.24 - 0.24 * assembleP);

      // Throttle React state updates across the 4 Universal Design beats
      const nextBeat: 0 | 1 | 2 | 3 = t < 0.25 ? 0 : t < 0.5 ? 1 : t < 0.75 ? 2 : 3;
      if (nextBeat !== beatRef.current) {
        beatRef.current = nextBeat;
        setBeat(nextBeat);
      }
      if (Math.abs(t - progressRef.current) > 0.01) {
        progressRef.current = t;
        setProgress(t);
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      visObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', readScroll);
      renderer.dispose();
    };
  }, [retryTick]);

  return (
    <section
      ref={trackRef}
      id="explore-3d"
      aria-label="Universal Design Explained — interactive 3D exploded assembly"
      className="relative h-[400svh] bg-[#f5f5fb]"
    >
      <div
        className="sc-stage-surface sticky min-h-[420px] w-full overflow-hidden"
        style={{ top: 'var(--header-h, 102px)', height: 'calc(100svh - var(--header-h, 102px))' }}
      >
        <canvas
          ref={canvasRef}
          className="block h-full w-full touch-pan-y"
          style={{ pointerEvents: 'none' }}
        />

        {/* Minimal thin scroll progress thread at top edge */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-[#2e2874]/10">
          <div
            className="sc-progress-fill h-full transition-[width] duration-75"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>

        {/* Loading state — steady skeleton matching stage layout */}
        {!loaded && !error && (
          <div
            role="status"
            aria-busy="true"
            className="sc-skeleton pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 text-sm font-medium text-[#2e2874]"
          >
            <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#2e2874]/18 border-t-[#2e2874]" />
            <span>Loading interactive 3D view…</span>
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-white/95 px-6 text-center"
          >
            <img
              src="/img/af0.webp"
              alt="Adult Foldable posture seat"
              className="h-40 w-auto object-contain"
            />
            <div>
              <p className="text-[17px] font-semibold text-[#1a1550]">
                Interactive 3D view couldn&rsquo;t load
              </p>
              <p className="mt-1 max-w-[36ch] text-[15px] text-[#524e7e]">
                Check your connection or retry below to inspect the exploded assembly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                sharedGlbPromise = null;
                setError(false);
                setLoaded(false);
                setRetryTick((n) => n + 1);
              }}
              className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#2e2874] px-6 font-medium whitespace-nowrap text-white transition hover:bg-[#3f37a0]"
            >
              Retry 3D view
            </button>
          </div>
        )}

        {/* Universal Design Explained — 4 scroll-choreographed floating glass stages */}
        <div className="pointer-events-none absolute inset-0 mx-auto max-w-[1380px]">
          {/* Beat 0 — Chair exploded on RIGHT, floating Materials & Comfort specs on LEFT */}
          <div
            aria-hidden={beat !== 0}
            className={`absolute inset-0 flex flex-col justify-between px-4 pt-5 pb-6 transition-[opacity,transform] duration-400 sm:px-6 md:justify-center md:px-7 md:py-0 lg:px-8 ${
              beat === 0 ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
            }`}
          >
            <div className="flex h-full flex-col justify-between md:h-auto md:w-full md:max-w-[350px] md:justify-center lg:max-w-[430px]">
              <div className="sc-float-slow mb-2 sm:mb-3.5">
                <span className="sc-num inline-block rounded-[2px] border border-white/65 bg-white/45 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2e2874] shadow-[0_8px_22px_rgba(14,11,43,0.12)] backdrop-blur-md sm:text-[12px]">
                  01 / 04 &middot; Materials &amp; Comfort
                </span>
                <h2 className="mt-1.5 text-[clamp(22px,3.1vw,38px)] font-semibold leading-[1.04] tracking-[-0.03em] text-[#0e0b2b] [text-shadow:0_8px_24px_rgba(14,11,43,0.14)]">
                  Universal Design Explained.
                </h2>
              </div>
              <div className="grid gap-2 sm:gap-3">
                <DesignSpecCard
                  spec={UNIVERSAL_SPECS.bodyMaterial}
                  compact
                  floatClass="sc-float-slow"
                />
                <DesignSpecCard
                  spec={UNIVERSAL_SPECS.cushionMaterial}
                  compact
                  floatClass="sc-float-mid"
                />
                <DesignSpecCard
                  spec={UNIVERSAL_SPECS.breathableDesign}
                  compact
                  floatClass="sc-float-deep"
                />
              </div>
            </div>
          </div>

          {/* Beat 1 — Chair rotating in CENTER, floating Ergonomic Architecture (L) + Biomechanics (R) */}
          <div
            aria-hidden={beat !== 1}
            className={`absolute inset-0 flex flex-col justify-between px-4 pt-5 pb-6 transition-[opacity,transform] duration-400 sm:px-6 md:justify-center md:px-6 md:py-0 lg:px-7 ${
              beat === 1 ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
            }`}
          >
            <div className="self-center text-center md:absolute md:top-6 md:left-1/2 md:-translate-x-1/2">
              <span className="sc-float-slow sc-num inline-block rounded-[2px] border border-white/65 bg-white/45 px-3.5 py-1 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#0e0b2b] ring-1 ring-[#0e0b2b]/10 shadow-[0_14px_32px_rgba(14,11,43,0.14)] backdrop-blur-md backdrop-saturate-150 sm:text-[12px]">
                02 / 04 &middot; Spinal Biomechanics
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 md:flex md:items-center md:justify-between md:gap-6">
              <div className="w-full md:-mt-8 md:max-w-[244px] lg:max-w-[292px] xl:max-w-[310px]">
                <DesignSpecCard spec={UNIVERSAL_SPECS.coreArchitecture} floatClass="sc-float-slow" />
              </div>
              <div className="w-full md:mt-10 md:max-w-[244px] lg:max-w-[292px] xl:max-w-[310px]">
                <DesignSpecCard
                  spec={UNIVERSAL_SPECS.biomechanicalBenefits}
                  floatClass="sc-float-mid"
                />
              </div>
            </div>
          </div>

          {/* Beat 2 — Chair assembling in CENTER, floating Flex 30° Bionic Shell (L) + Validation (R) */}
          <div
            aria-hidden={beat !== 2}
            className={`absolute inset-0 flex flex-col justify-between px-4 pt-5 pb-6 transition-[opacity,transform] duration-400 sm:px-6 md:justify-center md:px-6 md:py-0 lg:px-7 ${
              beat === 2 ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
            }`}
          >
            <div className="self-center text-center md:absolute md:top-6 md:left-1/2 md:-translate-x-1/2">
              <span className="sc-float-mid sc-num inline-block rounded-[2px] border border-white/65 bg-white/45 px-3.5 py-1 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#0e0b2b] ring-1 ring-[#0e0b2b]/10 shadow-[0_14px_32px_rgba(14,11,43,0.14)] backdrop-blur-md backdrop-saturate-150 sm:text-[12px]">
                03 / 04 &middot; Bionic Shell Flex
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 md:flex md:items-center md:justify-between md:gap-6">
              <div className="w-full md:mt-10 md:max-w-[244px] lg:max-w-[292px] xl:max-w-[310px]">
                <DesignSpecCard spec={UNIVERSAL_SPECS.flexMovement} floatClass="sc-float-mid" />
              </div>
              <div className="w-full md:-mt-8 md:max-w-[244px] lg:max-w-[292px] xl:max-w-[310px]">
                <DesignSpecCard spec={UNIVERSAL_SPECS.designValidation} floatClass="sc-float-deep" />
              </div>
            </div>
          </div>

          {/* Beat 3 — Chair locked assembled on LEFT, floating Portability & Compatibility + CTA on RIGHT */}
          <div
            aria-hidden={beat !== 3}
            className={`absolute inset-0 flex flex-col justify-between px-4 pt-5 pb-6 transition-[opacity,transform] duration-400 sm:px-6 md:justify-center md:px-7 md:py-0 lg:px-8 ${
              beat === 3 ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
            }`}
          >
            <div
              className={`flex h-full flex-col justify-between md:ml-auto md:h-auto md:w-full md:max-w-[350px] md:justify-center lg:max-w-[430px] ${
                beat === 3 ? 'pointer-events-auto' : ''
              }`}
            >
              <div className="sc-float-slow mb-2 sm:mb-3.5">
                <span className="sc-num inline-block rounded-[2px] border border-white/65 bg-white/45 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2e2874] shadow-[0_8px_22px_rgba(14,11,43,0.12)] backdrop-blur-md sm:text-[12px]">
                  04 / 04 &middot; Built for Everyday Use
                </span>
                <h2 className="mt-1.5 text-[clamp(22px,2.8vw,34px)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#0e0b2b] [text-shadow:0_8px_24px_rgba(14,11,43,0.14)]">
                  Foldable. Portable. Universal.
                </h2>
              </div>
              <div>
                <div className="grid gap-2 sm:gap-3">
                  <DesignSpecCard
                    spec={UNIVERSAL_SPECS.foldablePortable}
                    compact
                    floatClass="sc-float-slow"
                  />
                  <DesignSpecCard
                    spec={UNIVERSAL_SPECS.weightHandling}
                    compact
                    floatClass="sc-float-mid"
                  />
                  <DesignSpecCard
                    spec={UNIVERSAL_SPECS.universalCompatibility}
                    compact
                    floatClass="sc-float-deep"
                  />
                </div>
                <button
                  type="button"
                  onClick={onNavigateProduct}
                  tabIndex={beat === 3 ? 0 : -1}
                  className="mt-3.5 inline-flex min-h-[44px] items-center justify-center rounded-[3px] bg-[#0e0b2b] px-7 text-[14.5px] font-medium whitespace-nowrap text-white shadow-[0_14px_30px_rgba(14,11,43,0.28)] transition hover:bg-[#2e2874] sm:mt-4 sm:min-h-[46px] sm:text-[15px]"
                >
                  See Adult Foldable
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   2. Product Page Interactive 3D Viewer (#adult-foldable)
      Clean orbit + gentle explode slider (no bloated HUD clutter)
   ========================================================================= */
export function ProductViewer3D({ initialSwatchId }: { initialSwatchId?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [explodeVal, setExplodeVal] = useState(100);
  const defaultSw =
    CUSHION_SWATCHES.find((s) => s.id === initialSwatchId)?.id ?? CUSHION_SWATCHES[0].id;
  const [swatchId, setSwatchId] = useState(defaultSw);
  const initSwatch = CUSHION_SWATCHES.find((s) => s.id === defaultSw) ?? CUSHION_SWATCHES[0];
  const initSwatchRef = useRef(initSwatch);
  const targetPRef = useRef(1);
  const targetFabricColRef = useRef(new THREE.Color(initSwatch.cushionHex));
  const targetPipingColRef = useRef(new THREE.Color(initSwatch.pipingHex));

  useEffect(() => {
    targetPRef.current = explodeVal / 100;
  }, [explodeVal]);

  useEffect(() => {
    const found = CUSHION_SWATCHES.find((s) => s.id === swatchId) ?? CUSHION_SWATCHES[0];
    targetFabricColRef.current.set(found.cushionHex);
    targetPipingColRef.current.set(found.pipingHex);
  }, [swatchId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 20);
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 0.55;
    controls.maxDistance = 2.4;
    controls.target.set(0, 0.19, 0);

    scene.add(new THREE.HemisphereLight(0xf6f8ff, 0xc9c5e6, 1.35));
    const key = new THREE.DirectionalLight(0xfffaf2, 2.0);
    key.position.set(1.2, 1.8, 1.6);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xd7e8f5, 0.95);
    fill.position.set(-1.5, 0.9, 1.2);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0x5a50d6, 1.0);
    rim.position.set(0.0, 1.2, -1.6);
    scene.add(rim);

    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x1a1550,
      transparent: true,
      opacity: 0.14,
    });
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.32, 48), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.078;
    scene.add(shadow);

    const root = new THREE.Group();
    scene.add(root);

    let parts: PartEntry[] = [];
    let fabricMats: THREE.MeshStandardMaterial[] = [];
    let pipingMats: THREE.MeshStandardMaterial[] = [];
    const sheenLift = new THREE.Color('#dbe8ef');
    const sheenTarget = new THREE.Color();
    let currentP = targetPRef.current;
    let lastW = 0;
    let lastH = 0;
    let lastDpr = 0;
    let cameraInitialized = false;

    function syncSize(recenterCamera = false) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const w = Math.round(rect.width || canvas.clientWidth);
      const h = Math.round(rect.height || canvas.clientHeight);
      if (w < 16 || h < 16) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!recenterCamera && w === lastW && h === lastH && dpr === lastDpr) return;
      lastW = w;
      lastH = h;
      lastDpr = dpr;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      if (!cameraInitialized || recenterCamera) {
        cameraInitialized = true;
        const dist = aspect < 0.78 ? 1.56 : 1.18;
        camera.position.set(0.56, 0.4, dist);
        controls.target.set(0, 0.18, 0);
        controls.update();
      }
    }

    syncSize(true);
    const onResize = () => syncSize(false);
    const ro = new ResizeObserver(onResize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('resize', onResize);

    loadChairGLB()
      .then((src) => {
        if (disposed) return;
        const cloned = cloneAndWireChair(src, initSwatchRef.current);
        parts = cloned.parts;
        fabricMats = cloned.fabricMats;
        pipingMats = cloned.pipingMats;
        root.add(cloned.model);
        applyExplode(parts, currentP);
        syncSize(true);
        setLoaded(true);
      })
      .catch(() => {
        if (!disposed) setError(true);
      });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    const loop = () => {
      rafId = requestAnimationFrame(loop);
      syncSize(false);
      if (lastW < 16 || lastH < 16) return;
      currentP += (targetPRef.current - currentP) * 0.12;
      applyExplode(parts, currentP);
      const colLerp = reducedMotion ? 1 : 0.14;
      sheenTarget.copy(targetFabricColRef.current).lerp(sheenLift, 0.22);
      for (const fm of fabricMats) {
        fm.color.lerp(targetFabricColRef.current, colLerp);
        if ((fm as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) {
          const phys = fm as THREE.MeshPhysicalMaterial;
          if (phys.sheenColor) phys.sheenColor.lerp(sheenTarget, colLerp);
        }
      }
      for (const pm of pipingMats) {
        pm.color.lerp(targetPipingColRef.current, colLerp);
      }
      shadowMat.opacity = 0.06 + 0.1 * currentP;
      shadow.scale.setScalar(1.25 - 0.25 * currentP);
      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', onResize);
      controls.dispose();
      renderer.dispose();
    };
  }, [retryTick]);

  return (
    <div className="flex flex-1 flex-col">
      {/* Stage keeps a comfortable minimum height */}
      <div className="sc-stage-surface relative min-h-[360px] flex-1 overflow-hidden rounded-[3px] border border-[#0e0b2b]/10">
        <canvas ref={canvasRef} className="block h-full w-full cursor-grab active:cursor-grabbing" />
        {!loaded && !error && (
          <div
            role="status"
            aria-busy="true"
            className="sc-skeleton pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 text-sm font-medium text-[#2e2874]"
          >
            <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#2e2874]/18 border-t-[#2e2874]" />
            <span>Loading 3D model…</span>
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/95 px-6 text-center"
          >
            <img
              src={initSwatch.refImage}
              alt="Adult Foldable posture seat"
              className="h-36 w-auto object-contain"
            />
            <p className="text-[16px] font-semibold text-[#1a1550]">
              3D preview unavailable right now
            </p>
            <button
              type="button"
              onClick={() => {
                sharedGlbPromise = null;
                setError(false);
                setLoaded(false);
                setRetryTick((n) => n + 1);
              }}
              className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#2e2874] px-5 text-[14px] font-medium whitespace-nowrap text-white transition hover:bg-[#3f37a0]"
            >
              Retry
            </button>
          </div>
        )}
      </div>
      <div className="mx-auto mt-4 w-[min(360px,92%)]">
        <input
          type="range"
          className="sc-range"
          min={0}
          max={100}
          value={explodeVal}
          onChange={(e) => setExplodeVal(Number(e.target.value))}
          aria-label="Assembly slider from exploded to assembled"
          aria-valuetext={`${explodeVal}% assembled`}
        />
        <div className="flex justify-between text-[13px] text-[#5b5788]">
          <span>Exploded</span>
          <span>Assembled</span>
        </div>
      </div>
      <div className="mt-3 flex justify-center">
        <CushionColorStrip activeId={swatchId} onSelect={setSwatchId} compact />
      </div>
    </div>
  );
}
