import { useState } from 'react';
import { PlayCircle } from 'lucide-react';
import BlurText from '@/components/BlurText';
import { ADVICE_ITEMS, STORIES } from '@/data/siteData';

const STORY_FILTERS = ['All', 'Work', 'Home', 'Family', 'On the move'] as const;

const VIDEO_SLOTS = [
  { title: 'A physio on posture', bg: '#2e2874' },
  { title: 'A parent on study time', bg: '#423aa3' },
  { title: 'An office worker, week three', bg: '#1a1550' },
];

interface DoctorsPageProps {
  onNavigate: (hash: string) => void;
}

export function DoctorsPage({ onNavigate }: DoctorsPageProps) {
  const [filter, setFilter] = useState<(typeof STORY_FILTERS)[number]>('All');
  const shownStories = STORIES.filter((s) => filter === 'All' || s.tag === filter);

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="sc-hero-surface border-b border-[#2e2874]/10 px-[max(5vw,18px)] py-[clamp(48px,7vw,96px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-8 lg:grid-cols-2">
          <div>
            <BlurText
              as="h1"
              text="What doctors say?"
              trigger="load"
              delay={70}
              blur={8}
              distance={22}
              className="text-[clamp(40px,6vw,78px)] font-medium leading-[1.04] tracking-[-0.03em] text-[#1a1550]"
            />
            <p className="mt-4 text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              Real advice. Real people. Real routines.
            </p>
          </div>
          <blockquote className="sc-quote m-0 grid justify-items-start gap-3 rounded-xl border border-[#2e2874]/12 bg-white p-[clamp(28px,3.2vw,44px)] pl-[clamp(36px,4vw,56px)] shadow-[0_10px_28px_rgba(46,40,116,0.06)]">
            <p className="sc-quote-text text-[clamp(22px,2.3vw,30px)] font-normal leading-[1.32] text-[#1a1550]">
              Actually the product was really nice.”
            </p>
            <footer className="text-[16px] font-medium text-[#2e2874]">Dr. Avigna, physiotherapist</footer>
            <small className="text-[14px] text-[#524e7e]">
              Used it with paediatric cases that have postural issues.
            </small>
          </blockquote>
        </div>
      </section>

      <section id="videos" className="bg-white px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
            Watch and listen.
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VIDEO_SLOTS.map((slot) => (
              <div
                key={slot.title}
                style={{ background: slot.bg }}
                className="flex aspect-[16/10] max-h-[440px] flex-col justify-between rounded-xl p-6 text-white sm:aspect-[4/5]"
              >
                <PlayCircle size={56} strokeWidth={1.3} aria-hidden="true" />
                <div>
                  <h3 className="text-[24px] font-medium leading-tight">{slot.title}</h3>
                  <span className="mt-2.5 inline-block rounded-md border border-dashed border-current px-2.5 py-0.5 text-[15px] opacity-85">
                    Video to add
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="advice" className="border-y border-[#2e2874]/10 bg-[#f5f5fb] px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
            Advice you can use today.
          </h2>
          <div className="mt-9 grid grid-cols-1 gap-[clamp(20px,3vw,40px)] sm:grid-cols-2 lg:grid-cols-4">
            {ADVICE_ITEMS.map((item) => (
              <div key={item.title} className="border-t-[3px] border-[#fdb913] pt-4">
                <h3 className="mb-2 text-[26px] font-medium text-[#2e2874]">{item.title}</h3>
                <p className="text-[16px] text-[#2d295c]">{item.body}</p>
                <a
                  href={item.href}
                  className="mt-3 inline-flex min-h-[34px] items-center rounded-[2px] border border-[#0e0b2b]/14 bg-white px-3 text-[13px] font-medium text-[#2e2874] no-underline transition hover:border-[#0e0b2b]"
                >
                  {item.src} guidance
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="stories" className="bg-white px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
            Real people. Real routines.
          </h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {STORY_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`min-h-[42px] rounded-[2px] border px-5 text-[14px] font-medium whitespace-nowrap transition ${
                  filter === f
                    ? 'border-[#0e0b2b] bg-[#0e0b2b] text-white'
                    : 'border-[#0e0b2b]/14 bg-[#f4f4f9] text-[#0e0b2b] hover:border-[#0e0b2b]/45 hover:bg-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="my-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shownStories.length > 0 ? (
              shownStories.map((s) => (
                <figure
                  key={s.author}
                  className="m-0 flex flex-col justify-between gap-5 rounded-xl bg-[#f1f0fa] p-6 text-[18px] leading-[1.42]"
                >
                  <p>“{s.quote}”</p>
                  <figcaption className="text-[15px] text-[#5b5788]">{s.author}</figcaption>
                </figure>
              ))
            ) : (
              <div className="col-span-full rounded-xl bg-[#f5f5fb] px-6 py-10 text-center">
                <p className="text-[17px] font-medium text-[#1a1550]">
                  No stories in &ldquo;{filter}&rdquo; yet.
                </p>
                <button
                  type="button"
                  onClick={() => setFilter('All')}
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#2e2874] px-6 font-medium whitespace-nowrap text-white"
                >
                  Show all stories
                </button>
              </div>
            )}
          </div>
          <small className="text-[14px] text-[#5b5788]">
            Customer words from the SimplyCura Posture Health Guide. Results vary from person to
            person.
          </small>
        </div>
      </section>

      <section id="care" className="border-t border-[#2e2874]/10 bg-[#f5f5fb] px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
            Know when to see a doctor.
          </h2>
          <div className="mt-7 grid grid-cols-1 gap-[clamp(24px,5vw,72px)] md:grid-cols-2">
            <div>
              <h3 className="mb-2 text-[22px] font-medium text-[#2e2874]">Book a visit</h3>
              <p className="text-[#2d295c]">
                Pain that lasts more than a few weeks, stops your day, is worse at night, or comes
                with unexplained weight loss.
              </p>
            </div>
            <div>
              <h3 className="mb-2 border-l-4 border-[#fdb913] pl-3 text-[22px] font-semibold text-[#2e2874]">
                Urgent: Call 112 now
              </h3>
              <p className="text-[#2d295c]">
                Weakness or numbness in both legs, numbness around the genitals, loss of bladder or
                bowel control, chest pain, or pain after a serious accident.
              </p>
            </div>
          </div>
          <p className="mt-8 text-[15px] text-[#524e7e]">
            Source:{' '}
            <a
              className="ml-1 inline-flex items-center rounded-[2px] border border-[#0e0b2b]/14 bg-white px-2.5 py-0.5 font-medium text-[#2e2874] no-underline transition hover:border-[#0e0b2b]"
              href="https://www.nhs.uk/conditions/back-pain/"
            >
              NHS
            </a>
          </p>
        </div>
      </section>

      <section className="sc-dark-focus bg-[#0e0b2b] px-[max(5vw,18px)] py-[clamp(52px,7vw,92px)] text-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-7">
          <h2 className="text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.03em]">
            Are you a doctor or physio?
          </h2>
          <a
            href="#help"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('help');
            }}
            className="inline-flex min-h-[52px] items-center justify-center rounded-[3px] bg-[#fdb913] px-8 text-[15px] font-semibold whitespace-nowrap text-[#0e0b2b] transition hover:bg-[#ffca45]"
          >
            Talk to us
          </a>
        </div>
      </section>
    </main>
  );
}
