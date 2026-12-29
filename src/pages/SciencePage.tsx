import { useState } from 'react';
import BlurText from '@/components/BlurText';
import CountUp from '@/components/CountUp';
import { NeckSvg, PersonSvg } from '@/components/Illustrations';
import { CHECK_QUESTIONS, SEVEN_POINTS } from '@/data/siteData';

const NECK_LOAD: Record<number, number> = { 0: 5, 15: 12, 30: 18, 45: 22, 60: 27 };

interface SciencePageProps {
  onNavigate: (hash: string) => void;
}

export function SciencePage({ onNavigate }: SciencePageProps) {
  const [tilt, setTilt] = useState(45);
  const [answers, setAnswers] = useState<boolean[]>([]);

  const n = answers.length;
  const yesCount = answers.filter(Boolean).length;
  const firstNo = answers.findIndex((a) => !a);

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="sc-hero-surface border-b border-[#2e2874]/10 px-[max(5vw,18px)] py-[clamp(44px,6vw,88px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <BlurText
              as="h1"
              text="Sit well. Move often."
              trigger="load"
              delay={70}
              blur={8}
              distance={24}
              className="text-[clamp(40px,6vw,78px)] font-medium leading-[1.04] tracking-[-0.03em] text-[#1a1550]"
            />
            <p className="mt-5 mb-7 max-w-[30em] text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              Sitting is not the problem. Sitting badly for hours is.
            </p>
            <a
              href="#check"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('check');
              }}
              className="inline-flex min-h-[50px] items-center justify-center rounded-[3px] bg-[#0e0b2b] px-8 text-[15px] font-medium whitespace-nowrap text-white shadow-[0_10px_22px_rgba(14,11,43,0.18)] transition hover:bg-[#2e2874]"
            >
              Check how you sit
            </a>
          </div>
          <div>
            <PersonSvg t={1} marks />
          </div>
        </div>
      </section>

      <section className="bg-[#f5f5fb] px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
              Seven points. One good seat.
            </h2>
            <p className="mt-4 text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              Match the numbers to the figure above.
            </p>
          </div>
          <ol className="grid list-none gap-2 p-0">
            {SEVEN_POINTS.map((pt, i) => (
              <li
                key={pt.title}
                className="grid grid-cols-[38px_1fr] items-center gap-3.5 rounded-xl bg-white/85 px-4 py-3"
              >
                <i className="sc-num grid h-8 w-8 place-items-center rounded-full bg-[#fdb913] font-semibold not-italic text-[#1a1550]">
                  {i + 1}
                </i>
                <span>
                  <b className="font-medium text-[#2e2874]">{pt.title}.</b> {pt.desc}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-white px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
            Backs need better seats.
          </h2>
          <div className="my-10 grid grid-cols-1 gap-[clamp(24px,4vw,60px)] sm:grid-cols-3">
            <div>
              <b className="block text-[clamp(54px,7.2vw,100px)] font-light leading-none tracking-[-0.04em] text-[#2e2874]">
                <CountUp to={619} suffix="M" duration={1.6} />
              </b>
              <p className="mt-3 max-w-[22em] text-[#2d295c]">
                people had low back pain in 2020. It is the leading cause of disability worldwide.
              </p>
            </div>
            <div>
              <b className="block text-[clamp(54px,7.2vw,100px)] font-light leading-none tracking-[-0.04em] text-[#2e2874]">
                6 in 10
              </b>
              <p className="mt-3 max-w-[22em] text-[#2d295c]">
                workers studied in India had work-related low back pain within a year.
              </p>
            </div>
            <div>
              <b className="block text-[clamp(54px,7.2vw,100px)] font-light leading-none tracking-[-0.04em] text-[#2e2874]">
                1 in 3
              </b>
              <p className="mt-3 max-w-[22em] text-[#2d295c]">
                IT workers studied in India reported the same.
              </p>
            </div>
          </div>
          <p className="max-w-[44em] text-[#2d295c]">
            In 22 studies of 7,814 office workers, longer sitting, poorer posture and fewer breaks
            went along with low back pain. That is a link, not proof of cause.
          </p>
        </div>
      </section>

      {/* Neck load slider */}
      <section id="neck" className="border-y border-[#2e2874]/10 bg-[#f5f5fb] px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div>
            <NeckSvg angle={tilt} weight={NECK_LOAD[tilt]} />
          </div>
          <div>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
              Your head gets heavier.
            </h2>
            <p className="mt-4 text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              Tilt it. Watch the load on your neck.
            </p>
            <div className="my-5 flex flex-wrap items-baseline gap-3.5">
              <b className="sc-num text-[clamp(60px,8vw,100px)] font-light leading-none tracking-[-0.04em] text-[#2e2874]">
                {NECK_LOAD[tilt]} kg
              </b>
              <span className="text-[19px] text-[#524e7e]">on your neck at {tilt}°</span>
            </div>
            <input
              type="range"
              className="sc-range"
              min={0}
              max={60}
              step={15}
              value={tilt}
              onChange={(e) => setTilt(Number(e.target.value))}
              aria-label="Head tilt in degrees"
              aria-valuetext={`${tilt} degrees — ${NECK_LOAD[tilt]} kg on your neck`}
            />
            <div className="flex justify-between text-[15px] text-[#524e7e]">
              <span>Looking ahead</span>
              <span>Looking at your phone</span>
            </div>
            <small className="mt-3.5 block text-[14px] text-[#524e7e]">
              Estimates from a 2014 computer model of the neck. Fix: bring the phone up to your
              eyes.
            </small>
          </div>
        </div>
      </section>

      {/* Six-month trial */}
      <section className="bg-white px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
              Moving works.
            </h2>
            <p className="mt-4 mb-3 text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              193 office workers. Six months. Those prompted to move got far less new back pain.
            </p>
            <small className="text-[14px] text-[#5b5788]">
              The trial used its own seat pad, not a SimplyCura product.
            </small>
          </div>
          <div>
            <p className="mb-5 font-medium">New low back pain in six months</p>
            <div className="grid gap-4">
              {[
                { label: 'Ordinary seat pad', pct: '33%', width: '100%', gold: false },
                { label: 'Prompted to take breaks', pct: '9%', width: '27.3%', gold: true },
                { label: 'Prompted to shift position', pct: '7%', width: '21.2%', gold: true },
              ].map((bar) => (
                <div key={bar.label} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
                  <span>{bar.label}</span>
                  <b className="font-medium">{bar.pct}</b>
                  <i
                    className={`col-span-2 block h-[26px] rounded ${
                      bar.gold ? 'bg-[#fdb913]' : 'bg-[#b9b5e6]'
                    }`}
                    style={{ width: bar.width }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 1-minute Sitting Check */}
      <section id="check" className="min-h-[420px] border-y border-[#2e2874]/10 bg-[#f5f5fb] px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto max-w-[1240px]" aria-live="polite">
          {n < 7 ? (
            <>
              <h3 className="text-[21px] font-medium text-[#2e2874]">Your 1-minute sitting check</h3>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#2e2874]/12">
                <i
                  className="block h-full rounded-full bg-[#fdb913] transition-[width] duration-300"
                  style={{ width: `${(n / 7) * 100}%` }}
                />
              </div>
              <p className="mt-5 mb-7 min-h-[2.4em] max-w-[18em] text-[clamp(28px,3.8vw,48px)] font-medium leading-[1.12]">
                {CHECK_QUESTIONS[n].q}
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setAnswers((prev) => [...prev, true])}
                  className="inline-flex min-h-[52px] min-w-[124px] items-center justify-center rounded-md bg-[#2e2874] px-8 font-medium whitespace-nowrap text-white transition hover:bg-[#3f37a0]"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setAnswers((prev) => [...prev, false])}
                  className="inline-flex min-h-[52px] min-w-[124px] items-center justify-center rounded-md border border-[#2e2874]/20 bg-white px-8 font-medium whitespace-nowrap text-[#1a1550] transition hover:bg-[#eef0fa]"
                >
                  No
                </button>
              </div>
            </>
          ) : (
            <>
              <h3 className="text-[21px] font-medium text-[#2e2874]">{yesCount} of 7</h3>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#2e2874]/12">
                <i
                  className="block h-full rounded-full bg-[#fdb913] transition-[width] duration-300"
                  style={{ width: `${(yesCount / 7) * 100}%` }}
                />
              </div>
              <p className="mt-5 mb-3 text-[clamp(28px,3.8vw,48px)] font-medium leading-[1.12]">
                {yesCount > 5
                  ? 'Good habits. Keep moving.'
                  : yesCount > 2
                    ? 'Close. Small changes will help.'
                    : 'Your seat needs attention.'}
              </p>
              <p className="mb-7 text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
                {firstNo < 0 ? 'Nothing to fix today.' : `Fix this first: ${CHECK_QUESTIONS[firstNo].fix}`}
              </p>
              <button
                type="button"
                onClick={() => setAnswers([])}
                className="inline-flex min-h-[52px] items-center justify-center rounded-md bg-[#fdb913] px-8 font-medium whitespace-nowrap text-[#1a1550] transition hover:bg-[#ffcb4a]"
              >
                Start again
              </button>
              <p className="mt-3 text-[15px] text-[#524e7e]">
                This checks habits. It is not a medical assessment.
              </p>
            </>
          )}
        </div>
      </section>

      {/* Sources — clean pill/edge chips, zero noisy underlines */}
      <section className="bg-white px-[max(5vw,18px)] py-12 text-[#0e0b2b]">
        <div className="mx-auto max-w-[1240px]">
          <div className="flex flex-wrap items-center gap-2.5 text-[14px]">
            <span className="mr-1 font-semibold text-[#0e0b2b]">Sources</span>
            {[
              ['https://www.who.int/news-room/fact-sheets/detail/low-back-pain', 'WHO'],
              ['https://pmc.ncbi.nlm.nih.gov/articles/PMC11728104', 'India workers review, 2024'],
              ['https://pubmed.ncbi.nlm.nih.gov/40111906/', 'Office workers review, 2025'],
              ['https://pubmed.ncbi.nlm.nih.gov/25393825/', 'Neck load model, 2014'],
              ['https://pmc.ncbi.nlm.nih.gov/articles/PMC8091075', 'Six-month trial'],
              ['https://osha.gov/etools/computer-workstations/positions', 'OSHA sitting guide'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="inline-flex min-h-[34px] items-center rounded-[2px] border border-[#0e0b2b]/14 bg-[#f4f4f9] px-3 font-medium text-[#2e2874] no-underline transition hover:border-[#0e0b2b] hover:bg-white"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="sc-dark-focus bg-[#0e0b2b] px-[max(5vw,18px)] py-[clamp(52px,7vw,92px)] text-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-7">
          <h2 className="text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.03em]">
            Start with your seat.
          </h2>
          <a
            href="#posture"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('posture');
            }}
            className="inline-flex min-h-[52px] items-center justify-center rounded-[3px] bg-[#fdb913] px-8 text-[15px] font-semibold whitespace-nowrap text-[#0e0b2b] transition hover:bg-[#ffca45]"
          >
            See the range
          </a>
        </div>
      </section>
    </main>
  );
}
