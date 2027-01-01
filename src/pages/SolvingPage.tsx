import { useEffect, useRef, useState } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import BlurText from '@/components/BlurText';
import { PedalSvg } from '@/components/Illustrations';

interface SolvingPageProps {
  onNavigate: (hash: string) => void;
}

export function SolvingPage({ onNavigate }: SolvingPageProps) {
  const [lean, setLean] = useState(20);
  const [steps, setSteps] = useState(5200);
  const [turns, setTurns] = useState(0);
  const [pedalAngle, setPedalAngle] = useState(0);
  const [email, setEmail] = useState('');
  const [waitMsg, setWaitMsg] = useState('');
  const [waitError, setWaitError] = useState('');
  const remainingRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const score = Math.round(98 - lean * 0.7);
  const slouchBad = score < 60;

  const goal = 8000;
  const ringFrac = Math.min(1, steps / goal);
  const ringCirc = 2 * Math.PI * 88;
  const goalDone = steps >= goal;

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePedal = () => {
    setTurns((prev) => (prev >= 20 ? 1 : prev + 1));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    remainingRef.current += 360;
    const stepAnim = () => {
      if (remainingRef.current <= 0) {
        rafRef.current = null;
        return;
      }
      const chunk = Math.min(remainingRef.current, 18);
      remainingRef.current -= chunk;
      setPedalAngle((a) => a + chunk);
      rafRef.current = requestAnimationFrame(stepAnim);
    };
    if (rafRef.current === null) rafRef.current = requestAnimationFrame(stepAnim);
  };

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="sc-hero-surface border-b border-[#2e2874]/10 px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto max-w-[1240px]">
          <BlurText
            as="h1"
            text="What we are solving?"
            trigger="load"
            delay={70}
            blur={8}
            distance={24}
            className="text-[clamp(40px,6vw,78px)] font-medium leading-[1.04] tracking-[-0.03em] text-[#1a1550]"
          />
          <p className="mt-5 mb-8 max-w-[34em] text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
            People sit too long, move too little, and never see it happening. Three products will
            change that.
          </p>
          <div className="flex flex-wrap gap-3">
            {[
              ['smart', 'Smart corrector'],
              ['app', 'Mobile app'],
              ['pedal', 'Smart pedal'],
              ['catalogue', 'Catalogue'],
            ].map(([hash, label]) => (
              <a
                key={hash}
                href={`#${hash}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(hash);
                }}
                className="inline-flex min-h-[48px] items-center justify-center rounded-[3px] border border-[#0e0b2b]/16 bg-white px-7 text-[14px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-[#0e0b2b] hover:text-white"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Smart Corrector */}
      <section id="smart" className="border-b border-[#2e2874]/10 bg-[#f5f5fb] px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div
            className={`rounded-2xl border-2 p-6 text-center transition ${
              slouchBad ? 'sc-buzz border-[#fdb913] bg-[#fdb913]/18' : 'border-transparent bg-white shadow-[0_8px_24px_rgba(46,40,116,0.06)]'
            }`}
          >
            <img
              src="/img/smart.webp"
              alt="Concept picture of the smart posture corrector"
              className="mx-auto max-h-[420px] w-full max-w-[380px] object-contain"
            />
            <p className="mt-4 min-h-[1.6em] text-[22px] font-medium text-[#2e2874]">
              {slouchBad ? 'Alert: Slouching detected — sit back.' : 'Status: Posture aligned.'}
            </p>
          </div>
          <div>
            <span className="mb-4 inline-block rounded bg-[#fdb913] px-3 py-1 text-[14px] font-medium text-[#1a1550]">
              Coming soon
            </span>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
              It feels you slouch. It tells you.
            </h2>
            <p className="mt-4 text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              Sensors read your posture. A gentle buzz brings you back.
            </p>
            <div className="my-5 flex flex-wrap items-baseline gap-3.5">
              <b className="sc-num text-[clamp(58px,7.5vw,96px)] font-light leading-none tracking-[-0.04em] text-[#2e2874]">
                {score}
              </b>
              <span className="text-[19px] text-[#524e7e]">posture score</span>
            </div>
            <input
              type="range"
              className="sc-range"
              min={0}
              max={100}
              value={lean}
              onChange={(e) => setLean(Number(e.target.value))}
              aria-label="Slouch amount"
              aria-valuetext={`Posture score ${score} — ${slouchBad ? 'Slouching detected' : 'Posture aligned'}`}
            />
            <div className="flex justify-between text-[15px] text-[#524e7e]">
              <span>Sitting well</span>
              <span>Slouching</span>
            </div>
            <ul className="mt-6 grid list-none gap-1.5 p-0 text-[16px]">
              {[
                'Tracks posture in real time',
                'Buzz and light alerts',
                'Trends in the mobile app',
                'Rechargeable, light, easy to carry',
              ].map((item) => (
                <li key={item} className="rounded-lg bg-white/85 px-4 py-2.5">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Mobile App */}
      <section id="app" className="bg-white px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div>
            <span className="mb-4 inline-block rounded bg-[#fdb913] px-3 py-1 text-[14px] font-medium text-[#1a1550]">
              In design
            </span>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
              Walk more. Win more.
            </h2>
            <p className="mt-4 text-[clamp(18px,1.7vw,22px)] font-light text-[#5b5788]">
              A simple app that turns daily steps into a game. Posture joins later.
            </p>
            <ul className="mt-6 grid list-none gap-1.5 p-0 text-[16px]">
              {[
                'One ring. One daily goal.',
                'Streaks and badges',
                'Friends and office challenges',
                'One virtual walk: Bengaluru to Mumbai',
                'Later: steps and posture in one place',
              ].map((item) => (
                <li key={item} className="rounded-lg bg-[#f5f5fb] px-4 py-2.5">
                  {item}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setSteps((s) => (s >= 11000 ? 5200 : s + 600))}
              className="mt-6 inline-flex min-h-[52px] items-center justify-center rounded-md bg-[#2e2874] px-8 font-medium whitespace-nowrap text-white transition hover:bg-[#3f37a0]"
            >
              {steps >= 11000 ? 'Start again' : 'Tap to walk'}
            </button>
          </div>

          <div
            aria-live="polite"
            className="mx-auto grid w-[min(330px,100%)] gap-5 rounded-[42px] border-[10px] border-[#06041a] bg-[#120e38] px-5 py-7 text-white shadow-[0_24px_56px_rgba(46,40,116,0.28)]"
          >
            <div className="relative">
              <svg viewBox="0 0 200 200" className="block w-full">
                <circle cx="100" cy="100" r="88" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="16" />
                <circle
                  cx="100"
                  cy="100"
                  r="88"
                  fill="none"
                  stroke="#fdb913"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeDasharray={`${ringCirc * ringFrac} ${ringCirc}`}
                  transform="rotate(-90 100 100)"
                />
              </svg>
              <div className="absolute inset-0 grid place-content-center text-center">
                <b className="text-[40px] font-normal leading-none">
                  {steps.toLocaleString('en-IN')}
                </b>
                <span className="mt-1 text-[14px] text-[#c9c5f2]">of 8,000 steps</span>
              </div>
            </div>

            <div className="flex justify-between">
              {'MTWTFSS'.split('').map((d, i) => (
                <i
                  key={i}
                  className={`grid h-[30px] w-[30px] place-items-center rounded-full text-[13px] not-italic ${
                    i < 4 || (i === 4 && goalDone)
                      ? 'bg-[#fdb913] font-semibold text-[#1a1550]'
                      : 'bg-white/14 text-white'
                  }`}
                >
                  {d}
                </i>
              ))}
            </div>

            <p className="text-center text-[15px]">
              {goalDone ? 'Goal hit. 5-day streak!' : '4-day streak. Keep it alive.'}
            </p>

            <div className="grid grid-cols-3 gap-2 text-center text-[13px]">
              <span className="rounded-lg bg-[#5a50d6] px-1 py-2.5 text-white">First 5K</span>
              <span
                className={`rounded-lg px-1 py-2.5 ${
                  goalDone ? 'bg-[#5a50d6] text-white' : 'bg-white/[0.08] text-[#a9a4dc]'
                }`}
              >
                Goal day
              </span>
              <span
                className={`rounded-lg px-1 py-2.5 ${
                  steps >= 10000 ? 'bg-[#5a50d6] text-white' : 'bg-white/[0.08] text-[#a9a4dc]'
                }`}
              >
                10K club
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Smart Pedal */}
      <section id="pedal" className="border-t border-[#2e2874]/10 bg-[#f5f5fb] px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div>
            <PedalSvg angle={pedalAngle} turns={turns} />
          </div>
          <div>
            <span className="mb-4 inline-block rounded bg-[#fdb913] px-3 py-1 text-[14px] font-medium text-[#1a1550]">
              Concept
            </span>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
              Move while you sit.
            </h2>
            <p className="mt-4 text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              A small smart pedal that fits under your desk.
            </p>
            <div className="my-5 flex flex-wrap items-baseline gap-3.5">
              <b className="text-[clamp(58px,7.5vw,96px)] font-light leading-none tracking-[-0.04em] text-[#2e2874]">
                {turns}
              </b>
              <span className="text-[19px] text-[#524e7e]">
                {turns >= 20 ? 'turns. Goal hit.' : 'turns. Go for 20.'}
              </span>
            </div>
            <button
              type="button"
              onClick={handlePedal}
              className="inline-flex min-h-[52px] items-center justify-center rounded-md bg-[#fdb913] px-8 font-medium whitespace-nowrap text-[#1a1550] shadow-[0_8px_22px_rgba(253,185,19,0.28)] transition hover:bg-[#ffcb4a]"
            >
              Tap to pedal
            </button>
            <ul className="mt-6 grid list-none gap-1.5 p-0 text-[16px]">
              {[
                'Adjustable resistance',
                'Speed, distance, calories, active minutes',
                'Syncs with the same app',
              ].map((item) => (
                <li key={item} className="rounded-lg bg-white/85 px-4 py-2.5">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Catalogue & NeuroZenX (Preview placeholders) */}
      <section
        id="catalogue"
        aria-labelledby="catalogue-heading"
        className="border-t border-[#0e0b2b]/10 bg-white px-[max(5vw,18px)] py-[clamp(48px,6.5vw,84px)] text-[#0e0b2b]"
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2
              id="catalogue-heading"
              className="text-[clamp(30px,4vw,48px)] font-semibold leading-[1.04] tracking-[-0.03em] text-[#0e0b2b]"
            >
              Catalogue &amp; partner ecosystem.
            </h2>
            <p className="max-w-[38ch] text-[14px] text-[#4f4b74]">
              Preview placeholders &mdash; the final catalogue PDF and website link will be added
              before launch.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-[3px] border border-dashed border-[#0e0b2b]/22 bg-[#f4f4f9] p-6 sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#0e0b2b]/14 bg-white text-[#0e0b2b]">
                    <FileText size={19} aria-hidden="true" />
                  </span>
                  <span className="rounded-[2px] border border-[#0e0b2b]/16 bg-white px-2.5 py-1 text-[12px] font-semibold text-[#4f4b74]">
                    Preview placeholder
                  </span>
                </div>
                <h3 className="mt-5 text-[24px] font-semibold tracking-[-0.02em] text-[#0e0b2b]">
                  Product catalogue
                </h3>
                <p className="mt-2 max-w-[42ch] text-[15px] leading-relaxed text-[#4f4b74]">
                  Downloadable catalogue covering SimplyCura posture seats, dimensions, weights,
                  and upcoming smart wellness line.
                </p>
              </div>
              <div className="mt-6">
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="inline-flex min-h-[46px] cursor-not-allowed items-center justify-center rounded-[3px] border border-[#0e0b2b]/16 bg-white px-6 text-[14px] font-medium whitespace-nowrap text-[#4f4b74]"
                >
                  Catalogue PDF coming soon
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[3px] border border-dashed border-[#0e0b2b]/22 bg-[#f4f4f9] p-6 sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#0e0b2b]/14 bg-[#0e0b2b] text-[#fdb913]">
                    <ExternalLink size={19} aria-hidden="true" />
                  </span>
                  <span className="rounded-[2px] border border-[#0e0b2b]/16 bg-white px-2.5 py-1 text-[12px] font-semibold text-[#4f4b74]">
                    Preview placeholder
                  </span>
                </div>
                <h3 className="mt-5 text-[24px] font-semibold tracking-[-0.02em] text-[#0e0b2b]">
                  NeuroZenX
                </h3>
                <p className="mt-2 max-w-[42ch] text-[15px] leading-relaxed text-[#4f4b74]">
                  Direct hyperlink to the NeuroZenX website will be connected here once the final
                  URL is confirmed.
                </p>
              </div>
              <div className="mt-6">
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="inline-flex min-h-[46px] cursor-not-allowed items-center gap-2 rounded-[3px] border border-[#0e0b2b]/16 bg-white px-6 text-[14px] font-medium whitespace-nowrap text-[#4f4b74]"
                >
                  <span>NeuroZenX website (link to add)</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Waitlist (preview only) */}
      <section className="sc-dark-focus bg-[#0e0b2b] px-[max(5vw,18px)] py-[clamp(52px,7vw,92px)] text-white">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.03em]">
            Be first to know.
          </h2>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = email.trim();
              if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
                setWaitMsg('');
                setWaitError('Enter a valid email address (for example, name@example.com).');
                return;
              }
              setWaitError('');
              setWaitMsg(
                'Preview only: your email was not saved. Early access opens with the live store.'
              );
            }}
            className="mt-6 flex max-w-[480px] flex-wrap gap-2.5"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (waitError) setWaitError('');
                if (waitMsg) setWaitMsg('');
              }}
              placeholder="Your email"
              aria-label="Your email"
              aria-invalid={Boolean(waitError)}
              aria-describedby={waitError ? 'waitlist-feedback' : undefined}
              className={`min-h-[50px] flex-[1_1_220px] rounded-[3px] border bg-white px-4 text-[#0e0b2b] placeholder:text-[#4f4b74] ${
                waitError ? 'border-[#fdb913] ring-2 ring-[#fdb913]/50' : 'border-white/20'
              }`}
            />
            <button
              type="submit"
              className="inline-flex min-h-[50px] items-center justify-center rounded-[3px] bg-[#fdb913] px-7 text-[15px] font-semibold whitespace-nowrap text-[#0e0b2b] transition hover:bg-[#ffca45]"
            >
              Tell me first
            </button>
          </form>
          <p
            id="waitlist-feedback"
            role={waitError ? 'alert' : 'status'}
            className={`mt-3 min-h-[1.5em] text-[14px] ${
              waitError ? 'font-semibold text-[#fdb913]' : 'text-white/80'
            }`}
          >
            {waitError || waitMsg}
          </p>
        </div>
      </section>

      <div className="border-t border-[#2e2874]/10 bg-[#f5f5fb] px-4 py-2.5 text-center text-[14px] text-[#524e7e]">
        These products are in development. Features and looks may change. Sample numbers shown.
      </div>
    </main>
  );
}
