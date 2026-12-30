import { PersonSvg } from '@/components/Illustrations';
import { SEVEN_POINTS } from '@/data/siteData';

interface HowToSitSectionProps {
  onNavigate: (hash: string) => void;
}

export function HowToSitSection({ onNavigate }: HowToSitSectionProps) {
  return (
    <section
      id="how-to-sit"
      aria-labelledby="how-to-sit-heading"
      className="bg-white px-[max(5vw,18px)] py-[clamp(56px,8vw,112px)] text-[#0e0b2b]"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2
              id="how-to-sit-heading"
              className="text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#0e0b2b]"
            >
              How to sit.
            </h2>
            <p className="mt-3 max-w-[56ch] text-[clamp(16px,1.4vw,19px)] font-normal text-[#4f4b74]">
              Seven points. One good seat. Match the numbers to the figure.
            </p>
          </div>
          <a
            href="#science"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('science');
            }}
            className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white px-7 text-[14px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-[#f4f4f9]"
          >
            Read the sitting guide
          </a>
        </div>

        <div className="grid grid-cols-1 items-center gap-[clamp(28px,5vw,76px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="rounded-[3px] border border-[#0e0b2b]/10 bg-[#f4f4f9] p-[clamp(16px,2.5vw,28px)]">
            <PersonSvg t={1} marks />
          </div>

          <ol className="m-0 grid list-none divide-y divide-[#0e0b2b]/10 border-y border-[#0e0b2b]/10 p-0">
            {SEVEN_POINTS.map((pt, i) => (
              <li
                key={pt.title}
                className="grid grid-cols-[36px_1fr] items-center gap-4 px-2 py-3.5 transition hover:bg-[#f4f4f9]"
              >
                <i className="sc-num grid h-8 w-8 place-items-center rounded-[2px] bg-[#fdb913] text-[13px] font-semibold not-italic text-[#0e0b2b]">
                  {i + 1}
                </i>
                <span className="text-[16px] leading-snug">
                  <b className="font-semibold text-[#0e0b2b]">{pt.title}.</b>{' '}
                  <span className="text-[#4f4b74]">{pt.desc}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
