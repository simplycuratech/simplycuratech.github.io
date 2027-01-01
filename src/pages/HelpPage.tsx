import BlurText from '@/components/BlurText';
import { DealerFormSection } from '@/components/DealerFormSection';
import { FAQ_ITEMS } from '@/data/siteData';

export function HelpPage() {
  const tbc = (
    <span className="inline-block rounded-md border border-dashed border-current px-2.5 py-0.5 text-[15px] opacity-85">
      To confirm
    </span>
  );

  return (
    <main id="main-content" tabIndex={-1} className="bg-white text-[#1a1550]">
      <section className="px-[max(5vw,18px)] py-[clamp(56px,8vw,96px)]">
        <div className="mx-auto max-w-[1240px]">
          <BlurText
            as="h1"
            text="Help, kept short."
            trigger="load"
            delay={70}
            blur={6}
            distance={20}
            className="text-[clamp(42px,6vw,78px)] font-medium leading-[1.04] tracking-[-0.03em] text-[#1a1550]"
          />

          <div className="mt-9 grid grid-cols-1 gap-[clamp(32px,6vw,90px)] lg:grid-cols-[1.5fr_1fr]">
            <div>
              {FAQ_ITEMS.map((item, i) => (
                <details
                  key={item.q}
                  open={i === 0}
                  className="border-t border-[#dddbef] last-of-type:border-b"
                >
                  <summary className="cursor-pointer py-4 text-[20px] font-medium">
                    {item.q}
                  </summary>
                  <p className="max-w-[44em] pb-5 text-[16px] text-[#5b5788]">{item.a}</p>
                </details>
              ))}
            </div>

            <div>
              <h3 className="text-[21px] font-medium">Talk to us</h3>
              <p className="mt-2.5 mb-7 text-[17px] leading-relaxed text-[#2d295c]">
                +91 90195 35387
                <br />
                <a
                  href="mailto:contactus@simplycura.com"
                  className="text-[#2e2874] no-underline transition hover:underline"
                >
                  contactus@simplycura.com
                </a>
              </p>

              <h3 className="text-[21px] font-medium">Policies</h3>
              <dl className="mt-3 text-[16px]">
                {[
                  [
                    'Delivery',
                    <>
                      Across India.{' '}
                      <span className="inline-block rounded-md border border-dashed border-current px-2.5 py-0.5 text-[15px] opacity-85">
                        Days to confirm
                      </span>
                    </>,
                  ],
                  ['Returns and refunds', tbc],
                  ['Warranty', tbc],
                  ['Grievance officer', tbc],
                  ['Company and GSTIN', tbc],
                ].map(([k, v], i) => (
                  <div
                    key={i}
                    className="grid grid-cols-[1fr_1.15fr] gap-3 rounded-lg px-3 py-2.5 odd:bg-[#f5f5fb]"
                  >
                    <dt className="text-[#5b5788]">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <DealerFormSection />
    </main>
  );
}
