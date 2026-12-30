import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import BlurText from '@/components/BlurText';
import CountUp from '@/components/CountUp';
import { PersonSvg } from '@/components/Illustrations';
import { NeckLoadStage } from '@/components/NeckLoadStage';
import { CHECK_QUESTIONS, SEVEN_POINTS } from '@/data/siteData';

const TRIAL_BARS = [
  { label: 'Ordinary seat pad', pct: 33, width: '100%', gold: false },
  { label: 'Prompted to take breaks', pct: 9, width: '27.3%', gold: true },
  { label: 'Prompted to shift position', pct: 7, width: '21.2%', gold: true },
] as const;

const SOURCES = [
  ['https://www.who.int/news-room/fact-sheets/detail/low-back-pain', 'WHO'],
  ['https://pmc.ncbi.nlm.nih.gov/articles/PMC11728104', 'India workers review, 2024'],
  ['https://pubmed.ncbi.nlm.nih.gov/40111906/', 'Office workers review, 2025'],
  ['https://pubmed.ncbi.nlm.nih.gov/25393825/', 'Neck load model, 2014'],
  ['https://pmc.ncbi.nlm.nih.gov/articles/PMC8091075', 'Six-month trial'],
  ['https://osha.gov/etools/computer-workstations/positions', 'OSHA sitting guide'],
] as const;

interface SciencePageProps {
  onNavigate: (hash: string) => void;
}

