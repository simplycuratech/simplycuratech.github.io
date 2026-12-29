interface SampleCompany {
  name: string;
  sector: string;
  mark: 'peaks' | 'grid' | 'pulse' | 'arch' | 'prism' | 'leaf' | 'orbit' | 'bars';
}

const SAMPLE_COMPANIES: SampleCompany[] = [
  { name: 'Meridian Tech', sector: 'IT Services', mark: 'peaks' },
  { name: 'Kaveri Health', sector: 'Orthopaedics', mark: 'pulse' },
  { name: 'Crestline Labs', sector: 'Engineering', mark: 'grid' },
  { name: 'Solace Spine', sector: 'Physiotherapy', mark: 'arch' },
  { name: 'Verve Systems', sector: 'Cloud Software', mark: 'prism' },
  { name: 'Banyan Care', sector: 'Wellness Clinics', mark: 'leaf' },
  { name: 'Northstar Fit', sector: 'Corporate Wellness', mark: 'orbit' },
  { name: 'Oakridge Work', sector: 'Workspace Design', mark: 'bars' },
];

function CompanyMark({ mark }: { mark: SampleCompany['mark'] }) {
  const cls = 'h-6 w-6 shrink-0 text-[#2e2874]';
  switch (mark) {
    case 'peaks':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path
            d="M3 18L9 7l4 6.5L16.5 9 21 18H3Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="16.5" cy="5.5" r="2" fill="#fdb913" />
        </svg>
      );
    case 'pulse':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path
            d="M3 12h4l2.5-6 4 12 2.5-6H21"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="9.5" cy="6" r="1.6" fill="#fdb913" />
        </svg>
      );
    case 'grid':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" fill="#fdb913" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'arch':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path
            d="M5 19v-7a7 7 0 0 1 14 0v7"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M9 19v-5a3 3 0 0 1 6 0v5"
            stroke="#fdb913"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <polygon
            points="12,3 21,9 21,15 12,21 3,15 3,9"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.8" fill="#fdb913" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path
            d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M5 19l8-8" stroke="#fdb913" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'orbit':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.8" />
          <ellipse cx="12" cy="12" rx="10" ry="3.8" stroke="#fdb913" strokeWidth="1.8" transform="rotate(-24 12 12)" />
        </svg>
      );
    case 'bars':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <rect x="4" y="13" width="3.5" height="7" rx="1" fill="currentColor" />
          <rect x="10.25" y="8" width="3.5" height="12" rx="1" fill="#fdb913" />
          <rect x="16.5" y="4" width="3.5" height="16" rx="1" fill="currentColor" />
        </svg>
      );
  }
}

function LogoGroup({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <ul
      aria-hidden={ariaHidden || undefined}
      className={`m-0 flex shrink-0 list-none items-center gap-4 p-0 pr-4 ${
        ariaHidden ? 'sc-marquee-clone' : 'sc-marquee-primary'
      }`}
    >
      {SAMPLE_COMPANIES.map((company) => (
        <li
          key={company.name}
          className="flex shrink-0 items-center gap-3 rounded-xl border border-[#2e2874]/10 bg-[#f5f5fb] px-5 py-3.5 transition-colors duration-200 hover:border-[#2e2874]/24 hover:bg-white hover:shadow-[0_8px_20px_rgba(46,40,116,0.08)]"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white shadow-[0_2px_8px_rgba(46,40,116,0.06)]">
            <CompanyMark mark={company.mark} />
          </span>
          <span className="leading-tight">
            <span className="block text-[16px] font-semibold whitespace-nowrap text-[#1a1550]">
              {company.name}
            </span>
            <span className="block text-[12px] font-medium whitespace-nowrap text-[#524e7e]">
              {company.sector}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function TrustMarquee() {
  return (
    <section
      aria-labelledby="trust-heading"
      className="border-t border-[#2e2874]/10 bg-white py-[clamp(44px,6vw,76px)] text-[#1a1550]"
    >
      <div className="mx-auto max-w-[1240px] px-[max(5vw,18px)]">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="mb-2.5 inline-block h-1 w-10 rounded-full bg-[#fdb913]" />
            <h2
              id="trust-heading"
              className="text-[clamp(24px,3vw,36px)] font-medium leading-[1.12] tracking-[-0.02em] text-[#1a1550]"
            >
              Built for teams, clinics &amp; everyday desks.
            </h2>
          </div>
          <p className="max-w-[38ch] text-[14px] text-[#524e7e]">
            Sample company strip for preview — replace with confirmed partner logos before launch.
          </p>
        </div>
      </div>

      {/* Seamless right-to-left loop with eased edge fades */}
      <div className="sc-marquee-wrap relative w-full overflow-hidden py-1.5">
        <div className="sc-marquee-track">
          <LogoGroup />
          <LogoGroup ariaHidden />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-28"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.82) 32%, rgba(255,255,255,0.34) 68%, rgba(255,255,255,0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-28"
          style={{
            background:
              'linear-gradient(270deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.82) 32%, rgba(255,255,255,0.34) 68%, rgba(255,255,255,0) 100%)',
          }}
        />
      </div>
    </section>
  );
}
