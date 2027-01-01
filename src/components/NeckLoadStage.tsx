import { useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const STUDY_POINTS: Array<{ angle: number; kg: number; label: string; tip: string }> = [
  { angle: 0, kg: 5, label: 'Neutral load', tip: 'Ears aligned over shoulders. Keep the screen near eye level.' },
  { angle: 15, kg: 12, label: 'Light forward tilt', tip: 'Already more than double neutral load. Raise the phone slightly.' },
  { angle: 30, kg: 18, label: 'Moderate strain', tip: 'Posterior neck muscles work over three times harder to hold steady.' },
  { angle: 45, kg: 22, label: 'Heavy strain', tip: 'Over four times neutral load. Rest elbows on a cushion or table.' },
  { angle: 60, kg: 27, label: 'Peak cervical load', tip: 'Over five times neutral load. Lift the phone up to eye level.' },
];

function interpolateKg(angle: number): number {
  const clamped = Math.max(0, Math.min(60, angle));
  for (let i = 0; i < STUDY_POINTS.length - 1; i++) {
    const a = STUDY_POINTS[i];
    const b = STUDY_POINTS[i + 1];
    if (clamped >= a.angle && clamped <= b.angle) {
      const f = (clamped - a.angle) / (b.angle - a.angle);
      return a.kg + (b.kg - a.kg) * f;
    }
  }
  return STUDY_POINTS[STUDY_POINTS.length - 1].kg;
}

function getStrainMeta(angle: number) {
  if (angle < 10) return { label: 'Neutral load', tone: 'bg-[#f4f4f9] text-[#0e0b2b] border-[#0e0b2b]/14' };
  if (angle < 23) return { label: 'Light forward tilt', tone: 'bg-[#f6f1de] text-[#5c4300] border-[#fdb913]/55' };
  if (angle < 38) return { label: 'Moderate strain', tone: 'bg-[#fcf0cc] text-[#4f3600] border-[#d99100]/60' };
  if (angle < 52) return { label: 'Heavy strain', tone: 'bg-[#fae6be] text-[#422a00] border-[#c26d00]/65' };
  return { label: 'Peak cervical load', tone: 'bg-[#0e0b2b] text-[#fdb913] border-[#0e0b2b]' };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpHex(hexA: string, hexB: string, t: number) {
  const c = Math.max(0, Math.min(1, t));
  const a = [1, 3, 5].map((i) => parseInt(hexA.slice(i, i + 2), 16));
  const b = [1, 3, 5].map((i) => parseInt(hexB.slice(i, i + 2), 16));
  const out = a.map((v, i) => Math.round(lerp(v, b[i], c)));
  return `rgb(${out[0]}, ${out[1]}, ${out[2]})`;
}

function solveTwoBoneIK(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  l1: number,
  l2: number
): [number, number] {
  const dx = tx - sx;
  const dy = ty - sy;
  const dist = Math.max(1, Math.min(l1 + l2 - 0.5, Math.hypot(dx, dy)));
  const baseAngle = Math.atan2(dy, dx);
  const cosAngle = Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
  const offset = Math.acos(cosAngle);
  // Bend elbow downward/back naturally for a seated person holding a phone
  const elbowAngle = baseAngle + offset;
  return [sx + l1 * Math.cos(elbowAngle), sy + l1 * Math.sin(elbowAngle)];
}

export function NeckLoadStage() {
  const [targetTilt, setTargetTilt] = useState(45);
  const [smoothTilt, setSmoothTilt] = useState(45);
  const posRef = useRef(45);
  const velRef = useRef(0);
  const reducedMotion = useReducedMotion();
  const uid = useId().replace(/:/g, '');

  // Smooth critically damped animation loop (~60fps) preserving velocity mid-scrub
  useEffect(() => {
    if (reducedMotion) {
      posRef.current = targetTilt;
      velRef.current = 0;
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Critically damped responsive spring (stiffness=220, damping=28) — settles crisply in ~0.4s
      const displacement = posRef.current - targetTilt;
      const force = -220 * displacement - 28 * velRef.current;
      velRef.current += force * dt;
      posRef.current += velRef.current * dt;

      if (Math.abs(targetTilt - posRef.current) < 0.04 && Math.abs(velRef.current) < 0.04) {
        posRef.current = targetTilt;
        velRef.current = 0;
        setSmoothTilt(targetTilt);
        return;
      }

      setSmoothTilt(posRef.current);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [targetTilt, reducedMotion]);

  const activeTilt = reducedMotion ? targetTilt : smoothTilt;
  const u = Math.max(0, Math.min(1, activeTilt / 60));
  const weight = interpolateKg(activeTilt);
  const targetWeight = interpolateKg(targetTilt);
  const strainMeta = getStrainMeta(targetTilt);
  const activeTip =
    STUDY_POINTS.reduce((best, p) =>
      Math.abs(p.angle - targetTilt) < Math.abs(best.angle - targetTilt) ? p : best
    ).tip;

  // Color progression strictly within SimplyCura's amber-gold family
  const strainColor =
    u < 0.5 ? lerpHex('#fdb913', '#df8f00', u * 2) : lerpHex('#df8f00', '#b85309', (u - 0.5) * 2);

  // Cervical pivot C7 & biomechanics
  const c7x = 204;
  const c7y = 286;
  const neckLen = 84;
  const neckRad = ((activeTilt * 0.92 + 4) * Math.PI) / 180;
  const sinN = Math.sin(neckRad);
  const cosN = Math.cos(neckRad);

  const c1x = c7x + neckLen * sinN;
  const c1y = c7y - neckLen * cosN;

  // Subtle cervical flexion curve (C-curve increases with forward tilt)
  const midCurve = lerp(-6, 16, u);
  const cMidX = (c7x + c1x) / 2 - midCurve * cosN;
  const cMidY = (c7y + c1y) / 2 - midCurve * sinN;

  const vertebrae = Array.from({ length: 7 }, (_, i) => {
    const t = i / 6;
    const inv = 1 - t;
    const x = inv * inv * c7x + 2 * inv * t * cMidX + t * t * c1x;
    const y = inv * inv * c7y + 2 * inv * t * cMidY + t * t * c1y;
    const dx = 2 * inv * (cMidX - c7x) + 2 * t * (c1x - cMidX);
    const dy = 2 * inv * (cMidY - c7y) + 2 * t * (c1y - cMidY);
    const rot = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    const w = lerp(22, 16, t);
    return { x, y, rot, w, h: 7.5 };
  });

  // Eye world position (rotates with head around C1)
  const headRad = (activeTilt * Math.PI) / 180;
  const eyeLocalX = 32;
  const eyeLocalY = -52;
  const eyeX = c1x + eyeLocalX * Math.cos(headRad) - eyeLocalY * Math.sin(headRad);
  const eyeY = c1y + eyeLocalX * Math.sin(headRad) + eyeLocalY * Math.cos(headRad);

  // Smartphone natural position (high near eye level at 0 deg -> lower at 60 deg)
  const phoneX = lerp(428, 444, u);
  const phoneY = lerp(164, 336, u);
  const phoneRot = lerp(8, 52, u);
  const phoneRad = (phoneRot * Math.PI) / 180;

  // Screen center slightly toward the user's face relative to phone center
  const screenCenterX = phoneX - 10 * Math.cos(phoneRad);
  const screenCenterY = phoneY - 10 * Math.sin(phoneRad);

  // Shoulder & natural 2-bone IK arm gripping the bottom/back of the phone
  const shoulderX = 202;
  const shoulderY = 336;
  const wristX = phoneX + 2 * Math.cos(phoneRad) - 26 * Math.sin(phoneRad);
  const wristY = phoneY + 2 * Math.sin(phoneRad) + 26 * Math.cos(phoneRad);
  const [elbowX, elbowY] = solveTwoBoneIK(shoulderX, shoulderY, wristX, wristY, 134, 132);

  // Force arrow length proportional to cervical load (5 kg -> 27 kg)
  const loadRatio = Math.max(0, Math.min(1, weight / 30));
  const gaugeTop = 374 - loadRatio * 296;
  const forceArrowLen = lerp(24, 62, (weight - 5) / 22);
  const forceStartX = c1x + 8 * Math.cos(headRad);
  const forceStartY = c1y - 110 * Math.cos(headRad * 0.45) - 6;

  // Angle arc between vertical axis and neck line
  const arcR = 54;
  const arcEndX = c7x + arcR * sinN;
  const arcEndY = c7y - arcR * cosN;

  // Neck tissue back & front outline
  const backNeckC7x = c7x - 24;
  const backNeckC7y = c7y + 4;
  const backNeckC1x = c1x - 20 * cosN;
  const backNeckC1y = c1y - 20 * sinN;
  const frontNeckC7x = c7x + 26;
  const frontNeckC7y = c7y + 10;
  const frontNeckC1x = c1x + 17 * cosN;
  const frontNeckC1y = c1y + 17 * sinN;

  const neckPath = [
    `M ${backNeckC7x.toFixed(1)} ${backNeckC7y.toFixed(1)}`,
    `Q ${(cMidX - 24 * cosN).toFixed(1)} ${(cMidY - 24 * sinN).toFixed(1)} ${backNeckC1x.toFixed(1)} ${backNeckC1y.toFixed(1)}`,
    `L ${frontNeckC1x.toFixed(1)} ${frontNeckC1y.toFixed(1)}`,
    `Q ${(cMidX + 18 * cosN).toFixed(1)} ${(cMidY + 18 * sinN).toFixed(1)} ${frontNeckC7x.toFixed(1)} ${frontNeckC7y.toFixed(1)}`,
    'Z',
  ].join(' ');

  // Posterior neck tension tendon arc (shows pulling force behind vertebrae)
  const tensionPath = `M ${(backNeckC7x - 2).toFixed(1)} ${(backNeckC7y - 8).toFixed(1)} Q ${(cMidX - 27 * cosN).toFixed(1)} ${(cMidY - 27 * sinN).toFixed(1)} ${(backNeckC1x - 3 * cosN).toFixed(1)} ${(backNeckC1y - 3 * sinN).toFixed(1)}`;

  return (
    <section
      id="neck"
      aria-labelledby="neck-heading"
      className="border-y border-[#0e0b2b]/10 bg-[#f4f4f9] px-[max(5vw,18px)] py-[clamp(44px,6vw,76px)] text-[#0e0b2b]"
    >
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(24px,4vw,64px)] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
        {/* Interactive Biomechanical Stage */}
        <div className="overflow-hidden rounded-[3px] border border-[#0e0b2b]/12 bg-white p-2 shadow-[0_14px_34px_rgba(14,11,43,0.06)] sm:p-4">
          <svg
            viewBox="0 0 560 440"
            className="block h-auto w-full select-none"
            role="img"
            aria-label={`Side profile showing head tilted ${Math.round(targetTilt)} degrees while looking at a smartphone, creating about ${Math.round(targetWeight)} kilograms of load on the neck`}
          >
            <defs>
              <linearGradient id={`${uid}-gauge`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#fdb913" />
                <stop offset="55%" stopColor="#df8f00" />
                <stop offset="100%" stopColor="#b85309" />
              </linearGradient>
              <linearGradient id={`${uid}-screen`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f5f7ff" />
                <stop offset="55%" stopColor="#e6e9ff" />
                <stop offset="100%" stopColor="#d2d8ff" />
              </linearGradient>
              <linearGradient id={`${uid}-glow`} x1="1" y1="0.5" x2="0" y2="0.5">
                <stop offset="0%" stopColor="#8fa0ff" stopOpacity="0.28" />
                <stop offset="60%" stopColor="#b8c3ff" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`${uid}-phoneBody`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#262252" />
                <stop offset="55%" stopColor="#0e0b2b" />
                <stop offset="100%" stopColor="#060417" />
              </linearGradient>
              <radialGradient id={`${uid}-head3d`} cx="36%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#8c84e8" />
                <stop offset="44%" stopColor="#584fc0" />
                <stop offset="84%" stopColor="#352d83" />
                <stop offset="100%" stopColor="#1e1850" />
              </radialGradient>
              <linearGradient id={`${uid}-torso3d`} x1="0.1" y1="0" x2="0.95" y2="0.9">
                <stop offset="0%" stopColor="#4c43ad" />
                <stop offset="42%" stopColor="#2c2670" />
                <stop offset="100%" stopColor="#120e38" />
              </linearGradient>
              <radialGradient id={`${uid}-strainHalo`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#e86214" stopOpacity="0.78" />
                <stop offset="52%" stopColor="#fdb913" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#fdb913" stopOpacity="0" />
              </radialGradient>
              <filter id={`${uid}-softGlow`} x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4.5" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Subtle architectural reference hairlines */}
            <g stroke="#0e0b2b" strokeOpacity="0.06" strokeWidth="1">
              {[78, 177, 275, 374].map((y) => (
                <line key={y} x1="88" y1={y} x2="532" y2={y} strokeDasharray="3 5" />
              ))}
            </g>

            {/* Vertical Cervical Load Gauge (0–30 kg) */}
            <g>
              <text
                x="44"
                y="56"
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#4f4b74"
                letterSpacing="0.06em"
              >
                LOAD
              </text>
              <rect x="36" y="78" width="16" height="296" rx="2" fill="#ececf6" />
              <rect
                x="36"
                y={gaugeTop.toFixed(1)}
                width="16"
                height={Math.max(4, 374 - gaugeTop).toFixed(1)}
                rx="2"
                fill={u > 0.12 ? `url(#${uid}-gauge)` : '#fdb913'}
              />
              {/* Ticks */}
              {[
                { kg: 30, y: 78 },
                { kg: 20, y: 177 },
                { kg: 10, y: 275 },
                { kg: 0, y: 374 },
              ].map((tick) => (
                <g key={tick.kg}>
                  <line x1="52" y1={tick.y} x2="58" y2={tick.y} stroke="#0e0b2b" strokeOpacity="0.28" strokeWidth="1" />
                  <text
                    x="62"
                    y={tick.y + 4}
                    fontSize="11"
                    fontWeight="500"
                    fill="#4f4b74"
                    style={{ fontVariantNumeric: 'slashed-zero tabular-nums' }}
                  >
                    {tick.kg}
                  </text>
                </g>
              ))}
              {/* Pointer triangle */}
              <polygon
                points={`24,${(gaugeTop - 5).toFixed(1)} 34,${gaugeTop.toFixed(1)} 24,${(gaugeTop + 5).toFixed(1)}`}
                fill="#0e0b2b"
              />
            </g>

            {/* Vertical neutral axis (back hairline) */}
            <line
              x1={c7x}
              y1="62"
              x2={c7x}
              y2={c7y}
              stroke="#0e0b2b"
              strokeOpacity="0.2"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            {activeTilt > 1 && (
              <path
                d={`M ${c7x} ${c7y} L ${c7x} ${c7y - arcR} A ${arcR} ${arcR} 0 0 1 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)} Z`}
                fill={strainColor}
                fillOpacity="0.16"
              />
            )}
            <path
              d={`M ${c7x} ${c7y - arcR} A ${arcR} ${arcR} 0 0 1 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
              fill="none"
              stroke={strainColor}
              strokeWidth="2.2"
            />

            {/* Subtle screen light cone shining toward eyes */}
            <polygon
              points={`${(screenCenterX - 18 * Math.sin(phoneRad)).toFixed(1)},${(screenCenterY - 24 * Math.cos(phoneRad)).toFixed(1)} ${(screenCenterX + 18 * Math.sin(phoneRad)).toFixed(1)},${(screenCenterY + 24 * Math.cos(phoneRad)).toFixed(1)} ${eyeX.toFixed(1)},${(eyeY + 6).toFixed(1)}`}
              fill={`url(#${uid}-glow)`}
            />

            {/* Gaze sightline from eye straight to phone screen */}
            <line
              x1={eyeX.toFixed(1)}
              y1={eyeY.toFixed(1)}
              x2={screenCenterX.toFixed(1)}
              y2={screenCenterY.toFixed(1)}
              stroke="#2e2874"
              strokeOpacity="0.34"
              strokeWidth="1.25"
              strokeDasharray="4 4"
            />

            {/* Upper arm (back layer) */}
            <path
              d={`M ${shoulderX} ${shoulderY} L ${elbowX.toFixed(1)} ${elbowY.toFixed(1)}`}
              stroke="#312b79"
              strokeWidth="36"
              strokeLinecap="round"
            />
            <path
              d={`M ${shoulderX} ${shoulderY} L ${elbowX.toFixed(1)} ${elbowY.toFixed(1)}`}
              stroke="#3b3490"
              strokeWidth="28"
              strokeLinecap="round"
            />

            {/* Neck soft-tissue contour */}
            <path d={neckPath} fill={`url(#${uid}-head3d)`} />

            {/* Cervical disc compression glow halo when tilted forward */}
            {u > 0.14 && (
              <circle
                cx={cMidX.toFixed(1)}
                cy={cMidY.toFixed(1)}
                r={(18 + u * 24).toFixed(1)}
                fill={`url(#${uid}-strainHalo)`}
                opacity={Number((u * 0.92).toFixed(2))}
              />
            )}

            {/* Posterior muscle strain indicator */}
            <path
              d={tensionPath}
              fill="none"
              stroke={strainColor}
              strokeWidth={lerp(2.5, 6.2, u).toFixed(1)}
              strokeLinecap="round"
              strokeOpacity={lerp(0.35, 0.92, u).toFixed(2)}
              filter={u > 0.35 ? `url(#${uid}-softGlow)` : undefined}
            />

            {/* C1–C7 cervical vertebrae */}
            <g>
              {vertebrae.map((v, i) => (
                <rect
                  key={i}
                  x={(-v.w / 2).toFixed(1)}
                  y={(-v.h / 2).toFixed(1)}
                  width={v.w.toFixed(1)}
                  height={v.h.toFixed(1)}
                  rx="2.5"
                  fill={strainColor}
                  fillOpacity="0.96"
                  stroke="#0e0b2b"
                  strokeOpacity="0.22"
                  strokeWidth="0.9"
                  transform={`translate(${v.x.toFixed(1)} ${v.y.toFixed(1)}) rotate(${v.rot.toFixed(1)})`}
                />
              ))}
            </g>

            {/* Seated upper torso & collar */}
            <path
              d="M 116 440 C 118 372, 134 322, 174 294 C 194 282, 226 282, 250 296 C 276 312, 286 356, 288 440 Z"
              fill={`url(#${uid}-torso3d)`}
            />
            {/* Shirt collar rim */}
            <path
              d="M 176 294 Q 208 318 242 296"
              fill="none"
              stroke="#5b53bf"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Subtle thoracic spine curve indicator */}
            <path
              d="M 164 432 Q 160 364 198 296"
              fill="none"
              stroke="#fdb913"
              strokeOpacity="0.3"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="4 7"
            />

            {/* Anatomically sculpted side-profile head rotating cleanly from C1 */}
            <g transform={`translate(${c1x.toFixed(1)} ${c1y.toFixed(1)}) rotate(${activeTilt.toFixed(2)})`}>
              {/* Cranium + brow + nose + lips + chin + jaw profile */}
              <path
                d="
                  M -20 2
                  C -38 -12, -48 -42, -42 -68
                  C -36 -96, -10 -114, 18 -110
                  C 40 -106, 52 -90, 52 -72
                  C 52 -66, 51 -62, 54 -57
                  L 62 -43
                  C 63 -39, 59 -36, 54 -36
                  L 52 -32
                  C 55 -28, 54 -25, 50 -23
                  C 53 -20, 51 -16, 48 -15
                  C 50 -8, 44 2, 30 4
                  C 20 5, 8 4, 2 10
                  L -20 2 Z
                "
                fill={`url(#${uid}-head3d)`}
              />
              {/* Specular crown rim highlight */}
              <path
                d="M -28 -88 C -10 -106, 22 -106, 38 -92"
                fill="none"
                stroke="#857de6"
                strokeOpacity="0.45"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Hair silhouette */}
              <path
                d="
                  M -38 -42
                  C -44 -58, -46 -78, -32 -96
                  C -18 -112, 8 -116, 28 -108
                  C 42 -102, 49 -92, 50 -84
                  C 40 -88, 28 -89, 16 -83
                  C 2 -76, -8 -66, -12 -52
                  C -14 -44, -18 -38, -22 -42
                  C -25 -52, -32 -54, -38 -42 Z
                "
                fill="#0e0b2b"
              />
              {/* Ear */}
              <path
                d="M -12 -44 C -22 -46, -24 -28, -14 -24 C -8 -22, -6 -30, -8 -36"
                fill="#443ca0"
                stroke="#0e0b2b"
                strokeOpacity="0.2"
                strokeWidth="1.2"
              />
              {/* Eye & eyebrow */}
              <path
                d="M 30 -60 Q 38 -64 46 -60"
                fill="none"
                stroke="#0e0b2b"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <ellipse cx="40" cy="-52" rx="4.2" ry="2.6" fill="#ffffff" />
              <circle cx="42.2" cy="-52" r="2" fill="#0e0b2b" />
              {/* Subtle nose crease */}
              <path
                d="M 48 -42 Q 52 -39 50 -36"
                fill="none"
                stroke="#0e0b2b"
                strokeOpacity="0.22"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              {/* Subtle C1 skull pivot marker */}
              <circle cx="0" cy="-2" r="3.2" fill="#ffffff" fillOpacity="0.7" />
            </g>

            {/* Downward force vector proportional to load */}
            <g>
              <line
                x1={forceStartX.toFixed(1)}
                y1={(forceStartY - forceArrowLen).toFixed(1)}
                x2={forceStartX.toFixed(1)}
                y2={(forceStartY - 2).toFixed(1)}
                stroke={strainColor}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <polygon
                points={`${(forceStartX - 6.5).toFixed(1)},${(forceStartY - 9).toFixed(1)} ${forceStartX.toFixed(1)},${(forceStartY + 1).toFixed(1)} ${(forceStartX + 6.5).toFixed(1)},${(forceStartY - 9).toFixed(1)}`}
                fill={strainColor}
              />
            </g>

            {/* Forearm reaching forward to hold smartphone */}
            <path
              d={`M ${elbowX.toFixed(1)} ${elbowY.toFixed(1)} L ${wristX.toFixed(1)} ${wristY.toFixed(1)}`}
              stroke="#453da6"
              strokeWidth="24"
              strokeLinecap="round"
            />
            {/* Sleeve cuff accent */}
            <circle cx={elbowX.toFixed(1)} cy={elbowY.toFixed(1)} r="12.5" fill="#3b3490" />

            {/* Realistic 3/4 Detailed Smartphone & Gripping Hand */}
            <g transform={`translate(${phoneX.toFixed(1)} ${phoneY.toFixed(1)}) rotate(${phoneRot.toFixed(2)})`}>
              {/* Soft shadow behind phone */}
              <rect x="-12" y="-42" width="38" height="88" rx="9" fill="#0e0b2b" fillOpacity="0.16" />

              {/* Palm wrapping back/bottom edge */}
              <path
                d="M 6 6 C 24 8, 26 26, 20 40 C 14 48, 0 46, -2 34 Z"
                fill="#5248b8"
              />

              {/* Titanium outer depth edge */}
              <rect
                x="-12"
                y="-45"
                width="34"
                height="90"
                rx="8.5"
                fill="#2e2874"
                stroke="#0e0b2b"
                strokeWidth="1.2"
              />
              {/* Metallic side buttons (volume / power) */}
              <rect x="21" y="-24" width="2.2" height="12" rx="1" fill="#4f4b74" />
              <rect x="21" y="-8" width="2.2" height="18" rx="1" fill="#4f4b74" />

              {/* Rear camera bump peeking cleanly on right rim */}
              <rect x="19" y="-39" width="4.2" height="18" rx="1.6" fill="#0e0b2b" />

              {/* Front OLED bezel frame */}
              <rect
                x="-16"
                y="-45"
                width="34"
                height="90"
                rx="8"
                fill={`url(#${uid}-phoneBody)`}
                stroke="#7f86c2"
                strokeOpacity="0.38"
                strokeWidth="1"
              />

              {/* Glowing lit display screen */}
              <rect x="-13.5" y="-42" width="29" height="84" rx="6" fill={`url(#${uid}-screen)`} />

              {/* Dynamic Island / speaker pill */}
              <rect x="-4" y="-39.5" width="10" height="3.2" rx="1.6" fill="#0e0b2b" />

              {/* Status bar & mini UI layout so it unmistakably reads as a live phone */}
              <text x="-10" y="-31.5" fontSize="4.6" fontWeight="700" fill="#0e0b2b">
                9:41
              </text>
              <rect x="7" y="-34.5" width="5.5" height="2.6" rx="0.6" fill="#0e0b2b" fillOpacity="0.7" />
              {/* Feed card 1 */}
              <rect x="-10.5" y="-26" width="23" height="18" rx="2.5" fill="#2e2874" />
              <rect x="-8" y="-22.5" width="11" height="2.5" rx="1" fill="#fdb913" />
              <rect x="-8" y="-17.5" width="18" height="2" rx="1" fill="#ffffff" fillOpacity="0.82" />
              <rect x="-8" y="-13.5" width="13" height="2" rx="1" fill="#ffffff" fillOpacity="0.55" />
              {/* Feed card 2 */}
              <rect x="-10.5" y="-4" width="23" height="16" rx="2.5" fill="#ffffff" />
              <rect x="-8" y="-0.5" width="15" height="2.4" rx="1" fill="#0e0b2b" fillOpacity="0.75" />
              <rect x="-8" y="4" width="18" height="2" rx="1" fill="#4f4b74" fillOpacity="0.45" />
              <rect x="-8" y="7.5" width="12" height="2" rx="1" fill="#4f4b74" fillOpacity="0.32" />
              {/* Feed card 3 */}
              <rect x="-10.5" y="16" width="23" height="16" rx="2.5" fill="#ffffff" />
              <rect x="-8" y="19.5" width="9" height="9" rx="1.6" fill="#fdb913" fillOpacity="0.32" />
              <rect x="3" y="20.5" width="7" height="2" rx="1" fill="#0e0b2b" fillOpacity="0.65" />
              <rect x="3" y="24.5" width="6" height="2" rx="1" fill="#4f4b74" fillOpacity="0.4" />
              {/* Home gesture bar */}
              <rect x="-5" y="37.5" width="12" height="1.8" rx="0.9" fill="#0e0b2b" fillOpacity="0.55" />

              {/* Specular glass reflection streak */}
              <path
                d="M -11 -39 L -5 -39 L -12 36 L -13.5 36 Z"
                fill="#ffffff"
                fillOpacity="0.32"
              />

              {/* Curled fingertips wrapping right/left edge */}
              <g fill="#5c52c7">
                <rect x="-20" y="-14" width="6" height="8" rx="3" />
                <rect x="-20.5" y="-4" width="6.5" height="8" rx="3" />
                <rect x="-19.5" y="6" width="5.5" height="7.5" rx="2.7" />
              </g>
              {/* Thumb pad resting lower bezel */}
              <path
                d="M -8 24 C -2 22, 6 24, 6 32 C 6 38, -4 40, -10 34 Z"
                fill="#5f56ca"
                stroke="#0e0b2b"
                strokeOpacity="0.16"
                strokeWidth="0.9"
              />
            </g>

            {/* C7 pivot pin */}
            <circle cx={c7x} cy={c7y} r="5.5" fill="#0e0b2b" stroke="#ffffff" strokeWidth="2" />

            {/* Unobstructed tilt-angle badge anchored cleanly left of vertical axis */}
            <g transform={`translate(${c7x - 52} 52)`}>
              <rect
                x="0"
                y="0"
                width="44"
                height="24"
                rx="2"
                fill="#ffffff"
                stroke={strainColor}
                strokeWidth="1.4"
              />
              <line x1="44" y1="12" x2="52" y2="12" stroke="#0e0b2b" strokeOpacity="0.28" strokeWidth="1" />
              <text
                x="22"
                y="16"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="#0e0b2b"
                style={{ fontVariantNumeric: 'slashed-zero tabular-nums' }}
              >
                {Math.round(activeTilt)}°
              </text>
            </g>
          </svg>
        </div>

        {/* Controls & Dynamic Readout */}
        <div>
          <h2
            id="neck-heading"
            className="text-[clamp(30px,3.8vw,48px)] font-semibold leading-[1.04] tracking-[-0.03em] text-[#0e0b2b]"
          >
            Your head gets heavier.
          </h2>
          <p className="mt-2.5 max-w-[36ch] text-[clamp(16px,1.4vw,19px)] text-[#4f4b74]">
            Tilt it or pick an angle. Watch the load on your neck.
          </p>

          <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-2 border-b border-[#0e0b2b]/10 pb-5">
            <motion.b
              key={Math.round(targetWeight)}
              initial={reducedMotion ? false : { y: 4, opacity: 0.7 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="sc-num text-[clamp(48px,6.4vw,76px)] font-semibold leading-none tracking-[-0.04em] text-[#0e0b2b]"
            >
              {Math.round(weight)} kg
            </motion.b>
            <div className="pb-1">
              <span className="sc-num block text-[16px] font-medium text-[#4f4b74]">
                at {Math.round(activeTilt)}° forward tilt
              </span>
              <span
                className={`mt-1.5 inline-flex items-center rounded-[2px] border px-2.5 py-0.5 text-[12px] font-semibold tracking-[0.02em] ${strainMeta.tone}`}
              >
                {strainMeta.label}
              </span>
            </div>
          </div>

          <div className="mt-5">
            <input
              type="range"
              className="sc-range"
              min={0}
              max={60}
              step={1}
              value={targetTilt}
              onChange={(e) => setTargetTilt(Number(e.target.value))}
              aria-label="Head tilt angle in degrees"
              aria-valuetext={`${targetTilt} degrees, about ${Math.round(targetWeight)} kilograms on your neck (${strainMeta.label})`}
            />
            <div className="flex justify-between text-[13px] font-medium text-[#4f4b74]">
              <span>Looking ahead (0°)</span>
              <span>Looking at phone (60°)</span>
            </div>
          </div>

          {/* Preset angle selector buttons for instant snapping */}
          <div className="mt-5 grid grid-cols-5 gap-1.5" role="group" aria-label="Preset tilt angles">
            {STUDY_POINTS.map((pt) => {
              const active = Math.abs(targetTilt - pt.angle) <= 2;
              return (
                <button
                  key={pt.angle}
                  type="button"
                  onClick={() => setTargetTilt(pt.angle)}
                  aria-pressed={active}
                  className={`flex flex-col items-center justify-center rounded-[2px] border px-1.5 py-2 text-center transition whitespace-nowrap ${
                    active
                      ? 'border-[#0e0b2b] bg-[#0e0b2b] text-white'
                      : 'border-[#0e0b2b]/14 bg-white text-[#0e0b2b] hover:border-[#0e0b2b] hover:bg-[#eaeaf4]'
                  }`}
                >
                  <span
                    className={`sc-num text-[13px] font-semibold ${
                      active ? 'text-white' : 'text-[#0e0b2b]'
                    }`}
                  >
                    {pt.angle}°
                  </span>
                  <span
                    className={`sc-num text-[11px] font-medium ${
                      active ? 'text-[#fdb913]' : 'text-[#4f4b74]'
                    }`}
                  >
                    {pt.kg} kg
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-5 border-l-2 border-[#fdb913] pl-3.5 text-[14px] leading-snug text-[#0e0b2b]">
            {activeTip}
          </p>
          <small className="mt-2.5 block text-[12px] text-[#4f4b74]">
            Estimates from a 2014 computer model of the cervical spine (Hansraj, 2014).
          </small>
        </div>
      </div>
    </section>
  );
}
