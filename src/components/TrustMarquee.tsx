import { STORIES } from '@/data/siteData';

function ReviewGroup({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <ul
      aria-hidden={ariaHidden || undefined}
      className={`m-0 flex shrink-0 list-none items-stretch gap-4 p-0 pr-4 ${
        ariaHidden ? 'sc-marquee-clone' : 'sc-marquee-primary'
      }`}
    >
      {STORIES.map((story) => (
        <li
          key={story.author}
          className="flex w-[min(360px,82vw)] shrink-0 flex-col justify-between gap-5 rounded-[3px] border border-[#0e0b2b]/12 bg-[#f4f4f9] p-6 transition-colors duration-200 hover:border-[#0e0b2b]/45 hover:bg-white sm:w-[390px]"
        >
          <div>
            <span className="inline-block rounded-[2px] border border-[#0e0b2b]/14 bg-white px-2.5 py-0.5 text-[12px] font-semibold tracking-[0.02em] text-[#2e2874]">
              {story.tag}
            </span>
            <p className="mt-3.5 text-[16px] leading-[1.45] text-[#0e0b2b]">
              &ldquo;{story.quote}&rdquo;
            </p>
          </div>
          <p className="border-t border-[#0e0b2b]/10 pt-3 text-[13px] font-medium text-[#4f4b74]">
            {story.author}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function TrustMarquee() {
  return (
    <section
      aria-labelledby="trust-heading"
      className="border-t border-[#0e0b2b]/10 bg-white py-[clamp(48px,6vw,84px)] text-[#0e0b2b]"
    >
      <div className="mx-auto max-w-[1240px] px-[max(5vw,18px)]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2
            id="trust-heading"
            className="text-[clamp(26px,3.2vw,40px)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0e0b2b]"
          >
            Supporting healthier workplaces, clinics &amp; everyday lives.
          </h2>
          <p className="max-w-[44ch] text-[13px] font-medium text-[#4f4b74]">
            Customer words from the SimplyCura Posture Health Guide. Results vary from person to
            person.
          </p>
        </div>
      </div>

      {/* Seamless right-to-left customer reviews loop with eased white edge fades */}
      <div className="sc-marquee-wrap relative w-full overflow-hidden py-1">
        <div className="sc-marquee-track sc-marquee-reviews">
          <ReviewGroup />
          <ReviewGroup ariaHidden />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-28"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.84) 32%, rgba(255,255,255,0.34) 68%, rgba(255,255,255,0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-28"
          style={{
            background:
              'linear-gradient(270deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.84) 32%, rgba(255,255,255,0.34) 68%, rgba(255,255,255,0) 100%)',
          }}
        />
      </div>
    </section>
  );
}
