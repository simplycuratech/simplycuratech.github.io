import { useId } from 'react';
import type { PlaceName } from '@/data/siteData';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function lerpHex(hexA: string, hexB: string, t: number) {
  const c = clamp01(t);
  const a = [1, 3, 5].map((i) => parseInt(hexA.slice(i, i + 2), 16));
  const b = [1, 3, 5].map((i) => parseInt(hexB.slice(i, i + 2), 16));
  return `rgb(${Math.round(lerp(a[0], b[0], c))}, ${Math.round(lerp(a[1], b[1], c))}, ${Math.round(lerp(a[2], b[2], c))})`;
}

export function PersonSvg({ t, marks = false }: { t: number; marks?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const u = clamp01(t);
  const slouch = 1 - u;
  const p = (a: [number, number], b: [number, number]): [number, number] => [
    lerp(a[0], b[0], u),
    lerp(a[1], b[1], u),
  ];
  const s = (a: [number, number]) => a.map((n) => n.toFixed(1)).join(' ');

  // Anatomical landmarks: slouched (posterior pelvic tilt, C-spine, forward head) -> supported S-curve
  const hip = p([258, 344], [218, 336]);
  const c1 = p([152, 314], [242, 276]);
  const c2 = p([174, 212], [202, 224]);
  const sh = p([254, 198], [216, 178]);
  const nk = p([288, 178], [220, 152]);
  const headPos = p([316, 146], [228, 102]);
  const headTiltDeg = lerp(24, 0, u);
  const kn = p([394, 348], [392, 338]);
  const ankle: [number, number] = [398, 456];
  const el = p([312, 286], [250, 268]);
  const wrist = p([384, 262], [352, 256]);
  const eyeWorld: [number, number] = [
    headPos[0] + Math.cos((headTiltDeg * Math.PI) / 180) * 26,
    headPos[1] + Math.sin((headTiltDeg * Math.PI) / 180) * 26 - 4,
  ];
  const laptopScreenCenter: [number, number] = [482, lerp(218, 196, u)];

  // Cubic Bezier spine & 14 shaded vertebrae with compressed lumbar/cervical stress tints
  const spinePath = `M${s(hip)} C${s(c1)} ${s(c2)} ${s(sh)}`;
  const vertebrae = Array.from({ length: 14 }, (_, i) => {
    const f = i / 13;
    const inv = 1 - f;
    const x =
      inv ** 3 * hip[0] + 3 * inv ** 2 * f * c1[0] + 3 * inv * f ** 2 * c2[0] + f ** 3 * sh[0];
    const y =
      inv ** 3 * hip[1] + 3 * inv ** 2 * f * c1[1] + 3 * inv * f ** 2 * c2[1] + f ** 3 * sh[1];
    const dx =
      3 * inv ** 2 * (c1[0] - hip[0]) +
      6 * inv * f * (c2[0] - c1[0]) +
      3 * f ** 2 * (sh[0] - c2[0]);
    const dy =
      3 * inv ** 2 * (c1[1] - hip[1]) +
      6 * inv * f * (c2[1] - c1[1]) +
      3 * f ** 2 * (sh[1] - c2[1]);
    const rot = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    const isLumbar = i >= 1 && i <= 5;
    const isCervical = i >= 11;
    const stress = slouch * (isLumbar ? 1 : isCervical ? 0.78 : 0.25);
    const fill = lerpHex('#fdb913', '#c8500a', stress);
    const w = lerp(17.5, 11.5, f);
    const h = lerp(6.8, 5.2, f);
    return { x, y, rot, w, h, fill, isLumbar, stress };
  });

  // Back-problem hotspots (lumbar L4-L5 compression + upper-back/neck strain)
  const lumbarSpot: [number, number] = [vertebrae[3].x, vertebrae[3].y];
  const neckSpot: [number, number] = [nk[0], nk[1] + 8];

  const markPoints: Array<[number, number]> = [
    [186, 232],
    [306, 332],
    [396, 326],
    [418, 464],
    [214, 178],
    [252, 268],
    [228, 96],
  ];

  // Dynamic torso shell width contour wrapping the curved spine naturally
  const backOffset = (x: number, y: number, nx: number, ny: number, dist: number): [number, number] => [
    x + nx * dist,
    y + ny * dist,
  ];
  const hipBack = backOffset(hip[0], hip[1], -0.82, 0.35, 30);
  const midBack = backOffset(
    (c1[0] + c2[0]) / 2,
    (c1[1] + c2[1]) / 2,
    lerp(-0.98, -0.86, u),
    lerp(0.05, 0.14, u),
    lerp(36, 30, u)
  );
  const shBack = backOffset(sh[0], sh[1], -0.86, -0.22, 28);
  const chestTop: [number, number] = [sh[0] + 24, sh[1] - 4];
  const bellyMid = p([290, 294], [254, 276]);
  const hipFront: [number, number] = [hip[0] + 34, hip[1] + 24];

  const torsoPath = [
    `M ${s(hipBack)}`,
    `Q ${s(midBack)} ${s(shBack)}`,
    `L ${s(chestTop)}`,
    `Q ${s(bellyMid)} ${s(hipFront)}`,
    `Q ${s([hip[0] + 4, hip[1] + 32])} ${s(hipBack)}`,
    'Z',
  ].join(' ');

  return (
    <svg
      viewBox="56 30 508 480"
      className="block h-auto w-full select-none"
      role="img"
      aria-label={`3D-shaded side profile of a person sitting, ${
        u > 0.6
          ? 'back supported in a neutral S-curve on a SimplyCura seat'
          : u < 0.35
            ? 'slouched with lumbar disc compression and forward head strain'
            : 'transitioning from slouched to supported posture'
      }`}
    >
      <defs>
        {/* 3D Volumetric Shaders (multi-stop specular lighting + ambient occlusion) */}
        <radialGradient id={`${uid}-floorAo`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0e0b2b" stopOpacity="0.22" />
          <stop offset="55%" stopColor="#2e2874" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#2e2874" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`${uid}-chairMetal`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9496ba" />
          <stop offset="32%" stopColor="#e8e8f5" />
          <stop offset="56%" stopColor="#ffffff" />
          <stop offset="78%" stopColor="#aeb0d0" />
          <stop offset="100%" stopColor="#75779e" />
        </linearGradient>

        <linearGradient id={`${uid}-chairPad`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e4e4f4" />
          <stop offset="48%" stopColor="#c4c6e3" />
          <stop offset="100%" stopColor="#9699c2" />
        </linearGradient>

        <linearGradient id={`${uid}-chairRim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#9b9ec4" stopOpacity="0.3" />
        </linearGradient>

        <linearGradient id={`${uid}-shellWhite`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#ebebf6" />
          <stop offset="100%" stopColor="#c5c7df" />
        </linearGradient>

        <linearGradient id={`${uid}-seatCushion`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffcf54" />
          <stop offset="52%" stopColor="#fdb913" />
          <stop offset="100%" stopColor="#c88300" />
        </linearGradient>

        <linearGradient id={`${uid}-deskTop`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8f8fd" />
          <stop offset="45%" stopColor="#dadbed" />
          <stop offset="100%" stopColor="#a8abd0" />
        </linearGradient>

        <linearGradient id={`${uid}-laptopLid`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3c3496" />
          <stop offset="45%" stopColor="#1e1955" />
          <stop offset="100%" stopColor="#0e0b2b" />
        </linearGradient>

        <linearGradient id={`${uid}-screenGlow`} x1="1" y1="0.5" x2="0" y2="0.5">
          <stop offset="0%" stopColor="#8fa0ff" stopOpacity="0.28" />
          <stop offset="58%" stopColor="#c7ceff" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={`${uid}-torso`} x1="0.1" y1="0" x2="0.95" y2="0.85">
          <stop offset="0%" stopColor="#5c53c4" />
          <stop offset="32%" stopColor="#37308a" />
          <stop offset="76%" stopColor="#231e5f" />
          <stop offset="100%" stopColor="#130f38" />
        </linearGradient>

        <linearGradient id={`${uid}-trouser`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#4f46ab" />
          <stop offset="45%" stopColor="#2f2973" />
          <stop offset="100%" stopColor="#171341" />
        </linearGradient>

        <radialGradient id={`${uid}-skin3d`} cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#8c84e8" />
          <stop offset="42%" stopColor="#5c52c4" />
          <stop offset="82%" stopColor="#362f85" />
          <stop offset="100%" stopColor="#201b57" />
        </radialGradient>

        <radialGradient id={`${uid}-spineWindow`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#0e0b2b" stopOpacity="0.72" />
          <stop offset="75%" stopColor="#1c1750" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#1c1750" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`${uid}-stressGlow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e86214" stopOpacity="0.75" />
          <stop offset="48%" stopColor="#fdb913" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#fdb913" stopOpacity="0" />
        </radialGradient>

        <filter id={`${uid}-softShadow`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0e0b2b" floodOpacity="0.16" />
        </filter>
        <filter id={`${uid}-discGlow`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Subtle architectural floor shadow & desk ambient occlusion */}
      <ellipse cx="298" cy="489" rx="224" ry="18" fill={`url(#${uid}-floorAo)`} />

      {/* 3D Ergonomic Office Chair (behind character) */}
      <g filter={`url(#${uid}-softShadow)`}>
        {/* Pneumatic column & brushed 5-star base */}
        <rect x="243" y="384" width="22" height="78" rx="3" fill={`url(#${uid}-chairMetal)`} />
        <path
          d="M 254 452 L 166 476 M 254 452 L 342 476 M 254 456 V 476"
          stroke={`url(#${uid}-chairMetal)`}
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Caster wheels */}
        <circle cx="166" cy="481" r="8" fill="#1b174b" />
        <circle cx="254" cy="481" r="8" fill="#1b174b" />
        <circle cx="342" cy="481" r="8" fill="#1b174b" />
        <circle cx="164" cy="479" r="2.6" fill="#9ea0c6" />
        <circle cx="252" cy="479" r="2.6" fill="#9ea0c6" />
        <circle cx="340" cy="479" r="2.6" fill="#9ea0c6" />

        {/* Backrest shell & padded cushion */}
        <path
          d="M 114 156 C 102 254, 114 344, 136 382 L 154 374 C 134 338, 124 252, 134 156 Z"
          fill={`url(#${uid}-chairPad)`}
          stroke={`url(#${uid}-chairRim)`}
          strokeWidth="1.4"
        />
        {/* Seat pan with rounded waterfall edge */}
        <rect
          x="128"
          y="366"
          width="244"
          height="26"
          rx="12"
          fill={`url(#${uid}-chairPad)`}
          stroke={`url(#${uid}-chairRim)`}
          strokeWidth="1.2"
        />
        <path
          d="M 140 370 H 358"
          stroke="#ffffff"
          strokeOpacity="0.6"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      {/* 3D SimplyCura Bionic Shell Posture Seat (fades & cradles smoothly as t -> 1) */}
      <g opacity={Number(u.toFixed(3))} filter={`url(#${uid}-softShadow)`}>
        <path
          d="M 154 202 C 142 272, 152 332, 174 362 H 328 C 334 362, 338 352, 330 348 H 188 C 166 318, 158 268, 168 202 Z"
          fill={`url(#${uid}-shellWhite)`}
          stroke="#2e2874"
          strokeOpacity="0.28"
          strokeWidth="1.2"
        />
        {/* Molded amber/teal-lit inner lumbar cushion */}
        <path
          d="M 164 224 C 156 266, 160 302, 174 328 C 184 324, 186 294, 180 264 C 176 244, 174 228, 164 224 Z"
          fill={`url(#${uid}-seatCushion)`}
        />
        <path
          d="M 188 350 C 228 342, 274 342, 314 349 C 314 356, 304 360, 290 360 H 196 C 188 360, 185 354, 188 350 Z"
          fill={`url(#${uid}-seatCushion)`}
        />
      </g>

      {/* Modern Desk & Laptop with glowing screen */}
      <g filter={`url(#${uid}-softShadow)`}>
        {/* Desk leg & subtle side rail */}
        <rect x="516" y="256" width="15" height="224" rx="2" fill={`url(#${uid}-chairMetal)`} />
        <rect x="502" y="476" width="44" height="7" rx="3" fill="#2e2874" />
        {/* Beveled desktop */}
        <rect
          x="370"
          y="246"
          width="178"
          height="14"
          rx="3"
          fill={`url(#${uid}-deskTop)`}
          stroke="#2e2874"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
        {/* Laptop body + stand riser (rises slightly visually or sits crisp) */}
        <path
          d="M 412 246 H 474 L 478 240 H 416 Z"
          fill="#2e2874"
        />
        <path
          d="M 472 242 L 496 154 C 498 148, 504 148, 505 154 L 481 242 Z"
          fill={`url(#${uid}-laptopLid)`}
        />
        <line
          x1="471"
          y1="238"
          x2="494"
          y2="156"
          stroke="#b8c4ff"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>

      {/* Subtle volumetric screen-light cone shining toward user's eyes */}
      <polygon
        points={`472,236 494,158 ${eyeWorld[0].toFixed(1)},${(eyeWorld[1] + 24).toFixed(1)} ${eyeWorld[0].toFixed(1)},${(eyeWorld[1] - 18).toFixed(1)}`}
        fill={`url(#${uid}-screenGlow)`}
      />

      {/* Gaze sightline from eye toward laptop screen */}
      <line
        x1={eyeWorld[0].toFixed(1)}
        y1={eyeWorld[1].toFixed(1)}
        x2={laptopScreenCenter[0].toFixed(1)}
        y2={laptopScreenCenter[1].toFixed(1)}
        stroke={lerpHex('#c8500a', '#2e2874', u)}
        strokeOpacity="0.34"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />

      {/* Back Leg & Modern 3D Sneaker */}
      <g>
        <path
          d={`M ${s([hip[0] + 6, hip[1] + 8])} L ${s([kn[0] + 8, kn[1] + 4])} L ${ankle[0] + 6} ${ankle[1]}`}
          fill="none"
          stroke="#191447"
          strokeWidth="36"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Main foreground leg with volumetric trouser shading */}
        <path
          d={`M ${s(hip)} L ${s(kn)} L ${ankle[0]} ${ankle[1]}`}
          fill="none"
          stroke={`url(#${uid}-trouser)`}
          strokeWidth="40"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Subtle knee highlight rim */}
        <path
          d={`M ${s([hip[0] + 18, hip[1] - 10])} L ${s([kn[0] - 8, kn[1] - 12])}`}
          fill="none"
          stroke="#7e76d9"
          strokeOpacity="0.28"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* 3D sculpted sneaker */}
        <path
          d={`M ${ankle[0] - 18} ${ankle[1] + 6} C ${ankle[0] - 18} ${ankle[1] - 6}, ${ankle[0] + 16} ${ankle[1] - 4}, ${ankle[0] + 44} ${ankle[1] + 12} C ${ankle[0] + 50} ${ankle[1] + 16}, ${ankle[0] + 48} ${ankle[1] + 24}, ${ankle[0] + 40} ${ankle[1] + 24} H ${ankle[0] - 14} C ${ankle[0] - 18} ${ankle[1] + 24}, ${ankle[0] - 20} ${ankle[1] + 16}, ${ankle[0] - 18} ${ankle[1] + 6} Z`}
          fill="#0e0b2b"
        />
        <path
          d={`M ${ankle[0] - 16} ${ankle[1] + 20} H ${ankle[0] + 44}`}
          stroke="#e8e8f5"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d={`M ${ankle[0] + 2} ${ankle[1] + 7} L ${ankle[0] + 18} ${ankle[1] + 12}`}
          stroke="#fdb913"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>

      {/* Anatomically contoured 3D-shaded Torso */}
      <path d={torsoPath} fill={`url(#${uid}-torso)`} />
      {/* Shirt collar rim highlight */}
      <path
        d={`M ${s([sh[0] - 14, sh[1] - 4])} Q ${s([sh[0] + 8, sh[1] + 12])} ${s([sh[0] + 26, sh[1] - 2])}`}
        fill="none"
        stroke="#8d85eb"
        strokeOpacity="0.45"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Specular shoulder rim */}
      <path
        d={`M ${s([shBack[0] + 6, shBack[1] + 12])} Q ${s([midBack[0] + 10, midBack[1]])} ${s([hipBack[0] + 10, hipBack[1] - 18])}`}
        fill="none"
        stroke="#8d85eb"
        strokeOpacity="0.22"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Translucent X-Ray Spinal Window */}
      <path
        d={spinePath}
        fill="none"
        stroke={`url(#${uid}-spineWindow)`}
        strokeWidth="36"
        strokeLinecap="round"
      />

      {/* Lumbar & Cervical Stress Halos (visible when slouched -> dissolves cleanly when supported!) */}
      {slouch > 0.08 && !marks && (
        <g opacity={Number((slouch * 0.95).toFixed(2))}>
          <circle
            cx={lumbarSpot[0].toFixed(1)}
            cy={lumbarSpot[1].toFixed(1)}
            r={(22 + slouch * 12).toFixed(1)}
            fill={`url(#${uid}-stressGlow)`}
          />
          <circle
            cx={lumbarSpot[0].toFixed(1)}
            cy={lumbarSpot[1].toFixed(1)}
            r={(14 + slouch * 10).toFixed(1)}
            fill="none"
            stroke="#d96514"
            strokeOpacity="0.55"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
          <circle
            cx={neckSpot[0].toFixed(1)}
            cy={neckSpot[1].toFixed(1)}
            r={(15 + slouch * 7).toFixed(1)}
            fill={`url(#${uid}-stressGlow)`}
          />
        </g>
      )}

      {/* Subtle Spinal Nerve / Axis Line + 14 Individual 3D-shaded Vertebrae */}
      <path
        d={spinePath}
        fill="none"
        stroke={lerpHex('#e06919', '#fdb913', u)}
        strokeWidth="2.4"
        strokeOpacity="0.72"
      />
      <g filter={slouch > 0.35 && !marks ? `url(#${uid}-discGlow)` : undefined}>
        {vertebrae.map((v, i) => (
          <rect
            key={i}
            x={(-v.w / 2).toFixed(1)}
            y={(-v.h / 2).toFixed(1)}
            width={v.w.toFixed(1)}
            height={v.h.toFixed(1)}
            rx="2"
            fill={v.fill}
            stroke="#0e0b2b"
            strokeOpacity="0.28"
            strokeWidth="0.7"
            transform={`translate(${v.x.toFixed(1)} ${v.y.toFixed(1)}) rotate(${v.rot.toFixed(1)})`}
          />
        ))}
      </g>

      {/* Neck & Sculpted 3D Side-Profile Head */}
      <path
        d={`M ${s(sh)} L ${s(nk)}`}
        stroke={`url(#${uid}-skin3d)`}
        strokeWidth="26"
        strokeLinecap="round"
      />
      <g
        transform={`translate(${headPos[0].toFixed(1)} ${headPos[1].toFixed(1)}) rotate(${headTiltDeg.toFixed(2)})`}
        filter={`url(#${uid}-softShadow)`}
      >
        <path
          d="
            M -16 30
            C -30 22, -38 0, -34 -20
            C -30 -40, -10 -52, 10 -48
            C 26 -46, 36 -34, 36 -20
            C 36 -15, 36 -12, 38 -8
            L 44 2
            C 44 6, 41 8, 36 8
            L 35 12
            C 38 14, 36 17, 33 19
            C 35 22, 33 25, 30 27
            C 29 33, 22 36, 12 36
            C 4 36, -6 34, -16 30 Z
          "
          fill={`url(#${uid}-skin3d)`}
        />
        {/* Sculpted hair cap with sheen */}
        <path
          d="
            M -32 -4
            C -38 -18, -36 -36, -24 -46
            C -10 -56, 12 -56, 26 -46
            C 34 -40, 36 -32, 35 -26
            C 26 -30, 14 -30, 4 -24
            C -6 -18, -12 -10, -16 -2
            C -19 2, -22 4, -24 0
            C -26 -6, -29 -8, -32 -4 Z
          "
          fill="#0e0b2b"
        />
        <path
          d="M -22 -38 C -8 -48, 12 -48, 22 -39"
          fill="none"
          stroke="#6a62cf"
          strokeOpacity="0.45"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Ear */}
        <path
          d="M -12 -4 C -19 -5, -20 8, -12 10 C -8 11, -7 4, -9 0"
          fill="#433b9e"
          stroke="#0e0b2b"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        {/* Eye & brow */}
        <path
          d="M 19 -13 Q 25 -16 31 -13"
          fill="none"
          stroke="#0e0b2b"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse cx="26" cy="-7" rx="3.4" ry="2.1" fill="#ffffff" />
        <circle cx="27.6" cy="-7" r="1.5" fill="#0e0b2b" />
      </g>

      {/* 3D-shaded Foreground Arm, Sleeve, Wrist & Hand on Keyboard */}
      <g>
        <path
          d={`M ${s([sh[0] + 6, sh[1] + 14])} L ${s(el)}`}
          fill="none"
          stroke="#463eb0"
          strokeWidth="26"
          strokeLinecap="round"
        />
        <path
          d={`M ${s(el)} L ${s(wrist)}`}
          fill="none"
          stroke={`url(#${uid}-skin3d)`}
          strokeWidth="20"
          strokeLinecap="round"
        />
        {/* Subtle arm rim highlight */}
        <path
          d={`M ${s([el[0] + 4, el[1] - 7])} L ${s([wrist[0] - 4, wrist[1] - 7])}`}
          fill="none"
          stroke="#9d96f0"
          strokeOpacity="0.38"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Hand resting on keyboard */}
        <path
          d={`M ${wrist[0] - 4} ${wrist[1] - 8} C ${wrist[0] + 10} ${wrist[1] - 10}, ${wrist[0] + 24} ${wrist[1] - 4}, ${wrist[0] + 26} ${wrist[1] + 4} C ${wrist[0] + 20} ${wrist[1] + 8}, ${wrist[0] + 4} ${wrist[1] + 8}, ${wrist[0] - 6} ${wrist[1] + 5} Z`}
          fill="#5c52c4"
        />
      </g>

      {/* Live Anatomical Callout Tags explaining real back problems (homepage #move only) */}
      {!marks && slouch > 0.55 && (
        <g opacity={Number(((slouch - 0.55) / 0.45).toFixed(2))}>
          {/* Lumbar disc compression callout */}
          <line
            x1={(lumbarSpot[0] - 14).toFixed(1)}
            y1={lumbarSpot[1].toFixed(1)}
            x2="112"
            y2="292"
            stroke="#c8500a"
            strokeWidth="1.2"
          />
          <rect x="64" y="274" width="98" height="24" rx="2" fill="#0e0b2b" stroke="#fdb913" strokeOpacity="0.65" strokeWidth="1" />
          <text
            x="113"
            y="290"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="600"
            fill="#fdb913"
          >
            L4–L5 pressure
          </text>
          {/* Cervical forward-head callout */}
          <line
            x1={(neckSpot[0] - 10).toFixed(1)}
            y1={neckSpot[1].toFixed(1)}
            x2="144"
            y2="120"
            stroke="#c8500a"
            strokeWidth="1.2"
          />
          <rect x="64" y="102" width="102" height="24" rx="2" fill="#0e0b2b" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1" />
          <text
            x="115"
            y="118"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="600"
            fill="#ffffff"
          >
            Neck disc strain
          </text>
        </g>
      )}
      {!marks && u > 0.6 && (
        <g opacity={Number(((u - 0.6) / 0.4).toFixed(2))}>
          <line
            x1={(lumbarSpot[0] - 10).toFixed(1)}
            y1={lumbarSpot[1].toFixed(1)}
            x2="120"
            y2="286"
            stroke="#2e2874"
            strokeOpacity="0.6"
            strokeWidth="1.2"
          />
          <rect
            x="64"
            y="270"
            width="106"
            height="24"
            rx="2"
            fill="#ffffff"
            stroke="#fdb913"
            strokeWidth="1.4"
          />
          <text
            x="117"
            y="286"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#0e0b2b"
          >
            Neutral S-curve
          </text>
        </g>
      )}

      {/* Numbered 1–7 markers on #science */}
      {marks &&
        markPoints.map((q, i) => (
          <g key={i} filter={`url(#${uid}-softShadow)`}>
            <circle cx={q[0]} cy={q[1]} r="15" fill={`url(#${uid}-seatCushion)`} stroke="#0e0b2b" strokeOpacity="0.22" strokeWidth="1" />
            <text
              x={q[0]}
              y={q[1] + 5.5}
              textAnchor="middle"
              fontSize="15"
              fontWeight="700"
              fill="#0e0b2b"
              style={{ fontVariantNumeric: 'slashed-zero tabular-nums' }}
            >
              {i + 1}
            </text>
          </g>
        ))}
    </svg>
  );
}

