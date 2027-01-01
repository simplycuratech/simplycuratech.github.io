import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import BlurText from '@/components/BlurText';
import CountUp from '@/components/CountUp';
import ShinyText from '@/components/ShinyText';
import { PersonSvg } from '@/components/Illustrations';
import { HeroCylindricalLoop } from '@/components/HeroCylindricalLoop';
import { PlacesVideoSection } from '@/components/PlacesVideoSection';
import { ProductCard } from '@/components/ProductCard';
import { TrustMarquee } from '@/components/TrustMarquee';
import { ScrollShowcase3D } from '@/components/UltraFlex3D';
import { FEATURED_LOOP_IDS, PRODUCTS } from '@/data/siteData';

const POSTURE_ROWS = [
  ['Lower back', 'Higher risk of discomfort', 'Better lumbar support'],
  ['Neck & upper back', 'Higher risk of pain', 'Reduced postural strain'],
  ['Eye comfort', 'Potentially increased eye strain', 'Better screen positioning'],
  ['Productivity', 'Discomfort can affect focus', 'Better sitting comfort'],
] as const;

interface HomePageProps {
  onNavigate: (hash: string) => void;
  onAddToCart: (id: string, qty: number) => void;
}

export function HomePage({ onNavigate, onAddToCart }: HomePageProps) {
  const [posture, setPosture] = useState(100);
  const [smoothPosture, setSmoothPosture] = useState(100);
  const [foldFrame, setFoldFrame] = useState(0);
  const posturePosRef = useRef(100);
  const postureVelRef = useRef(0);
  const reducedMotion = useReducedMotion();

  // Critically damped 60fps spring so dragging or toggling the posture slider stays silky
  useEffect(() => {
    if (reducedMotion) {
      posturePosRef.current = posture;
      postureVelRef.current = 0;
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const force = -200 * (posturePosRef.current - posture) - 26 * postureVelRef.current;
      postureVelRef.current += force * dt;
      posturePosRef.current += postureVelRef.current * dt;

      if (
        Math.abs(posture - posturePosRef.current) < 0.08 &&
        Math.abs(postureVelRef.current) < 0.08
      ) {
        posturePosRef.current = posture;
        postureVelRef.current = 0;
        setSmoothPosture(posture);
        return;
      }

      setSmoothPosture(posturePosRef.current);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [posture, reducedMotion]);

  const featuredFour = FEATURED_LOOP_IDS.map((id) => PRODUCTS.find((p) => p.id === id)).filter(
    (p): p is (typeof PRODUCTS)[number] => Boolean(p)
  );

  const activePosture = reducedMotion ? posture : smoothPosture;
  const t = Math.max(0, Math.min(1, activePosture / 100));
  const isSupported = posture >= 50;

  return (
    <main id="main-content" tabIndex={-1}>
      {/* Hero */}
      <section className="sc-hero-surface relative overflow-hidden border-b border-[#0e0b2b]/10 text-[#0e0b2b]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-4 px-[max(5vw,18px)] pt-7 lg:min-h-[min(64svh,540px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:gap-8 lg:pt-5">
          <div>
            <BlurText
              as="h1"
              text="Sit better. Anywhere."
              trigger="load"
              delay={70}
              stepDuration={0.32}
              blur={4}
              distance={18}
              className="text-[clamp(44px,6.2vw,82px)] font-semibold leading-[0.98] tracking-[-0.04em] text-[#0e0b2b]"
            />
            <p className="mt-5 max-w-[34em] text-[clamp(18px,1.6vw,21px)] font-normal leading-snug text-[#4f4b74] lg:mb-8 lg:mt-5">
              <ShinyText
                text="Posture seats for adults and kids. No medicine. No straps. No batteries."
                color="#4f4b74"
                shineColor="#0e0b2b"
                speed={4.5}
                delay={3}
                shineWidth={32}
                trigger="loop"
              />
            </p>
            <div className="mt-6 flex flex-wrap gap-3 lg:mt-0">
              <a
                href="#posture"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('posture');
                }}
                className="inline-flex min-h-[50px] flex-1 items-center justify-center rounded-[3px] bg-[#0e0b2b] px-7 text-[15px] font-medium tracking-[0.01em] whitespace-nowrap text-white shadow-[0_10px_24px_rgba(14,11,43,0.2)] transition hover:bg-[#2e2874] sm:flex-none"
              >
                Choose your seat
              </a>
              <a
                href="#explore-3d"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('explore-3d');
                }}
                className="inline-flex min-h-[50px] flex-1 items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white px-7 text-[15px] font-medium tracking-[0.01em] whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-[#f4f4f9] sm:flex-none"
              >
                Explore 3D assembly
              </a>
            </div>
          </div>

          <div className="relative m-0">
            <HeroCylindricalLoop
              products={featuredFour}
              onSelect={(id) => onNavigate(id)}
              onAddToCart={onAddToCart}
            />
          </div>
        </div>

        {/* Architectural 4-column spec strip */}
        <div className="mt-6 border-t border-[#0e0b2b]/10 bg-white/80">
          <div className="mx-auto grid max-w-[1240px] grid-cols-2 px-[max(5vw,18px)] sm:grid-cols-4 sm:divide-x sm:divide-[#0e0b2b]/10">
            <div className="py-5 pr-4">
              <b className="sc-num block text-[clamp(32px,3.8vw,46px)] font-medium leading-none tracking-[-0.03em] text-[#0e0b2b]">
                <CountUp to={6} duration={1.1} trigger="load" />
              </b>
              <span className="mt-1.5 block text-[14px] font-normal text-[#4f4b74]">seats in the range</span>
            </div>
            <div className="py-5 sm:px-6">
              <b className="sc-num block text-[clamp(32px,3.8vw,46px)] font-medium leading-none tracking-[-0.03em] text-[#0e0b2b]">
                <CountUp to={1350} separator="," suffix="+" duration={1.6} trigger="load" />
              </b>
              <span className="mt-1.5 block text-[14px] font-normal text-[#4f4b74]">units sold</span>
            </div>
            <div className="py-5 pr-4 sm:px-6">
              <b className="sc-num block text-[clamp(32px,3.8vw,46px)] font-medium leading-none tracking-[-0.03em] text-[#0e0b2b]">
                <CountUp to={37} suffix="+" duration={1.3} trigger="load" />
              </b>
              <span className="mt-1.5 block text-[14px] font-normal text-[#4f4b74]">active dealers</span>
            </div>
            <div className="py-5 sm:pl-6">
              <b className="sc-num block text-[clamp(32px,3.8vw,46px)] font-medium leading-none tracking-[-0.03em] text-[#0e0b2b]">
                <CountUp to={20} suffix="+" duration={1.3} trigger="load" />
              </b>
              <span className="mt-1.5 block text-[14px] font-normal text-[#4f4b74]">
                doctors, physios &amp; partners
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Scroll-Choreographed 3D Showcase — ZERO canvas buttons */}
      <ScrollShowcase3D onNavigateProduct={() => onNavigate('adult-foldable')} />

      {/* Interactive Posture Slider — compact, single-viewport footprint */}
      <section id="move" className="bg-white px-[max(5vw,18px)] py-[clamp(36px,4.5vw,60px)] text-[#0e0b2b]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(20px,4vw,56px)] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]">
          <div className="mx-auto w-full max-w-[360px] rounded-[3px] border border-[#0e0b2b]/10 bg-[#f4f4f9] p-3 lg:max-w-[390px]">
            <PersonSvg t={t} />
          </div>
          <div>
            <h2 className="text-[clamp(28px,3.6vw,44px)] font-semibold leading-[1.05] tracking-[-0.03em] text-balance text-[#0e0b2b]">
              Change the seat. Change the shape.
            </h2>
            <p className="mt-2 mb-4 max-w-[36ch] text-[clamp(15px,1.3vw,18px)] font-normal text-[#4f4b74]">
              Drag to see what lumbar support does.
            </p>
            <input
              type="range"
              className="sc-range"
              min={0}
              max={100}
              value={posture}
              onChange={(e) => setPosture(Number(e.target.value))}
              aria-label="Posture, from slouched to supported"
              aria-valuetext={t < 0.5 ? `Slouched (${posture}%)` : `Supported (${posture}%)`}
            />
            <div className="flex justify-between text-[13px] font-medium text-[#4f4b74]">
              <button
                type="button"
                onClick={() => setPosture(0)}
                aria-pressed={!isSupported}
                className={`rounded-[2px] px-2.5 py-0.5 transition ${
                  !isSupported ? 'bg-[#0e0b2b] text-white' : 'text-[#4f4b74] hover:text-[#0e0b2b]'
                }`}
              >
                Slouched
              </button>
              <span className="sc-num text-[12px] font-semibold text-[#4f4b74]">
                {Math.round(activePosture)}% supported
              </span>
              <button
                type="button"
                onClick={() => setPosture(100)}
                aria-pressed={isSupported}
                className={`rounded-[2px] px-2.5 py-0.5 transition ${
                  isSupported
                    ? 'bg-[#fdb913] font-semibold text-[#0e0b2b]'
                    : 'text-[#4f4b74] hover:text-[#0e0b2b]'
                }`}
              >
                Supported
              </button>
            </div>
            <ul
              aria-live="polite"
              className="mt-4 grid list-none grid-cols-1 gap-px border border-[#0e0b2b]/10 bg-[#0e0b2b]/10 p-0 sm:grid-cols-2"
            >
              {POSTURE_ROWS.map(([label, bad, good]) => (
                <li
                  key={label}
                  className="flex flex-col justify-center bg-white px-3.5 py-2.5 text-[14px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-[#4f4b74]">{label}</span>
                    <span
                      className={`text-[11px] font-semibold ${
                        isSupported ? 'text-[#8c6100]' : 'text-[#4f4b74]'
                      }`}
                    >
                      {isSupported ? 'Supported' : 'Slouched'}
                    </span>
                  </div>
                  <span
                    className={`mt-0.5 font-semibold leading-snug transition-colors duration-150 ${
                      isSupported ? 'text-[#0e0b2b]' : 'text-[#2e2874]'
                    }`}
                  >
                    {isSupported ? good : bad}
                  </span>
                  <div
                    aria-hidden="true"
                    className="mt-2 h-[2px] w-full overflow-hidden bg-[#0e0b2b]/10"
                  >
                    <div
                      className="sc-progress-fill h-full w-full origin-left"
                      style={{ transform: `scaleX(${t.toFixed(3)})` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* One support. Every seat. — optimised looping video (no pause button) */}
      <PlacesVideoSection />

      {/* Full range horizontal strip */}
      <section className="bg-white px-[max(5vw,18px)] py-[clamp(56px,8vw,112px)] text-[#0e0b2b]">
        <div className="mx-auto max-w-[1240px]">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <h2 className="text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.03em]">
              One for every body.
            </h2>
            <a
              href="#posture"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('posture');
              }}
              className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white px-7 text-[14px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-[#f4f4f9]"
            >
              See the range
            </a>
          </div>

          <div
            tabIndex={0}
            aria-label="Product range"
            className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4"
          >
            {PRODUCTS.map((p) => (
              <div key={p.id} className="w-[min(300px,74vw)] shrink-0 snap-start">
                <ProductCard product={p} onSelect={(id) => onNavigate(id)} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Folding Demo */}
      <section className="border-y border-[#0e0b2b]/10 bg-[#f4f4f9] px-[max(5vw,18px)] py-[clamp(56px,8vw,112px)] text-[#0e0b2b]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div className="relative isolate mx-auto aspect-square w-[min(460px,100%)] overflow-hidden rounded-[3px] border border-[#0e0b2b]/10 bg-white">
            <img
              key={foldFrame}
              src={`/img/${['fold0', 'fold1', 'fold2'][foldFrame]}.webp`}
              alt={['Adult foldable seat, open', 'Half folded', 'Folded flat'][foldFrame]}
              className="h-full w-full object-contain p-4 transition-opacity duration-200"
            />
          </div>
          <div>
            <h2 className="text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance">
              Folds down. Follows you.
            </h2>
            <p className="mt-4 mb-6 text-[clamp(18px,1.6vw,21px)] font-normal text-[#4f4b74]">
              Slide to fold it.
            </p>
            <input
              type="range"
              className="sc-range"
              min={0}
              max={2}
              step={1}
              value={foldFrame}
              onChange={(e) => setFoldFrame(Number(e.target.value))}
              aria-label="Fold the seat"
              aria-valuetext={['Open', 'Half folded', 'Folded flat'][foldFrame]}
            />
            <div className="flex justify-between text-[14px] font-medium text-[#4f4b74]">
              <span>Open</span>
              <span>Folded</span>
            </div>
            <a
              href="#adult-foldable"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('adult-foldable');
              }}
              className="mt-7 inline-flex min-h-[50px] items-center justify-center rounded-[3px] bg-[#0e0b2b] px-8 text-[15px] font-medium whitespace-nowrap text-white shadow-[0_10px_24px_rgba(14,11,43,0.18)] transition hover:bg-[#2e2874]"
            >
              See Adult Foldable
            </a>
          </div>
        </div>
      </section>

      {/* Sitting check teaser + Lakshmi R quote */}
      <section className="bg-white px-[max(5vw,18px)] py-[clamp(56px,8vw,112px)] text-[#0e0b2b]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div>
            <h2 className="text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.03em]">
              How well do you sit?
            </h2>
            <p className="mt-4 mb-7 max-w-[34em] text-[clamp(18px,1.6vw,21px)] font-normal text-[#4f4b74]">
              Seven questions. One minute. One thing to fix today.
            </p>
            <a
              href="#check"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('check');
              }}
              className="inline-flex min-h-[50px] items-center justify-center rounded-[3px] bg-[#fdb913] px-8 text-[15px] font-semibold whitespace-nowrap text-[#0e0b2b] shadow-[0_10px_24px_rgba(118,82,0,0.2)] transition hover:bg-[#ffca45]"
            >
              Take the check
            </a>
          </div>
          <blockquote className="sc-quote m-0 grid justify-items-start gap-4 rounded-[3px] border border-[#0e0b2b]/12 bg-white p-[clamp(28px,3.2vw,44px)] pl-[clamp(38px,4.2vw,58px)] shadow-[0_12px_28px_rgba(14,11,43,0.06)]">
            <p className="sc-quote-text text-[clamp(22px,2.2vw,28px)] font-normal leading-[1.3] text-[#0e0b2b]">
              It gives me the support I need, and my back feels much more relaxed.”
            </p>
            <footer className="text-[15px] font-medium text-[#4f4b74]">Lakshmi R, homemaker</footer>
            <a
              href="#doctors"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('doctors');
              }}
              className="inline-flex min-h-[40px] items-center rounded-[2px] border border-[#0e0b2b]/16 bg-[#f4f4f9] px-4 text-[14px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-white"
            >
              Read more stories
            </a>
          </blockquote>
        </div>
      </section>

      {/* Smart corrector teaser */}
      <section className="sc-hero-surface px-[max(5vw,18px)] py-[clamp(56px,8vw,112px)] text-[#0e0b2b]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <img
            src="/img/smart.webp"
            alt="Concept picture of the smart posture corrector with sensors in the pads"
            loading="lazy"
            className="mx-auto max-h-[480px] w-full max-w-[420px] object-contain"
          />
          <div>
            <h2 className="text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance">
              Next: a seat that notices.
            </h2>
            <p className="mt-4 mb-7 max-w-[34em] text-[clamp(18px,1.6vw,21px)] font-normal text-[#4f4b74]">
              A smart corrector. A mobile app. A smart pedal. All in the works.
            </p>
            <a
              href="#solving"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('solving');
              }}
              className="inline-flex min-h-[50px] items-center justify-center rounded-[3px] bg-[#0e0b2b] px-8 text-[15px] font-medium whitespace-nowrap text-white shadow-[0_10px_24px_rgba(14,11,43,0.18)] transition hover:bg-[#2e2874]"
            >
              See what we are solving
            </a>
          </div>
        </div>
      </section>

      {/* Right-to-left looping example companies trust strip */}
      <TrustMarquee />

      {/* Final CTA — sleek obsidian-indigo band with electric amber button */}
      <section className="sc-dark-focus bg-[#0e0b2b] px-[max(5vw,18px)] py-[clamp(56px,7.5vw,96px)] text-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-7">
          <h2 className="text-[clamp(36px,4.8vw,62px)] font-semibold leading-[0.98] tracking-[-0.035em]">
            No medicine.
            <br />
            Just better sitting.
          </h2>
          <a
            href="#posture"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('posture');
            }}
            className="inline-flex min-h-[52px] items-center justify-center rounded-[3px] bg-[#fdb913] px-9 text-[15px] font-semibold tracking-[0.01em] whitespace-nowrap text-[#0e0b2b] shadow-[0_10px_26px_rgba(253,185,19,0.22)] transition hover:bg-[#ffca45]"
          >
            Choose your seat
          </a>
        </div>
      </section>
    </main>
  );
}
