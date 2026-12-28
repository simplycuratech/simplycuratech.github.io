import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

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

function cloneAndWireChair(src: THREE.Group): { model: THREE.Group; parts: PartEntry[] } {
  const model = src.clone(true);
  const byName: Record<string, THREE.Object3D> = {};
  model.traverse((ch) => {
    if (ch.name) byName[ch.name] = ch;
    if ((ch as THREE.Mesh).isMesh) {
      const mesh = ch as THREE.Mesh;
      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map((m) => {
          const c = m.clone();
          c.side = THREE.DoubleSide;
          return c;
        });
      } else if (mesh.material) {
        const c = mesh.material.clone();
        c.side = THREE.DoubleSide;
        mesh.material = c;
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
  return { model, parts };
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

/* =========================================================================
   1. Home Scroll-Choreographed 3D Showcase
      ZERO cluttered CTA chips/buttons on the canvas.
      As you scroll:
        0% -> 30% : Wide Exploded view, positioned on the RIGHT
       30% -> 68% : Glides to CENTER while rotating 360° showing rear shell
                    & BOTH cutouts strictly below the hinge
       68% -> 100%: Glides smoothly to the LEFT, locking cleanly Assembled
   ========================================================================= */
export function ScrollShowcase3D({ onNavigateProduct }: { onNavigateProduct: () => void }) {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [beat, setBeat] = useState<0 | 1 | 2>(0);
  const beatRef = useRef<0 | 1 | 2>(0);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);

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
    camera.position.set(0.0, 0.34, 1.24);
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
    let modelReady = false;
    let targetT = 0;
    let currentT = 0;

    function fitCamera() {
      if (!canvas) return;
      const w = canvas.clientWidth || 1;
      const h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      const dist = aspect < 0.72 ? 2.28 : aspect < 1.0 ? 1.78 : aspect < 1.35 ? 1.36 : 1.22;
      camera.position.set(0, aspect < 0.75 ? 0.34 : 0.36, dist);
      camera.lookAt(0, aspect < 0.75 ? 0.12 : 0.18, 0);
    }

    function readScroll() {
      if (!track) return;
      const r = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrollable = Math.max(1, r.height - vh);
      targetT = clamp01(-r.top / scrollable);
    }

    fitCamera();
    readScroll();
    window.addEventListener('resize', fitCamera);
    window.addEventListener('scroll', readScroll, { passive: true });

    loadChairGLB()
      .then((src) => {
        if (disposed) return;
        const cloned = cloneAndWireChair(src);
        parts = cloned.parts;
        root.add(cloned.model);
        applyExplode(parts, 0);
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
      },
      { threshold: 0.01 }
    );
    visObserver.observe(track);

    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop);
      if (!isInView && modelReady) return;
      if (reducedMotion) currentT = targetT;
      else currentT += (targetT - currentT) * 0.085;

      const t = currentT;
      // 1) Explode -> Hold -> Smoothly Assemble
      //    t in [0.00, 0.18]: wide exploded (0)
      //    t in [0.18, 0.72]: smoothly assemble from 0 -> 1
      //    t in [0.72, 1.00]: locked assembled (1)
      const assembleP = clamp01((t - 0.18) / 0.54);
      applyExplode(parts, assembleP);

      // 2) Horizontal glide across screen: RIGHT (+0.23) -> CENTER (0) -> LEFT (-0.23)
      //    On narrow portrait screens keep horizontally centered so nothing crops!
      const isWide = (canvas.clientWidth || 0) >= 920;
      const glideX = isWide ? Math.cos(t * Math.PI) * 0.25 : 0;
      const subtleLift = !isWide ? (t < 0.5 ? 0.06 : 0.02) : 0;
      root.position.x = glideX;
      root.position.y = subtleLift;

      // 3) Choreographed 360° scroll rotation (starts slight 3/4, spins smoothly around rear hinge, lands at crisp hero 3/4)
      const idleFloat = reducedMotion ? 0 : Math.sin(now * 0.0005) * 0.035;
      root.rotation.y = -0.35 + t * (Math.PI * 2 + 0.65) + idleFloat;

      shadowMat.opacity = 0.06 + 0.1 * assembleP;
      shadow.scale.setScalar(1.24 - 0.24 * assembleP);

      // Throttle React state updates to avoid unnecessary rerenders
      const nextBeat: 0 | 1 | 2 = t < 0.32 ? 0 : t < 0.68 ? 1 : 2;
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
      visObserver.disconnect();
      window.removeEventListener('resize', fitCamera);
      window.removeEventListener('scroll', readScroll);
      renderer.dispose();
    };
  }, []);

  return (
    <section
      ref={trackRef}
      id="explore-3d"
      aria-label="Ultra Flex scroll-choreographed 3D assembly"
      className="relative h-[320svh] bg-[#f5f5fb]"
    >
      <div
        className="sc-stage-surface sticky w-full overflow-hidden"
        style={{ top: 'var(--header-h, 102px)', height: 'calc(100svh - var(--header-h, 102px))' }}
      >
        {/* Soft background ambient ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[min(540px,90vw)] w-[min(540px,90vw)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#2e2874]/10"
        />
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

        {/* Loading state */}
        {!loaded && !error && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/85 text-sm tracking-wide text-[#2e2874]">
            Loading Ultra Flex 3D…
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/95 text-sm text-[#1a1550]">
            Could not load 3D model.
          </div>
        )}

        {/* Calm editorial narrative beats — sit opposite the gliding chair, zero floating buttons/chips */}
        <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1320px] flex-col justify-end px-5 pb-8 md:justify-center md:px-10 md:pb-0">
          {/* Beat 0 — Chair on RIGHT, text on LEFT */}
          <div
            className={`max-w-[380px] transition-[opacity,transform] duration-500 ${
              beat === 0
                ? 'translate-y-0 opacity-100'
                : 'pointer-events-none absolute translate-y-4 opacity-0'
            }`}
          >
            <span className="mb-3 inline-block h-1 w-10 rounded-full bg-[#fdb913]" />
            <h2 className="text-[clamp(28px,3.8vw,46px)] font-medium leading-[1.06] tracking-[-0.025em] text-[#1a1550]">
              Nine precision parts.
            </h2>
            <p className="mt-3 text-[16px] font-normal leading-relaxed text-[#524e7e] md:text-[18px]">
              Smooth injection-molded PP shells paired with five contoured corduroy pads and stainless steel hinge pins.
            </p>
          </div>

          {/* Beat 1 — Chair rotating in CENTER, subtle caption low-left */}
          <div
            className={`max-w-[340px] self-start rounded-xl border border-[#2e2874]/10 bg-white/88 px-4 py-3 shadow-[0_8px_24px_rgba(46,40,116,0.08)] backdrop-blur-md transition-[opacity,transform] duration-500 md:mt-auto md:mb-10 ${
              beat === 1
                ? 'translate-y-0 opacity-100'
                : 'pointer-events-none absolute translate-y-4 opacity-0'
            }`}
          >
            <h2 className="text-[clamp(22px,2.4vw,30px)] font-medium leading-[1.1] tracking-[-0.02em] text-[#1a1550]">
              Built around a dual-slot hinge.
            </h2>
            <p className="mt-1.5 text-[14px] font-normal leading-snug text-[#524e7e] md:text-[15px]">
              Solid backrest bridge above. Both ventilation cutouts below the hinge line.
            </p>
          </div>

          {/* Beat 2 — Chair settled on LEFT, text + single link on RIGHT */}
          <div
            className={`max-w-[380px] md:ml-auto transition-[opacity,transform] duration-500 ${
              beat === 2
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : 'pointer-events-none absolute translate-y-4 opacity-0'
            }`}
          >
            <span className="mb-3 inline-block h-1 w-10 rounded-full bg-[#fdb913]" />
            <h2 className="text-[clamp(28px,3.8vw,46px)] font-medium leading-[1.06] tracking-[-0.025em] text-[#1a1550]">
              Locked in one motion.
            </h2>
            <p className="mt-3 text-[16px] font-normal leading-relaxed text-[#524e7e] md:text-[18px]">
              No tools. No straps. No batteries. Unfold on chairs, sofas, floors, or car seats.
            </p>
            <button
              type="button"
              onClick={onNavigateProduct}
              className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-md bg-[#2e2874] px-7 font-medium whitespace-nowrap text-white shadow-[0_8px_20px_rgba(46,40,116,0.18)] transition hover:bg-[#3f37a0]"
            >
              See Adult Foldable
            </button>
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
export function ProductViewer3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [explodeVal, setExplodeVal] = useState(100);
  const targetPRef = useRef(1);

  useEffect(() => {
    targetPRef.current = explodeVal / 100;
  }, [explodeVal]);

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
    let currentP = targetPRef.current;

    function fit() {
      if (!canvas) return;
      const w = canvas.clientWidth || 1;
      const h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      const dist = aspect < 0.78 ? 1.56 : 1.18;
      camera.position.set(0.56, 0.4, dist);
      controls.target.set(0, 0.18, 0);
      controls.update();
    }

    fit();
    window.addEventListener('resize', fit);

    loadChairGLB().then((src) => {
      if (disposed) return;
      const cloned = cloneAndWireChair(src);
      parts = cloned.parts;
      root.add(cloned.model);
      applyExplode(parts, currentP);
      fit();
      setLoaded(true);
    });

    let rafId = 0;
    const loop = () => {
      rafId = requestAnimationFrame(loop);
      currentP += (targetPRef.current - currentP) * 0.12;
      applyExplode(parts, currentP);
      shadowMat.opacity = 0.06 + 0.1 * currentP;
      shadow.scale.setScalar(1.25 - 0.25 * currentP);
      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', fit);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="flex flex-1 flex-col">
      {/* Stage keeps a comfortable minimum height */}
      <div className="sc-stage-surface relative min-h-[360px] flex-1 overflow-hidden rounded-xl">
        <canvas ref={canvasRef} className="block h-full w-full cursor-grab active:cursor-grabbing" />
        {!loaded && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-[#5b5788]">
            Loading 3D model…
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
        />
        <div className="flex justify-between text-[13px] text-[#5b5788]">
          <span>Exploded</span>
          <span>Assembled</span>
        </div>
      </div>
    </div>
  );
}
