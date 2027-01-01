import { useState } from 'react';
import BlurText from '@/components/BlurText';
import { BlogArtSvg } from '@/components/Illustrations';
import { BLOGS } from '@/data/siteData';

interface DiscoverPageProps {
  onNavigate: (hash: string) => void;
  onOpenBlog: (index: number) => void;
}

export function DiscoverPage({ onNavigate, onOpenBlog }: DiscoverPageProps) {
  const [teamSize, setTeamSize] = useState(50);

  return (
    <main id="main-content" tabIndex={-1} className="bg-white text-[#1a1550]">
      <section className="px-[max(5vw,18px)] py-[clamp(56px,8vw,100px)]">
        <div className="mx-auto max-w-[1240px]">
          <BlurText
            as="h1"
            text="Discover"
            trigger="load"
            delay={70}
            blur={6}
            distance={20}
            className="text-[clamp(42px,6vw,78px)] font-medium leading-[1.04] tracking-[-0.03em] text-[#1a1550]"
          />
          <p className="mt-4 mb-8 text-[clamp(18px,1.7vw,22px)] font-light text-[#5b5788]">
            Learn it. Try it. Bring it to work.
          </p>
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            {[
              { hash: 'blogs', title: 'Blogs', sub: 'Short reads on sitting', bg: '#2e2874', ink: '#fff' },
              { hash: 'instagram', title: 'Instagram', sub: '@SimplyCura', bg: '#423aa3', ink: '#fff' },
              { hash: 'doctors', title: 'Doctors', sub: 'Advice and feedback', bg: '#1a1550', ink: '#fff' },
              { hash: 'corporates', title: 'Corporates', sub: 'Seats for your team', bg: '#fdb913', ink: '#1a1550' },
            ].map((tile) => (
              <a
                key={tile.hash}
                href={`#${tile.hash}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(tile.hash);
                }}
                style={{ background: tile.bg, color: tile.ink }}
                className="flex min-h-[160px] flex-col justify-between rounded-[3px] p-5 text-[23px] font-semibold leading-[1.08] tracking-[-0.02em] no-underline transition hover:-translate-y-0.5 sm:min-h-[220px] sm:p-6 sm:text-[28px]"
              >
                <span>{tile.title}</span>
                <span className="text-[15px] font-normal sm:text-[16px]">{tile.sub}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="blogs" className="px-[max(5vw,18px)] pb-[clamp(56px,8vw,110px)]">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
            Blogs
          </h2>
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BLOGS.map((blog, i) => (
              <button
                key={blog.title}
                type="button"
                onClick={() => onOpenBlog(i)}
                className="overflow-hidden rounded-xl bg-[#f1f0fa] pb-6 text-left text-[#1a1550] transition hover:bg-[#e3e0f7]"
              >
                <BlogArtSvg index={i} />
                <h3 className="mx-5 mt-5 mb-1.5 text-[22px] font-medium leading-tight">
                  {blog.title}
                </h3>
                <p className="mx-5 text-[16px] text-[#5b5788]">{blog.sub}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section id="instagram" className="border-y border-[#2e2874]/10 bg-[#f5f5fb] px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em] text-[#2e2874]">
              @SimplyCura
            </h2>
            <p className="mt-3.5 mb-6 text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              Tips, reels and real seats.
            </p>
            <a
              href="https://www.instagram.com/simplycura/"
              className="inline-flex min-h-[50px] items-center justify-center rounded-[3px] bg-[#0e0b2b] px-8 text-[15px] font-medium whitespace-nowrap text-white shadow-[0_10px_22px_rgba(14,11,43,0.18)] transition hover:bg-[#2e2874]"
            >
              Open Instagram
            </a>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { src: 'read', alt: 'Reading on the floor in a posture seat' },
              { src: 'wall', alt: 'Adult foldable seat on a garden wall' },
              { src: 'chair-front', alt: 'Adult black seat on an office chair' },
              { src: 'bench', alt: 'Adult foldable seat on a park bench' },
            ].map((photo) => (
              <img
                key={photo.src}
                src={`/img/${photo.src}.webp`}
                alt={photo.alt}
                loading="lazy"
                className="aspect-square w-full rounded-md border border-[#2e2874]/10 bg-white object-cover"
              />
            ))}
          </div>
        </div>
      </section>

      <section id="corporates" className="bg-white px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)] text-[#1a1550]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
              A healthier team starts seated.
            </h2>
            <p className="mt-4 text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              Slide to your team size.
            </p>
            <div className="my-5 flex flex-wrap items-baseline gap-3.5">
              <b className="text-[clamp(54px,7.5vw,92px)] font-light leading-none tracking-[-0.04em] text-[#2e2874]">
                {(teamSize * 40).toLocaleString('en-IN')}
              </b>
              <span className="text-[19px] text-[#524e7e]">hours of sitting every week</span>
            </div>
            <input
              type="range"
              className="sc-range"
              min={10}
              max={500}
              step={10}
              value={teamSize}
              onChange={(e) => setTeamSize(Number(e.target.value))}
              aria-label="Team size"
              aria-valuetext={`${teamSize} people — ${(teamSize * 40).toLocaleString('en-IN')} hours of sitting every week`}
            />
            <div className="flex justify-between text-[15px] text-[#524e7e]">
              <span>{teamSize} people</span>
              <span>8 hours a day, 5 days</span>
            </div>
          </div>

          <blockquote className="sc-quote m-0 grid justify-items-start gap-4 rounded-xl border border-[#2e2874]/12 bg-[#f5f5fb] p-[clamp(28px,3.2vw,44px)] pl-[clamp(36px,4vw,56px)]">
            <p className="sc-quote-text text-[clamp(22px,2.3vw,30px)] font-normal leading-[1.32] text-[#1a1550]">
              We gifted Simply Cura to our employees as part of our corporate wellness program. The
              feedback has been excellent.”
            </p>
            <footer className="text-[16px] text-[#524e7e]">Shashidhar, HR manager</footer>
            <a
              href="#help"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('help');
              }}
              className="inline-flex min-h-[50px] items-center justify-center rounded-md bg-[#fdb913] px-7 font-medium whitespace-nowrap text-[#1a1550] transition hover:bg-[#ffcb4a]"
            >
              Ask for a quote
            </a>
          </blockquote>
        </div>
      </section>

      <section id="story" className="border-t border-[#2e2874]/10 bg-[#f5f5fb] px-[max(5vw,18px)] py-[clamp(56px,8vw,110px)]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-start gap-[clamp(28px,5vw,80px)] lg:grid-cols-2">
          <div>
            <h2 className="text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.05] tracking-[-0.025em]">
              Care before pain.
            </h2>
            <p className="mt-4 max-w-[30em] text-[clamp(18px,1.7vw,22px)] font-normal text-[#524e7e]">
              SimplyCura makes simple, well-designed products for everyday sitting. We start early,
              so problems do not.
            </p>
          </div>
          <dl className="grid gap-2.5 text-[16px]">
            {[
              [
                'Vision',
                'A healthier world, where preventive wellness and ergonomic care are part of everyday life.',
              ],
              [
                'Mission',
                'Simple, affordable, science-backed solutions for better posture, comfort and wellbeing.',
              ],
              ['Reach', '37+ dealers. Delivery across India. Present in Dubai.'],
            ].map(([k, v]) => (
              <div
                key={k}
                className="grid grid-cols-[110px_1fr] gap-4 rounded-xl bg-white/85 px-4 py-3.5"
              >
                <dt className="font-medium text-[#2e2874]">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="sc-dark-focus bg-[#0e0b2b] px-[max(5vw,18px)] py-[clamp(52px,7vw,92px)] text-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-7">
          <h2 className="text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.03em]">
            Want to be a dealer?
          </h2>
          <a
            href="#dealer"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('dealer');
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