export function SciencePage({ onNavigate }: SciencePageProps) {
  const [answers, setAnswers] = useState<boolean[]>([]);
  const reducedMotion = useReducedMotion();

  const n = answers.length;
  const yesCount = answers.filter(Boolean).length;
  const firstNo = answers.findIndex((a) => !a);

  return (
    <main id="main-content" tabIndex={-1}>
      {/* Compact Hero */}
      <section className="sc-hero-surface border-b border-[#0e0b2b]/10 px-[max(5vw,18px)] py-[clamp(32px,4.5vw,56px)] text-[#0e0b2b]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(24px,4vw,56px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.88fr)]">
          <div>
            <BlurText
              as="h1"
              text="Sit well. Move often."
              trigger="load"
              delay={60}
              stepDuration={0.3}
              blur={4}
              distance={16}
              className="text-[clamp(38px,5.4vw,68px)] font-semibold leading-[1] tracking-[-0.035em] text-[#0e0b2b]"
            />
            <p className="mt-4 mb-6 max-w-[32ch] text-[clamp(17px,1.5vw,20px)] font-normal leading-snug text-[#4f4b74]">
              Sitting is not the problem. Sitting badly for hours is.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#check"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('check');
                }}
                className="inline-flex min-h-[48px] items-center justify-center rounded-[3px] bg-[#0e0b2b] px-7 text-[15px] font-medium whitespace-nowrap text-white shadow-[0_10px_22px_rgba(14,11,43,0.18)] transition hover:bg-[#2e2874]"
              >
                Take the 1-minute check
              </a>
              <a
                href="#neck"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('neck');
                }}
                className="inline-flex min-h-[48px] items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white px-7 text-[15px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-[#f4f4f9]"
              >
                See neck load model
              </a>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[360px] rounded-[3px] border border-[#0e0b2b]/10 bg-white p-3 shadow-[0_14px_34px_rgba(14,11,43,0.06)] lg:max-w-[400px]">
            <PersonSvg t={1} marks />
          </div>
        </div>
      </section>

      {/* Seven Points Checklist — kept here on #science */}
      <section className="bg-[#f4f4f9] px-[max(5vw,18px)] py-[clamp(44px,6vw,76px)] text-[#0e0b2b]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(24px,4vw,64px)] lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
          <div>
            <h2 className="text-[clamp(30px,3.8vw,48px)] font-semibold leading-[1.04] tracking-[-0.03em]">
              Seven points. One good seat.
            </h2>
            <p className="mt-3 max-w-[32ch] text-[clamp(16px,1.4vw,19px)] font-normal text-[#4f4b74]">
              Match the numbers to the seated figure above.
            </p>
          </div>
          <ol className="m-0 grid list-none divide-y divide-[#0e0b2b]/10 border border-[#0e0b2b]/10 bg-white p-0">
            {SEVEN_POINTS.map((pt, i) => (
              <li
                key={pt.title}
                className="grid grid-cols-[34px_1fr] items-center gap-3.5 px-4 py-3 text-[15px] transition hover:bg-[#f4f4f9]"
              >
                <i className="sc-num grid h-7 w-7 place-items-center rounded-[2px] bg-[#fdb913] text-[13px] font-semibold not-italic text-[#0e0b2b]">
                  {i + 1}
                </i>
                <span>
                  <b className="font-semibold text-[#0e0b2b]">{pt.title}.</b>{' '}
                  <span className="text-[#4f4b74]">{pt.desc}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Architectural 3-column Research Stats */}
      <section className="bg-white px-[max(5vw,18px)] py-[clamp(44px,6vw,76px)] text-[#0e0b2b]">
        <div className="mx-auto max-w-[1240px]">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[clamp(30px,3.8vw,48px)] font-semibold leading-[1.04] tracking-[-0.03em]">
              Backs need better seats.
            </h2>
            <p className="max-w-[44ch] text-[14px] text-[#4f4b74]">
              In 22 studies of 7,814 office workers, longer sitting, poorer posture and fewer breaks
              went along with low back pain. That is a link, not proof of cause.
            </p>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[#0e0b2b]/10 border-y border-[#0e0b2b]/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="py-6 sm:pr-7">
              <b className="sc-num block min-h-[1.05em] text-[clamp(46px,5.8vw,74px)] font-semibold leading-[1.02] tracking-[-0.04em] text-[#0e0b2b]">
                <CountUp to={619} suffix="M" duration={1.4} className="inline-block leading-[1.02]" />
              </b>
              <p className="mt-2.5 max-w-[26ch] text-[14px] leading-snug text-[#4f4b74]">
                people had low back pain in 2020. The leading cause of disability worldwide.
              </p>
            </div>
            <div className="py-6 sm:px-7">
              <b className="sc-num block min-h-[1.05em] text-[clamp(46px,5.8vw,74px)] font-semibold leading-[1.02] tracking-[-0.04em] text-[#0e0b2b]">
                6 in 10
              </b>
              <p className="mt-2.5 max-w-[26ch] text-[14px] leading-snug text-[#4f4b74]">
                workers studied in India had work-related low back pain within a year.
              </p>
            </div>
            <div className="py-6 sm:pl-7">
              <b className="sc-num block min-h-[1.05em] text-[clamp(46px,5.8vw,74px)] font-semibold leading-[1.02] tracking-[-0.04em] text-[#0e0b2b]">
                1 in 3
              </b>
              <p className="mt-2.5 max-w-[26ch] text-[14px] leading-snug text-[#4f4b74]">
                IT workers studied in India reported low back pain in the same review.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Smooth Biomechanical Neck Load Stage with Realistic Smartphone */}
      <NeckLoadStage />

      {/* Six-month trial — animated crisp horizontal bars */}
      <section className="bg-white px-[max(5vw,18px)] py-[clamp(44px,6vw,76px)] text-[#0e0b2b]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(24px,4vw,64px)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <h2 className="text-[clamp(30px,3.8vw,48px)] font-semibold leading-[1.04] tracking-[-0.03em]">
              Moving works.
            </h2>
            <p className="mt-3 mb-2 max-w-[34ch] text-[clamp(16px,1.4vw,19px)] text-[#4f4b74]">
              193 office workers. Six months. Those prompted to move got far less new back pain.
            </p>
            <small className="text-[13px] text-[#4f4b74]">
              The trial used its own seat pad, not a SimplyCura product.
            </small>
          </div>
          <div className="rounded-[3px] border border-[#0e0b2b]/10 bg-[#f4f4f9] p-6">
            <p className="mb-5 text-[14px] font-semibold tracking-[0.01em] text-[#0e0b2b]">
              New low back pain in six months
            </p>
            <div className="grid gap-4">
              {TRIAL_BARS.map((bar, idx) => (
                <div key={bar.label} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5">
                  <span className="text-[14px] text-[#0e0b2b]">{bar.label}</span>
                  <b className="sc-num text-[14px] font-semibold text-[#0e0b2b]">{bar.pct}%</b>
                  <div className="col-span-2 h-5 overflow-hidden rounded-[2px] bg-[#0e0b2b]/8">
                    <motion.div
                      initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 0.35 }}
                      transition={{ duration: 0.65, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                      className={`h-full origin-left rounded-[2px] ${
                        bar.gold ? 'bg-[#fdb913]' : 'bg-[#2e2874]'
                      }`}
                      style={{ width: bar.width }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 1-minute Sitting Check — sharper card with smooth transitions */}
      <section
        id="check"
        className="border-y border-[#0e0b2b]/10 bg-[#f4f4f9] px-[max(5vw,18px)] py-[clamp(44px,6vw,76px)] text-[#0e0b2b]"
      >
        <div
          className="mx-auto max-w-[1240px] rounded-[3px] border border-[#0e0b2b]/12 bg-white p-[clamp(24px,3.5vw,44px)] shadow-[0_14px_34px_rgba(14,11,43,0.06)]"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-[#2e2874]">
              {n < 7 ? 'Your 1-minute sitting check' : `Result: ${yesCount} of 7`}
            </h3>
            <span className="sc-num text-[13px] font-semibold text-[#4f4b74]">
              {n < 7 ? `Question ${n + 1} / 7` : 'Complete'}
            </span>
          </div>

          <div className="mt-3.5 h-1.5 overflow-hidden rounded-[1px] bg-[#0e0b2b]/10">
            <div
              className="h-full rounded-[1px] bg-[#fdb913] transition-[width] duration-300 ease-out"
              style={{ width: `${((n < 7 ? n : yesCount) / 7) * 100}%` }}
            />
          </div>

          <AnimatePresence mode="wait">
            {n < 7 ? (
              <motion.div
                key={`q-${n}`}
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="pt-6"
              >
                <p className="mb-6 min-h-[2.2em] max-w-[20em] text-[clamp(26px,3.4vw,42px)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#0e0b2b]">
                  {CHECK_QUESTIONS[n].q}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAnswers((prev) => [...prev, true])}
                    className="inline-flex min-h-[48px] min-w-[124px] items-center justify-center rounded-[3px] bg-[#0e0b2b] px-7 text-[15px] font-medium whitespace-nowrap text-white transition hover:bg-[#2e2874]"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnswers((prev) => [...prev, false])}
                    className="inline-flex min-h-[48px] min-w-[124px] items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white px-7 text-[15px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-[#f4f4f9]"
                  >
                    No
                  </button>
                  {n > 0 && (
                    <button
                      type="button"
                      onClick={() => setAnswers((prev) => prev.slice(0, -1))}
                      className="ml-1 inline-flex min-h-[48px] items-center justify-center rounded-[3px] px-4 text-[14px] font-medium whitespace-nowrap text-[#4f4b74] transition hover:text-[#0e0b2b]"
                    >
                      Back
                    </button>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="done"
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="pt-6"
              >
                <p className="mb-2 text-[clamp(26px,3.4vw,42px)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#0e0b2b]">
                  {yesCount > 5
                    ? 'Good habits. Keep moving.'
                    : yesCount > 2
                      ? 'Close. Small changes will help.'
                      : 'Your seat needs attention.'}
                </p>
                <p className="mb-6 max-w-[44ch] text-[clamp(16px,1.4vw,19px)] text-[#4f4b74]">
                  {firstNo < 0
                    ? 'Nothing to fix today. Keep taking movement breaks.'
                    : `Fix this first: ${CHECK_QUESTIONS[firstNo].fix}`}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setAnswers([])}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-[3px] bg-[#fdb913] px-7 text-[15px] font-semibold whitespace-nowrap text-[#0e0b2b] transition hover:bg-[#ffca45]"
                  >
                    Start again
                  </button>
                  <a
                    href="#posture"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('posture');
                    }}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white px-7 text-[15px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-[#f4f4f9]"
                  >
                    Browse posture seats
                  </a>
                </div>
                <p className="mt-4 text-[13px] text-[#4f4b74]">
                  This checks daily habits. It is not a medical assessment.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Sources */}
      <section className="bg-white px-[max(5vw,18px)] py-9 text-[#0e0b2b]">
        <div className="mx-auto max-w-[1240px]">
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <span className="mr-1 font-semibold text-[#0e0b2b]">Sources</span>
            {SOURCES.map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="inline-flex min-h-[32px] items-center rounded-[2px] border border-[#0e0b2b]/14 bg-[#f4f4f9] px-3 font-medium text-[#2e2874] no-underline transition hover:border-[#0e0b2b] hover:bg-white"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="sc-dark-focus bg-[#0e0b2b] px-[max(5vw,18px)] py-[clamp(48px,6vw,76px)] text-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-7">
          <h2 className="text-[clamp(32px,4.2vw,52px)] font-semibold leading-[1.02] tracking-[-0.03em]">
            Start with your seat.
          </h2>
          <a
            href="#posture"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('posture');
            }}
            className="inline-flex min-h-[50px] items-center justify-center rounded-[3px] bg-[#fdb913] px-8 text-[15px] font-semibold whitespace-nowrap text-[#0e0b2b] transition hover:bg-[#ffca45]"
          >
            See the range
          </a>
        </div>
      </section>
    </main>
  );
}