export function NeckSvg({ angle, weight }: { angle: number; weight: number }) {
  return (
    <svg
      viewBox="0 0 500 440"
      className="block h-auto w-full"
      role="img"
      aria-label={`Head tilted ${angle} degrees, about ${weight} kilograms of load`}
    >
      <path d="M120 440Q120 320 210 300H270Q350 320 350 440z" fill="#2e2874" />
      <g transform={`rotate(${angle} 236 290)`}>
        <path d="M236 310V200" stroke="#554db8" strokeWidth="56" strokeLinecap="round" />
        <path
          d="M168 140Q168 60 244 60T322 138L336 168Q338 178 322 178V204Q320 222 296 222H232Q168 214 168 140z"
          fill="#554db8"
        />
        <g fill="#fdb913">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} x="206" y={204 + i * 15} width="26" height="10" rx="4" />
          ))}
        </g>
      </g>
      {angle > 0 && (
        <g transform={`translate(${330 + angle * 0.6} ${250 + angle * 0.6})`}>
          <rect width="54" height="92" rx="9" fill="#2e2874" transform="rotate(18)" />
        </g>
      )}
      <path
        d={`M60 ${420 - weight * 13}V420`}
        stroke="#fdb913"
        strokeWidth="26"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PedalSvg({ angle, turns }: { angle: number; turns: number }) {
  const uid = useId().replace(/:/g, '');
  const rad = (angle * Math.PI) / 180;
  const x = Math.cos(rad) * 64;
  const y = Math.sin(rad) * 64;
  const ringRatio = Math.min(1, turns / 20);
  const footRX = 260 + x;
  const footRY = 262 + y;
  const footLX = 260 - x;
  const footLY = 262 - y;

  return (
    <svg
      viewBox="0 0 520 420"
      className="block h-auto w-full select-none"
      role="img"
      aria-label={`3D-shaded smart under-desk pedal showing ${turns} completed turns`}
    >
      <defs>
        <radialGradient id={`${uid}-floor`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0e0b2b" stopOpacity="0.24" />
          <stop offset="60%" stopColor="#2e2874" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#2e2874" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-desk`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8f8fd" />
          <stop offset="50%" stopColor="#d5d7eb" />
          <stop offset="100%" stopColor="#9fa2c7" />
        </linearGradient>
        <linearGradient id={`${uid}-housing`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#463eb0" />
          <stop offset="45%" stopColor="#221c60" />
          <stop offset="100%" stopColor="#0e0b2b" />
        </linearGradient>
        <radialGradient id={`${uid}-flywheel`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#ececf7" />
          <stop offset="100%" stopColor="#c6c8e0" />
        </radialGradient>
        <linearGradient id={`${uid}-metal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d9daf0" />
          <stop offset="48%" stopColor="#7e80a8" />
          <stop offset="100%" stopColor="#2d295c" />
        </linearGradient>
        <linearGradient id={`${uid}-amber`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffcf54" />
          <stop offset="55%" stopColor="#fdb913" />
          <stop offset="100%" stopColor="#c88300" />
        </linearGradient>
        <filter id={`${uid}-shadow`} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0e0b2b" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Beveled Desk Underside & Leg */}
      <rect x="20" y="54" width="480" height="18" rx="4" fill={`url(#${uid}-desk)`} stroke="#2e2874" strokeOpacity="0.14" />
      <rect x="462" y="72" width="16" height="318" rx="2" fill={`url(#${uid}-metal)`} />
      <rect x="448" y="388" width="44" height="7" rx="3" fill="#0e0b2b" />

      {/* Floor contact AO shadow */}
      <ellipse cx="260" cy="393" rx="196" ry="18" fill={`url(#${uid}-floor)`} />

      {/* 3D Stabilizer Base & A-Frame Chassis */}
      <g filter={`url(#${uid}-shadow)`}>
        <rect x="118" y="370" width="284" height="20" rx="10" fill={`url(#${uid}-housing)`} />
        {/* Rubber non-slip floor feet */}
        <rect x="128" y="386" width="38" height="7" rx="3" fill="#0e0b2b" />
        <rect x="354" y="386" width="38" height="7" rx="3" fill="#0e0b2b" />

        {/* Back crank arm & far pedal (depth layered behind housing) */}
        <line
          x1="260"
          y1="262"
          x2={footLX}
          y2={footLY}
          stroke="#4f4b74"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <g transform={`translate(${footLX} ${footLY})`}>
          <rect x="-36" y="-11" width="72" height="22" rx="6" fill="#0e0b2b" />
          <rect x="-34" y="-9" width="68" height="15" rx="4" fill="#c88300" />
          <line x1="-22" y1="-4" x2="22" y2="-4" stroke="#0e0b2b" strokeOpacity="0.35" strokeWidth="2" />
          <line x1="-22" y1="1" x2="22" y2="1" stroke="#0e0b2b" strokeOpacity="0.35" strokeWidth="2" />
        </g>

        {/* Sculpted Industrial Housing Shell */}
        <path
          d="M 184 374 L 222 252 Q 260 222 298 252 L 336 374 Z"
          fill={`url(#${uid}-housing)`}
        />
        {/* Brushed flywheel drum */}
        <circle cx="260" cy="262" r="82" fill={`url(#${uid}-housing)`} />
        <circle cx="260" cy="262" r="74" fill={`url(#${uid}-flywheel)`} />
        <circle
          cx="260"
          cy="262"
          r="74"
          fill="none"
          stroke="#0e0b2b"
          strokeOpacity="0.14"
          strokeWidth="8"
        />
        {/* Progress LED amber ring */}
        <circle
          cx="260"
          cy="262"
          r="74"
          fill="none"
          stroke={`url(#${uid}-amber)`}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${ringRatio * 465} 465`}
          transform="rotate(-90 260 262)"
        />
        {/* Center brushed axle hub */}
        <circle cx="260" cy="262" r="24" fill={`url(#${uid}-metal)`} />
        <circle cx="260" cy="262" r="14" fill="#0e0b2b" />
        <circle cx="256" cy="258" r="3.5" fill="#9ea0c6" fillOpacity="0.7" />

        {/* Foreground metallic crank arm & textured grippy pedal */}
        <line
          x1="260"
          y1="262"
          x2={footRX}
          y2={footRY}
          stroke={`url(#${uid}-metal)`}
          strokeWidth="14"
          strokeLinecap="round"
        />
        <g transform={`translate(${footRX} ${footRY})`}>
          {/* Pedal strap + textured body */}
          <path d="M -28 -9 C -26 -28, 26 -28, 28 -9" fill="none" stroke="#0e0b2b" strokeWidth="6" strokeLinecap="round" />
          <rect x="-38" y="-12" width="76" height="24" rx="6" fill="#0e0b2b" />
          <rect x="-35" y="-9" width="70" height="16" rx="4" fill={`url(#${uid}-amber)`} />
          <g stroke="#0e0b2b" strokeOpacity="0.32" strokeWidth="2">
            <line x1="-24" y1="-4" x2="24" y2="-4" />
            <line x1="-24" y1="2" x2="24" y2="2" />
          </g>
        </g>

        {/* Mounted OLED telemetry display pod */}
        <rect x="255" y="160" width="10" height="26" rx="3" fill={`url(#${uid}-metal)`} />
        <rect
          x="212"
          y="108"
          width="96"
          height="56"
          rx="8"
          fill="#0e0b2b"
          stroke="#463eb0"
          strokeWidth="2.5"
        />
        <rect x="220" y="116" width="80" height="40" rx="4" fill="#171247" />
        <text
          x="260"
          y="141"
          textAnchor="middle"
          fill="#fdb913"
          fontSize="24"
          fontWeight="700"
          style={{ fontVariantNumeric: 'slashed-zero tabular-nums' }}
        >
          {turns}
        </text>
        <text
          x="260"
          y="152"
          textAnchor="middle"
          fill="#c8c5e3"
          fontSize="7.5"
          fontWeight="600"
          letterSpacing="0.08em"
        >
          TURNS / 20
        </text>
      </g>
    </svg>
  );
}

export function PlaceSceneSvg({ name }: { name: PlaceName }) {
  const floor = (a: string, b: string) => (
    <>
      <rect width="1200" height="600" fill={a} />
      <rect y="440" width="1200" height="160" fill={b} />
    </>
  );
  const sh = <ellipse cx="600" cy="512" rx="230" ry="18" fill="#0a0726" opacity=".3" />;

  return (
    <svg
      viewBox="0 0 1200 600"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    >
      {name === 'Office chair' && (
        <>
          {floor('#4b42b8', '#3a3296')}
          <rect x="90" y="70" width="270" height="230" rx="6" fill="#a9a3f2" />
          <path d="M90 230L170 160L240 220L300 180L360 240V300H90z" fill="#7d75e0" />
          <rect x="860" y="270" width="400" height="16" rx="6" fill="#d8d5fa" />
          <rect x="1130" y="286" width="14" height="260" fill="#d8d5fa" />
          <path d="M930 262L950 160H1090L1070 262z" fill="#1a1550" />
          <rect x="430" y="110" width="340" height="360" rx="60" fill="#1f1a5c" />
          <rect x="450" y="128" width="300" height="324" rx="48" fill="#2b2576" />
          <rect x="390" y="488" width="420" height="44" rx="22" fill="#1f1a5c" />
          <path
            d="M600 532V580M480 594L600 566L720 594"
            stroke="#120e38"
            strokeWidth="18"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
      {name === 'Sofa' && (
        <>
          {floor('#c9a3a0', '#a87e7d')}
          <circle cx="1010" cy="120" r="62" fill="#fdb913" />
          <path d="M1010 182V440" stroke="#3b2b4c" strokeWidth="8" />
          <rect x="180" y="170" width="840" height="330" rx="56" fill="#7a4a63" />
          <path d="M600 190V460" stroke="#663b53" strokeWidth="6" />
          <rect x="230" y="450" width="740" height="92" rx="28" fill="#8f5a75" />
          <rect x="130" y="290" width="120" height="260" rx="44" fill="#663b53" />
          <rect x="950" y="290" width="120" height="260" rx="44" fill="#663b53" />
        </>
      )}
      {name === 'Floor' && (
        <>
          {floor('#f0d9b8', '#d9b98d')}
          <rect x="110" y="60" width="240" height="280" fill="#fff4de" />
          <path d="M230 60V340M110 200H350" stroke="#d9b98d" strokeWidth="8" />
          <ellipse cx="600" cy="520" rx="470" ry="66" fill="#2e2874" />
          <ellipse cx="600" cy="520" rx="400" ry="50" fill="none" stroke="#fdb913" strokeWidth="6" />
          <path
            d="M1000 440Q960 330 1010 250Q1050 330 1020 440M1010 440Q1080 350 1100 300Q1110 380 1030 440"
            fill="#3d7a5a"
          />
          <path d="M970 436H1070L1055 520H985z" fill="#a8563f" />
          {sh}
        </>
      )}
      {name === 'Park' && (
        <>
          <rect width="1200" height="600" fill="#ffd27a" />
          <circle cx="880" cy="190" r="86" fill="#fff3cf" />
          <path d="M0 360Q260 250 560 350T1200 300V600H0z" fill="#a9b862" />
          <path d="M0 430Q400 350 1200 420V600H0z" fill="#5f8f45" />
          <path d="M0 500Q600 440 1200 500V600H0z" fill="#467a3a" />
          <path d="M196 460Q214 330 200 220" stroke="#5b3b2c" strokeWidth="28" fill="none" />
          <circle cx="200" cy="170" r="110" fill="#3c6b38" />
          <circle cx="120" cy="220" r="76" fill="#4a7d3f" />
          <circle cx="286" cy="220" r="72" fill="#2f5a30" />
          {sh}
        </>
      )}
      {name === 'Car' && (
        <>
          {floor('#9fc4d8', '#5b6b80')}
          <path d="M0 330Q600 270 1200 330V440H0z" fill="#7fae8a" />
          <path d="M60 60H1140L1200 330H0z" fill="none" stroke="#1a1550" strokeWidth="26" />
          <rect y="400" width="1200" height="200" fill="#2b2576" />
          <rect x="500" y="24" width="200" height="110" rx="40" fill="#3b3580" />
          <rect x="410" y="96" width="380" height="420" rx="70" fill="#1f1a5c" />
          <rect x="450" y="130" width="300" height="330" rx="44" fill="#2e2874" />
          <rect x="370" y="478" width="460" height="80" rx="38" fill="#17124a" />
          <path d="M770 110L812 500" stroke="#c9c5f2" strokeWidth="14" />
        </>
      )}
      {name === 'Yoga' && (
        <>
          {floor('#f4b9a4', '#d98f7c')}
          <circle cx="600" cy="260" r="210" fill="#fbdcc7" />
          <path d="M300 580L390 470H810L900 580z" fill="#2e2874" />
          <path d="M322 566L398 480H802L878 566z" fill="none" stroke="#5a50d6" strokeWidth="5" />
          <path d="M1010 440V330Q1010 300 1040 300T1070 330V440z" fill="#fdb913" />
          <path
            d="M130 440Q110 330 150 250M150 440Q180 340 230 300M140 440Q90 370 60 340"
            stroke="#3d7a5a"
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
          />
          <path d="M105 430H185L172 500H118z" fill="#fff4de" />
          {sh}
        </>
      )}
    </svg>
  );
}

export function BlogArtSvg({ index }: { index: number }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 320 200" aria-hidden="true" className="block w-full bg-[#0e0b2b]">
      <defs>
        <radialGradient id={`${uid}-bg`} cx="35%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#3c3496" />
          <stop offset="55%" stopColor="#1b164e" />
          <stop offset="100%" stopColor="#0e0b2b" />
        </radialGradient>
        <linearGradient id={`${uid}-amber`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffcf54" />
          <stop offset="100%" stopColor="#d48400" />
        </linearGradient>
        <radialGradient id={`${uid}-skin`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#948cf0" />
          <stop offset="55%" stopColor="#584fc0" />
          <stop offset="100%" stopColor="#282266" />
        </radialGradient>
        <radialGradient id={`${uid}-hot`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e86214" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#fdb913" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#fdb913" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="320" height="200" fill={`url(#${uid}-bg)`} />

      {index === 0 && (
        <g>
          {/* Desk & monitor */}
          <rect x="172" y="122" width="126" height="8" rx="2" fill="#d8daf0" />
          <rect x="278" y="130" width="8" height="70" fill="#7c7ea8" />
          <path d="M210 122 L238 122 L254 66 L246 64 L232 116 H210 Z" fill="#fdb913" />
          {/* Ambient glow from monitor */}
          <polygon points="244,68 232,116 122,102 122,56" fill="#9ea8ff" fillOpacity="0.16" />
          {/* Ergonomic chair back + SimplyCura lumbar shell */}
          <path d="M46 72 C40 112 46 144 58 164 H134" fill="none" stroke="#9ea0c6" strokeWidth="7" strokeLinecap="round" />
          <path d="M62 104 C56 126 60 144 70 154" fill="none" stroke="#fdb913" strokeWidth="8" strokeLinecap="round" />
          {/* Shaded seated person with aligned spine */}
          <path d="M84 148 L142 152 L148 198" fill="none" stroke="#302975" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M82 96 Q74 128 86 150" fill="none" stroke={`url(#${uid}-skin)`} strokeWidth="26" strokeLinecap="round" />
          <circle cx="88" cy="60" r="18" fill={`url(#${uid}-skin)`} />
          <path d="M74 52 C74 40 94 38 103 50 C96 47 84 48 74 52 Z" fill="#0e0b2b" />
          {/* Glowing healthy spine dots */}
          {[0, 1, 2, 3, 4, 5].map((d) => (
            <circle key={d} cx={80 + (d === 2 || d === 3 ? 2 : 0)} cy={104 + d * 8} r="2.6" fill="#fdb913" />
          ))}
        </g>
      )}

      {index === 1 && (
        <g>
          {/* Cervical tension halo */}
          <circle cx="122" cy="116" r="34" fill={`url(#${uid}-hot)`} />
          {/* Tilted head & neck profile */}
          <path d="M82 200 C80 148 98 118 124 108" fill="none" stroke={`url(#${uid}-skin)`} strokeWidth="36" strokeLinecap="round" />
          <g transform="translate(132 76) rotate(26)">
            <circle cx="0" cy="0" r="28" fill={`url(#${uid}-skin)`} />
            <path d="M-24 -8 C-26 -24 -6 -32 14 -24 C22 -20 26 -14 26 -8 C16 -12 4 -14 -8 -6 Z" fill="#0e0b2b" />
          </g>
          {/* Illuminated cervical vertebrae */}
          {[0, 1, 2, 3, 4].map((d) => (
            <rect
              key={d}
              x="104"
              y={114 + d * 11}
              width="14"
              height="6"
              rx="2"
              fill={d < 3 ? '#e86214' : '#fdb913'}
              transform={`rotate(${-14 + d * 5} 111 ${117 + d * 11})`}
            />
          ))}
          {/* Gaze beam & detailed smartphone */}
          <polygon points="208,118 228,158 148,92 156,74" fill="#9ea8ff" fillOpacity="0.18" />
          <g transform="translate(226 142) rotate(22)">
            <rect x="-18" y="-32" width="36" height="64" rx="6" fill="#0e0b2b" stroke="#fdb913" strokeWidth="2" />
            <rect x="-14" y="-26" width="28" height="52" rx="3" fill="#e8ebff" />
            <rect x="-10" y="-20" width="20" height="14" rx="2" fill="#2e2874" />
            <rect x="-10" y="-2" width="16" height="4" rx="1" fill="#fdb913" />
            <rect x="-10" y="6" width="20" height="4" rx="1" fill="#4f4b74" fillOpacity="0.45" />
          </g>
        </g>
      )}

      {index === 2 && (
        <g>
          {/* 3-week habit growth pedestals with 3D top facets */}
          {[
            { x: 48, h: 38, label: 'W1', fill: '#5b53c4' },
            { x: 132, h: 82, label: 'W2', fill: '#8e88df' },
            { x: 216, h: 132, label: 'W3', fill: `url(#${uid}-amber)` },
          ].map((b) => (
            <g key={b.label}>
              <rect x={b.x} y={176 - b.h} width="56" height={b.h} rx="2" fill={b.fill} />
              <polygon
                points={`${b.x},${176 - b.h} ${b.x + 12},${166 - b.h} ${b.x + 68},${166 - b.h} ${b.x + 56},${176 - b.h}`}
                fill="#ffffff"
                fillOpacity="0.28"
              />
              <text
                x={b.x + 28}
                y="192"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#c8c5e3"
              >
                {b.label}
              </text>
            </g>
          ))}
          {/* Smooth progression trend arrow */}
          <path
            d="M 72 128 Q 160 112 246 32"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.7"
            strokeWidth="2.4"
            strokeDasharray="4 4"
          />
          <circle cx="246" cy="32" r="5" fill="#fdb913" />
        </g>
      )}
    </svg>
  );
}
