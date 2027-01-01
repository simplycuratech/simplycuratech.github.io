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
  const cls = 'h-5 w-5 shrink-0 text-[#0e0b2b]';
  switch (mark) {
    case 'peaks':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path d="M3 18L9 7l4 6.5L16.5 9 21 18H3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="miter" />
          <rect x="15" y="4" width="3.2" height="3.2" fill="#fdb913" />
        </svg>
      );
    case 'pulse':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path d="M3 12h4l2.5-6 4 12 2.5-6H21" stroke="currentColor" strokeWidth="1.9" strokeLinecap="square" />
          <rect x="8.2" y="4.5" width="2.8" height="2.8" fill="#fdb913" />
        </svg>
      );
    case 'grid':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <rect x="3.5" y="3.5" width="7" height="7" stroke="currentColor" strokeWidth="1.8" />
          <rect x="13.5" y="3.5" width="7" height="7" fill="#fdb913" />
          <rect x="3.5" y="13.5" width="7" height="7" stroke="currentColor" strokeWidth="1.8" />
          <rect x="13.5" y="13.5" width="7" height="7" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'arch':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path d="M5 19v-7a7 7 0 0 1 14 0v7" stroke="currentColor" strokeWidth="1.9" />
          <path d="M9 19v-5a3 3 0 0 1 6 0v5" stroke="#fdb913" strokeWidth="1.9" />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <polygon points="12,3 21,9 21,15 12,21 3,15 3,9" stroke="currentColor" strokeWidth="1.8" />
          <rect x="10" y="10" width="4" height="4" fill="#fdb913" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z" stroke="currentColor" strokeWidth="1.8" />
          <path d="M5 19l8-8" stroke="#fdb913" strokeWidth="2" />
        </svg>
      );
    case 'orbit':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <rect x="5.5" y="5.5" width="13" height="13" stroke="currentColor" strokeWidth="1.8" transform="rotate(45 12 12)" />
          <rect x="10" y="10" width="4" height="4" fill="#fdb913" />
        </svg>
      );
    case 'bars':
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <rect x="4" y="13" width="3.5" height="7" fill="currentColor" />
          <rect x="10.25" y="8" width="3.5" height="12" fill="#fdb913" />
          <rect x="16.5" y="4" width="3.5" height="16" fill="currentColor" />
        </svg>
      );
  }
}

function LogoGroup({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <ul
      aria-hidden={ariaHidden || undefined}
      className={`m-0 flex shrink-0 list-none items-center gap-3 p-0 pr-3 ${
        ariaHidden ? 'sc-marquee-clone' : 'sc-marquee-primary'
      }`}
    >
      {SAMPLE_COMPANIES.map((company) => (
        <li
          key={company.name}
          className="flex shrink-0 items-center gap-3 rounded-[3px] border border-[#0e0b2b]/12 bg-[#f4f4f9] px-5 py-3.5 transition-colors duration-200 hover:border-[#0e0b2b]/45 hover:bg-white"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[2px] border border-[#0e0b2b]/10 bg-white">
            <CompanyMark mark={company.mark} />
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-semibold tracking-[-0.01em] whitespace-nowrap text-[#0e0b2b]">
              {company.name}
            </span>
            <span className="block text-[12px] font-medium whitespace-nowrap text-[#4f4b74]">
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
          <p className="max-w-[38ch] text-[13px] font-medium text-[#4f4b74]">
            Preview placeholder brands &mdash; replace with confirmed partners before launch.
          </p>
        </div>
      </div>

      {/* Seamless right-to-left loop with eased white edge fades */}
      <div className="sc-marquee-wrap relative w-full overflow-hidden py-1">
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
