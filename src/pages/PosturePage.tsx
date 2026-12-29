import { useState } from 'react';
import BlurText from '@/components/BlurText';
import { ProductCard } from '@/components/ProductCard';
import { getProductById, PRODUCTS } from '@/data/siteData';

const FILTERS = ['All', 'Adults', 'Kids', 'Foldable', 'Non-foldable'] as const;

interface PosturePageProps {
  onNavigate: (hash: string) => void;
}

export function PosturePage({ onNavigate }: PosturePageProps) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [finderAnswers, setFinderAnswers] = useState<number[]>([]);

  const filtered = PRODUCTS.filter(
    (p) =>
      filter === 'All' ||
      p.who === filter ||
      (filter === 'Foldable' && p.fold) ||
      (filter === 'Non-foldable' && !p.fold)
  );

  const recommended =
    finderAnswers.length === 2
      ? getProductById(
          `${finderAnswers[0] ? 'adult-' : 'kids-'}${finderAnswers[1] ? 'foldable' : 'black'}`
        )
      : undefined;

  return (
    <main id="main-content" tabIndex={-1} className="bg-white text-[#1a1550]">
      <section className="px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)]">
        <div className="mx-auto max-w-[1240px]">
          <BlurText
            as="h1"
            text="Find your seat."
            trigger="load"
            delay={70}
            blur={6}
            distance={20}
            className="text-[clamp(42px,6vw,78px)] font-medium leading-[1.04] tracking-[-0.03em] text-[#1a1550]"
          />
          <p className="mt-4 mb-7 text-[clamp(18px,1.7vw,22px)] font-light text-[#5b5788]">
            Six seats. Two sizes. One idea.
          </p>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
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

          <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {filtered.length > 0 ? (
              filtered.map((p) => (
                <ProductCard key={p.id} product={p} compact onSelect={(id) => onNavigate(id)} />
              ))
            ) : (
              <div className="col-span-full rounded-2xl bg-[#f5f5fb] px-6 py-12 text-center">
                <p className="text-[19px] font-semibold text-[#1a1550]">
                  No seats match &ldquo;{filter}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => setFilter('All')}
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#2e2874] px-6 font-medium whitespace-nowrap text-white transition hover:bg-[#3f37a0]"
                >
                  Show all seats
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Two-tap Finder */}
      <section id="find" className="border-y border-[#2e2874]/10 bg-[#f5f5fb] px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
              Not sure? Two taps.
            </h2>
            <p className="mt-4 text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              We will point you to one seat.
            </p>
          </div>

          <div id="finder" aria-live="polite">
            {finderAnswers.length < 2 ? (
              <div>
                <h3 className="mb-5 text-[28px] font-medium text-[#2e2874]">
                  {finderAnswers.length === 0 ? 'Who is it for?' : 'Will you carry it around?'}
                </h3>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setFinderAnswers((prev) => [...prev, 1])}
                    className="inline-flex min-h-[50px] items-center justify-center rounded-[3px] bg-[#0e0b2b] px-8 text-[15px] font-medium whitespace-nowrap text-white transition hover:bg-[#2e2874]"
                  >
                    {finderAnswers.length === 0 ? 'An adult' : 'Yes, often'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFinderAnswers((prev) => [...prev, 0])}
                    className="inline-flex min-h-[50px] items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white px-8 text-[15px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b]"
                  >
                    {finderAnswers.length === 0 ? 'A child' : 'No, one place'}
                  </button>
                </div>
              </div>
            ) : recommended ? (
              <div>
                <img
                  src={`/img/${recommended.images[0]}.webp`}
                  alt={recommended.name}
                  className="mb-4 h-[200px] w-auto object-contain"
                />
                <h3 className="mb-5 text-[28px] font-medium text-[#2e2874]">{recommended.name}</h3>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={`#${recommended.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(recommended.id);
                    }}
                    className="inline-flex min-h-[52px] items-center justify-center rounded-md bg-[#fdb913] px-8 font-medium whitespace-nowrap text-[#1a1550] transition hover:bg-[#ffcb4a]"
                  >
                    See this seat
                  </a>
                  <button
                    type="button"
                    onClick={() => setFinderAnswers([])}
                    className="inline-flex min-h-[50px] items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white px-8 text-[15px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b]"
                  >
                    Start again
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Three-week habit plan */}
      <section id="plan" className="px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)]">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
            Build the habit in three weeks.
          </h2>
          <p className="mt-3.5 text-[clamp(18px,1.7vw,22px)] font-light text-[#5b5788]">
            Your body needs time to adapt.
          </p>
          <div className="mt-8 grid gap-5">
            {[
              { label: 'Week 1', value: '20 to 30 minutes a day', width: '8.3%' },
              { label: 'Week 2', value: '30 to 60 minutes, 2 hours at most', width: '33.3%' },
              { label: 'Week 3', value: 'Up to 4 to 6 hours a day', width: '100%' },
            ].map((row) => (
              <div key={row.label} className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
                <span className="whitespace-nowrap text-[17px]">{row.label}</span>
                <b className="text-right font-normal text-[#1a1550]">{row.value}</b>
                <div className="col-span-2 h-[34px] overflow-hidden rounded bg-[#ecebf8]">
                  <i className="block h-full rounded bg-[#fdb913]" style={{ width: row.width }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sc-dark-focus bg-[#0e0b2b] px-[max(5vw,18px)] py-[clamp(52px,7vw,92px)] text-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-7">
          <h2 className="text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.03em]">
            Why does sitting matter?
          </h2>
          <a
            href="#science"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('science');
            }}
            className="inline-flex min-h-[52px] items-center justify-center rounded-[3px] bg-[#fdb913] px-8 text-[15px] font-semibold whitespace-nowrap text-[#0e0b2b] transition hover:bg-[#ffca45]"
          >
            Science of Sitting
          </a>
        </div>
      </section>
    </main>
  );
}
