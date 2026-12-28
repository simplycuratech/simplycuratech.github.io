import type { PlaceName } from '@/data/siteData';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function PersonSvg({ t, marks = false }: { t: number; marks?: boolean }) {
  const p = (a: [number, number], b: [number, number]): [number, number] => [
    lerp(a[0], b[0], t),
    lerp(a[1], b[1], t),
  ];
  const s = (a: [number, number]) => a.map((n) => n.toFixed(1)).join(' ');
  const hip = p([262, 338], [214, 332]);
  const c1 = p([150, 318], [232, 276]);
  const c2 = p([176, 216], [196, 236]);
  const sh = p([246, 196], [212, 176]);
  const head = p([318, 140], [226, 96]);
  const nk = p([276, 176], [216, 150]);
  const kn: [number, number] = [400, 336];
  const el = p([300, 286], [238, 268]);
  const ha: [number, number] = [346, 262];
  const spine = `M${s(hip)}C${s(c1)} ${s(c2)} ${s(sh)}`;

  const dots = Array.from({ length: 13 }, (_, i) => {
    const u = i / 12;
    const cx =
      (1 - u) ** 3 * hip[0] +
      3 * (1 - u) ** 2 * u * c1[0] +
      3 * (1 - u) * u * u * c2[0] +
      u ** 3 * sh[0];
    const cy =
      (1 - u) ** 3 * hip[1] +
      3 * (1 - u) ** 2 * u * c1[1] +
      3 * (1 - u) * u * u * c2[1] +
      u ** 3 * sh[1];
    return <circle key={i} cx={cx.toFixed(1)} cy={cy.toFixed(1)} r={(6.4 - i * 0.16).toFixed(1)} />;
  });

  const markPoints: Array<[number, number]> = [
    [172, 226],
    [300, 332],
    [404, 322],
    [430, 476],
    [206, 176],
    [240, 270],
    [226, 92],
  ];

  return (
    <svg
      viewBox="60 30 500 480"
      className="block h-auto w-full"
      role="img"
      aria-label={`Side view of a person sitting, ${
        t > 0.6 ? 'back supported' : t < 0.3 ? 'slouched' : 'part way'
      }`}
    >
      <ellipse cx="290" cy="492" rx="210" ry="12" fill="#2e2874" opacity=".12" />
      <path
        d="M126 158Q112 300 138 384H372"
        fill="none"
        stroke="#c2c5e6"
        strokeWidth="13"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M252 390V476M190 484H314" stroke="#c2c5e6" strokeWidth="13" strokeLinecap="round" />
      <g opacity={Number(t.toFixed(2))}>
        <path
          d="M160 204Q150 300 176 366H330"
          fill="none"
          stroke="#2e2874"
          strokeWidth="13"
          strokeLinecap="round"
        />
        <path
          d="M174 226Q170 280 178 314"
          stroke="#fdb913"
          strokeWidth="16"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <path d="M372 246H540M520 246V484" stroke="#c2c5e6" strokeWidth="10" strokeLinecap="round" />
      <path
        d="M420 240H470L496 158"
        fill="none"
        stroke="#2e2874"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M${s(hip)}L${s(kn)}L404 462L436 470`} stroke="#3a338c" strokeWidth="42" />
        <path d={spine} stroke="#2e2874" strokeWidth="66" />
        <path d={`M${s(sh)}L${s(nk)}L${s(head)}`} stroke="#554db8" strokeWidth="28" />
      </g>
      <circle cx={head[0]} cy={head[1]} r="40" fill="#554db8" />
      <path
        d={`M${s([sh[0] + 6, sh[1] + 14])}L${s(el)}L${s(ha)}`}
        fill="none"
        stroke="#554db8"
        strokeWidth="24"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d={spine} fill="none" stroke="#fdb913" strokeWidth="3" opacity=".6" />
      <g fill="#fdb913">{dots}</g>
      {marks &&
        markPoints.map((q, i) => (
          <g key={i}>
            <circle cx={q[0]} cy={q[1]} r="16" fill="#fdb913" />
            <text
              x={q[0]}
              y={q[1] + 6}
              textAnchor="middle"
              fontSize="17"
              fontWeight="600"
              fill="#1a1550"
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
  const rad = (angle * Math.PI) / 180;
  const x = Math.cos(rad) * 62;
  const y = Math.sin(rad) * 62;
  return (
    <svg
      viewBox="0 0 520 420"
      className="block h-auto w-full"
      role="img"
      aria-label="Smart pedal under a desk"
    >
      <path d="M20 60H500" stroke="#c2c5e6" strokeWidth="16" strokeLinecap="round" />
      <path d="M470 60V390" stroke="#c2c5e6" strokeWidth="12" />
      <ellipse cx="260" cy="394" rx="190" ry="12" fill="#2e2874" opacity=".14" />
      <path
        d="M130 384H390M260 270L180 384M260 270L340 384"
        stroke="#2e2874"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="260" cy="262" r="78" fill="#ffffff" />
      <circle cx="260" cy="262" r="78" fill="none" stroke="#2e2874" strokeWidth="10" />
      <circle
        cx="260"
        cy="262"
        r="78"
        fill="none"
        stroke="#fdb913"
        strokeWidth="10"
        strokeDasharray={`${Math.min(1, turns / 20) * 490} 490`}
        transform="rotate(-90 260 262)"
      />
      <path
        d={`M${260 - x} ${262 - y}L${260 + x} ${262 + y}`}
        stroke="#524e7e"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <rect x={260 + x - 34} y={262 + y - 9} width="68" height="18" rx="7" fill="#fdb913" />
      <rect x={260 - x - 34} y={262 - y - 9} width="68" height="18" rx="7" fill="#fdb913" />
      <circle cx="260" cy="262" r="12" fill="#2e2874" />
      <rect
        x="222"
        y="118"
        width="76"
        height="46"
        rx="10"
        fill="#2e2874"
        stroke="#fdb913"
        strokeWidth="3"
      />
      <text x="260" y="149" textAnchor="middle" fill="#fdb913" fontSize="22" fontWeight="600">
        {turns}
      </text>
      <path d="M260 164V184" stroke="#2e2874" strokeWidth="8" />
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
          <path
            d="M1010 440V330Q1010 300 1040 300T1070 330V440z"
            fill="#fdb913"
          />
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
  return (
    <svg viewBox="0 0 300 200" aria-hidden="true" className="block w-full bg-[#2e2874]">
      {index === 0 && (
        <>
          <circle cx="80" cy="62" r="20" fill="#7b72ea" />
          <path
            d="M76 92Q64 130 80 160H140V196"
            stroke="#7b72ea"
            strokeWidth="30"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M170 118H290M280 118V200" stroke="#fdb913" strokeWidth="10" />
          <path d="M200 112H236L252 66" stroke="#fff" strokeWidth="7" fill="none" />
        </>
      )}
      {index === 1 && (
        <>
          <circle cx="150" cy="84" r="34" fill="#7b72ea" />
          <path
            d="M96 200Q92 128 128 108"
            stroke="#7b72ea"
            strokeWidth="40"
            fill="none"
            strokeLinecap="round"
          />
          <rect
            x="206"
            y="112"
            width="38"
            height="66"
            rx="7"
            fill="#fdb913"
            transform="rotate(16 225 145)"
          />
        </>
      )}
      {index === 2 && (
        <>
          <rect x="50" y="150" width="50" height="30" fill="#7b72ea" />
          <rect x="125" y="110" width="50" height="70" fill="#b9b5e6" />
          <rect x="200" y="46" width="50" height="134" fill="#fdb913" />
        </>
      )}
    </svg>
  );
}
