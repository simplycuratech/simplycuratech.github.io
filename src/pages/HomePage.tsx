import { useState } from 'react';
import BlurText from '@/components/BlurText';
import CountUp from '@/components/CountUp';
import ShinyText from '@/components/ShinyText';
import { PersonSvg, PlaceSceneSvg } from '@/components/Illustrations';
import { CylindricalCarousel } from '@/components/CylindricalCarousel';
import { ScrollShowcase3D } from '@/components/UltraFlex3D';
import { FEATURED_LOOP_IDS, PLACE_NAMES, PRODUCTS } from '@/data/siteData';

const POSTURE_ROWS = [
  ['Hips', 'Slide forward', 'Stay back'],
  ['Lower back', 'Rounds out', 'Keeps its curve'],
  ['Shoulders', 'Roll forward', 'Rest easy'],
  ['Head', 'Drifts ahead', 'In line'],
] as const;

interface HomePageProps {
  onNavigate: (hash: string) => void;
  onAddToCart: (id: string, qty: number) => void;
}

export function HomePage({ onNavigate, onAddToCart }: HomePageProps) {
  const [posture, setPosture] = useState(100);
  const [foldFrame, setFoldFrame] = useState(0);
  const [placeIdx, setPlaceIdx] = useState(0);

  const featuredFour = FEATURED_LOOP_IDS.map((id) => PRODUCTS.find((p) => p.id === id)).filter(
    (p): p is (typeof PRODUCTS)[number] => Boolean(p)
  );

  const t = posture / 100;

  return (
    <main>
      {/* Hero */}
      <section className="sc-hero-surface relative overflow-hidden border-b border-[#2e2874]/10 text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-4 px-[max(5vw,18px)] pt-6 lg:min-h-[min(64svh,560px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:gap-6 lg:pt-4">
          <div>
            <BlurText
              as="h1"
              text="Sit better. Anywhere."
              trigger="load"
              delay={75}
              stepDuration={0.34}
              blur={5}
              distance={20}
              className="text-[clamp(42px,6vw,78px)] font-medium leading-[1.03] tracking-[-0.03em] text-[#1a1550]"
            />
            <p className="mt-4 max-w-[34em] text-[clamp(18px,1.65vw,21px)] font-normal text-[#524e7e] lg:mb-7 lg:mt-4">
              <ShinyText
                text="Posture seats for adults and kids. No medicine. No straps. No batteries."
                color="#524e7e"
                shineColor="#2e2874"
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
                className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-md bg-[#2e2874] px-7 font-medium whitespace-nowrap text-white shadow-[0_8px_20px_rgba(46,40,116,0.18)] transition hover:bg-[#3f37a0] sm:flex-none"
              >
                Choose your seat
              </a>
              <a
                href="#explore-3d"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('explore-3d');
                }}
                className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-md bg-[#fdb913] px-7 font-medium whitespace-nowrap text-[#1a1550] shadow-[0_8px_20px_rgba(140,96,0,0.22)] transition hover:bg-[#ffcb4a] sm:flex-none"
              >
                See it work
              </a>
            </div>
          </div>

          <figure className="relative m-0">
            <img
              src="/img/left.webp"
              width={1088}
              height={1300}
              alt="SimplyCura foldable posture seat with a white shell and blue pads"
              className="relative mx-auto max-h-[42svh] w-full object-contain lg:max-h-[56svh]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[6%] bottom-[-1%] left-[8%] h-[9%] rounded-full bg-[radial-gradient(closest-side,rgba(46,40,116,0.18),transparent)]"
            />
          </figure>
        </div>

        {/* Key metrics with React Bits CountUp */}
        <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-5 px-[max(5vw,18px)] pt-5 pb-7 sm:grid-cols-4">
          <div>
            <b className="sc-num block text-[clamp(36px,4.4vw,54px)] font-light leading-none text-[#2e2874]">
              <CountUp to={6} duration={1.1} trigger="load" />
            </b>
            <span className="mt-1.5 block text-[15px] font-normal text-[#524e7e]">seats in the range</span>
          </div>
          <div>
            <b className="sc-num block text-[clamp(36px,4.4vw,54px)] font-light leading-none text-[#2e2874]">
              <CountUp to={1350} separator="," suffix="+" duration={1.6} trigger="load" />
            </b>
            <span className="mt-1.5 block text-[15px] font-normal text-[#524e7e]">units sold</span>
          </div>
          <div>
            <b className="sc-num block text-[clamp(36px,4.4vw,54px)] font-light leading-none text-[#2e2874]">
              <CountUp to={37} suffix="+" duration={1.3} trigger="load" />
            </b>
            <span className="mt-1.5 block text-[15px] font-normal text-[#524e7e]">dealers</span>
          </div>
          <div>
            <b className="sc-num block text-[clamp(36px,4.4vw,54px)] font-light leading-none text-[#2e2874]">
              <CountUp to={20} suffix="+" duration={1.3} trigger="load" />
            </b>
            <span className="mt-1.5 block text-[15px] font-normal text-[#524e7e]">
              doctors, physios and wellness partners
            </span>
          </div>
        </div>
      </section>

      {/* Scroll-Choreographed 3D Showcase — ZERO canvas buttons */}
      <ScrollShowcase3D onNavigateProduct={() => onNavigate('adult-foldable')} />

      {/* Interactive Posture Slider */}
      <section id="move" className="bg-white px-[max(5vw,18px)] py-[clamp(56px,8vw,120px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div>
            <PersonSvg t={t} />
          </div>
          <div>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em] text-balance text-[#1a1550]">
              Change the seat. Change the shape.
            </h2>
            <p className="mt-4 mb-7 max-w-[34em] text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              Drag to see what support does.
            </p>
            <input
              type="range"
              className="sc-range"
              min={0}
              max={100}
              value={posture}
              onChange={(e) => setPosture(Number(e.target.value))}
              aria-label="Posture, from slouched to supported"
            />
            <div className="flex justify-between text-[15px] text-[#524e7e]">
              <span>Slouched</span>
              <span>Supported</span>
            </div>
            <ul className="mt-6 grid list-none gap-1.5 p-0">
              {POSTURE_ROWS.map(([label, bad, good]) => (
                <li
                  key={label}
                  className="grid grid-cols-[110px_1fr] rounded-lg px-3 py-2.5 text-[16px] odd:bg-[#f5f5fb]"
                >
                  <span className="text-[#524e7e]">{label}</span>
                  <span className="font-medium text-[#1a1550]">{t < 0.5 ? bad : good}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Floor before/after pair */}
      <section className="bg-[#f5f5fb] pt-[clamp(48px,7vw,96px)] text-[#1a1550]">
        <h2 className="mx-auto max-w-[1240px] px-[max(5vw,18px)] pb-8 text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em] text-balance">
          Same floor. Same book. <span className="sc-highlight">Better back.</span>
        </h2>
        <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
          <figure className="relative m-0">
            <img
              src="/img/floor-slouch.webp"
              alt="A man reading on the floor with a rounded back"
              loading="lazy"
              className="block h-[clamp(240px,38vw,560px)] w-full object-cover"
            />
            <figcaption className="absolute bottom-4 left-4 rounded-md bg-[#2e2874] px-4 py-2 text-[15px] font-medium text-white">
              Without support
            </figcaption>
          </figure>
          <figure className="relative m-0">
            <img
              src="/img/floor-sit.webp"
              alt="The same man reading on the floor in a posture seat, back upright"
              loading="lazy"
              className="block h-[clamp(240px,38vw,560px)] w-full object-cover"
            />
            <figcaption className="absolute bottom-4 left-4 rounded-md bg-[#fdb913] px-4 py-2 text-[15px] font-medium text-[#1a1550]">
              With SimplyCura
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Cylindrical 4-variant loop showcasing pricing, numericals & add to cart */}
      <section className="bg-white px-[max(5vw,18px)] py-[clamp(56px,8vw,120px)] text-[#1a1550]">
        <div className="mx-auto max-w-[1240px]">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
            <div>
              <span className="mb-2 inline-block h-1 w-10 rounded-full bg-[#fdb913]" />
              <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
                Four signature seats.
              </h2>
              <p className="mt-2.5 max-w-[36em] text-[17px] text-[#524e7e]">
                Drag or step around the loop to compare pricing, cushion colors, and add straight to
                your cart.
              </p>
            </div>
            <a
              href="#posture"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('posture');
              }}
              className="inline-flex min-h-[48px] items-center justify-center rounded-md bg-[#eef0fa] px-7 font-medium whitespace-nowrap text-[#2e2874] transition hover:bg-[#dfe2f6]"
            >
              See all 6 seats
            </a>
          </div>

          <CylindricalCarousel
            products={featuredFour}
            onSelect={(id) => onNavigate(id)}
            onAddToCart={onAddToCart}
          />
        </div>
      </section>

      {/* Folding Demo */}
      <section className="border-y border-[#2e2874]/10 bg-[#f5f5fb] px-[max(5vw,18px)] py-[clamp(56px,8vw,120px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div className="relative isolate mx-auto aspect-square w-[min(460px,100%)] overflow-hidden rounded-2xl bg-[#f5f5fb]">
            <img
              key={foldFrame}
              src={`/img/${['fold0', 'fold1', 'fold2'][foldFrame]}.webp`}
              alt={['Adult foldable seat, open', 'Half folded', 'Folded flat'][foldFrame]}
              className="h-full w-full object-contain transition-opacity duration-200"
            />
          </div>
          <div>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em] text-balance">
              Folds down. Follows you.
            </h2>
            <p className="mt-4 mb-6 text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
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
            />
            <div className="flex justify-between text-[15px] text-[#524e7e]">
              <span>Open</span>
              <span>Folded</span>
            </div>
            <a
              href="#adult-foldable"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('adult-foldable');
              }}
              className="mt-7 inline-flex min-h-[52px] items-center justify-center rounded-md bg-[#2e2874] px-8 font-medium whitespace-nowrap text-white shadow-[0_8px_22px_rgba(46,40,116,0.16)] transition hover:bg-[#3f37a0]"
            >
              See Adult Foldable
            </a>
          </div>
        </div>
      </section>

      {/* Places Switcher */}
      <section>
        <div className="bg-white px-[max(5vw,18px)] pt-[clamp(48px,6vw,84px)] pb-7 text-[#1a1550]">
          <div className="mx-auto max-w-[1240px]">
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
              One support. Every seat.
            </h2>
            <div className="mt-6 flex flex-wrap gap-x-7 gap-y-2">
              {PLACE_NAMES.map((name, i) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={placeIdx === i}
                  onClick={() => setPlaceIdx(i)}
                  className={`min-h-[44px] border-b-[3px] bg-transparent p-0 text-[clamp(18px,2vw,23px)] font-medium whitespace-nowrap transition ${
                    placeIdx === i
                      ? 'border-[#fdb913] text-[#2e2874]'
                      : 'border-transparent text-[#524e7e] hover:text-[#2e2874]'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="relative h-[clamp(360px,54vw,640px)] overflow-hidden">
          <PlaceSceneSvg name={PLACE_NAMES[placeIdx]} />
          <img
            src="/img/front.webp"
            alt={`The posture seat in ${PLACE_NAMES[placeIdx]}`}
            className="absolute bottom-[15%] left-1/2 h-[44%] -translate-x-1/2 object-contain sm:h-[52%]"
          />
        </div>
      </section>

      {/* Sitting check teaser + Lakshmi R quote */}
      <section className="border-y border-[#2e2874]/10 bg-[#f5f5fb] px-[max(5vw,18px)] py-[clamp(56px,8vw,120px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
              How well do you sit?
            </h2>
            <p className="mt-4 mb-7 max-w-[34em] text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              Seven questions. One minute. One thing to fix today.
            </p>
            <a
              href="#check"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('check');
              }}
              className="inline-flex min-h-[52px] items-center justify-center rounded-md bg-[#fdb913] px-8 font-medium whitespace-nowrap text-[#1a1550] shadow-[0_8px_20px_rgba(140,96,0,0.22)] transition hover:bg-[#ffcb4a]"
            >
              Take the check
            </a>
          </div>
          <blockquote className="sc-quote m-0 grid justify-items-start gap-4 rounded-xl border border-[#2e2874]/10 bg-white p-[clamp(28px,3.2vw,44px)] pl-[clamp(36px,4vw,56px)] shadow-[0_10px_28px_rgba(46,40,116,0.06)]">
            <p className="sc-quote-text text-[clamp(22px,2.3vw,30px)] font-normal leading-[1.32] text-[#1a1550]">
              It gives me the support I need, and my back feels much more relaxed.”
            </p>
            <footer className="text-[16px] text-[#524e7e]">Lakshmi R, homemaker</footer>
            <a
              href="#doctors"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('doctors');
              }}
              className="py-1.5 text-[16px] font-medium text-[#2e2874] underline decoration-[#fdb913] decoration-2 underline-offset-4 hover:text-[#3f37a0]"
            >
              Read more stories
            </a>
          </blockquote>
        </div>
      </section>

      {/* Smart corrector teaser */}
      <section className="sc-hero-surface px-[max(5vw,18px)] py-[clamp(56px,8vw,120px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <img
            src="/img/smart.webp"
            alt="Concept picture of the smart posture corrector with sensors in the pads"
            loading="lazy"
            className="mx-auto max-h-[480px] w-full max-w-[420px] object-contain"
          />
          <div>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em] text-balance">
              Next: a seat that notices.
            </h2>
            <p className="mt-4 mb-7 max-w-[34em] text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              A smart corrector. A mobile app. A smart pedal. All in the works.
            </p>
            <a
              href="#solving"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('solving');
              }}
              className="inline-flex min-h-[52px] items-center justify-center rounded-md bg-[#2e2874] px-8 font-medium whitespace-nowrap text-white shadow-[0_8px_22px_rgba(46,40,116,0.16)] transition hover:bg-[#3f37a0]"
            >
              See what we are solving
            </a>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-[#fdb913] px-[max(5vw,18px)] py-[clamp(52px,7vw,96px)] text-[#1a1550]">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-7">
          <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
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
            className="inline-flex min-h-[52px] items-center justify-center rounded-md bg-[#2e2874] px-8 font-medium whitespace-nowrap text-white shadow-[0_8px_20px_rgba(140,96,0,0.24)] transition hover:bg-[#3f37a0]"
          >
            Choose your seat
          </a>
        </div>
      </section>
    </main>
  );
}
