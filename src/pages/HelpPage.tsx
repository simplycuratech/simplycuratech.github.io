import { ExternalLink, FileText, Mail, Phone } from 'lucide-react';
import BlurText from '@/components/BlurText';
import { DealerFormSection } from '@/components/DealerFormSection';
import { getPolicyById, POLICIES, type PolicyId } from '@/data/policiesData';
import { FAQ_ITEMS } from '@/data/siteData';

interface HelpPageProps {
  activePolicyId: PolicyId;
  onSelectPolicy: (id: PolicyId) => void;
}

export function HelpPage({ activePolicyId, onSelectPolicy }: HelpPageProps) {
  const activePolicy = getPolicyById(activePolicyId);
  const tbc = (
    <span className="inline-block rounded-[2px] border border-dashed border-current px-2 py-0.5 text-[13px] opacity-85">
      To confirm
    </span>
  );

  return (
    <main id="main-content" tabIndex={-1} className="bg-white text-[#0e0b2b]">
      {/* FAQ & Quick Summary */}
      <section className="px-[max(5vw,18px)] py-[clamp(48px,7vw,84px)]">
        <div className="mx-auto max-w-[1240px]">
          <BlurText
            as="h1"
            text="Help, kept short."
            trigger="load"
            delay={70}
            blur={6}
            distance={20}
            className="text-[clamp(40px,5.6vw,72px)] font-semibold leading-[1.02] tracking-[-0.035em] text-[#0e0b2b]"
          />

          <div className="mt-9 grid grid-cols-1 gap-[clamp(32px,6vw,84px)] lg:grid-cols-[1.45fr_1fr]">
            <div>
              {FAQ_ITEMS.map((item, i) => (
                <details
                  key={item.q}
                  open={i === 0}
                  className="border-t border-[#0e0b2b]/12 last-of-type:border-b"
                >
                  <summary className="cursor-pointer py-4 text-[19px] font-medium text-[#0e0b2b]">
                    {item.q}
                  </summary>
                  <p className="max-w-[44em] pb-5 text-[15.5px] leading-relaxed text-[#4f4b74]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>

            <div>
              <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-[#0e0b2b]">
                Talk to us
              </h2>
              <div className="mt-3 mb-7 space-y-1.5 text-[16px] text-[#0e0b2b]">
                <p>
                  <a
                    href="tel:+919019535387"
                    className="sc-num inline-flex items-center gap-2 text-[#0e0b2b] no-underline transition hover:text-[#2e2874]"
                  >
                    <Phone size={15} aria-hidden="true" className="text-[#2e2874]" />
                    <span>+91 90195 35387</span>
                  </a>
                </p>
                <p>
                  <a
                    href="mailto:contactus@simplycura.com"
                    className="inline-flex items-center gap-2 text-[#2e2874] no-underline transition hover:underline"
                  >
                    <Mail size={15} aria-hidden="true" />
                    <span>contactus@simplycura.com</span>
                  </a>
                </p>
                <p className="pt-1 text-[14px] text-[#4f4b74]">
                  Monday to Saturday, 9:30 AM to 5:30 PM IST
                </p>
              </div>

              <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-[#0e0b2b]">
                Policy summary
              </h2>
              <dl className="mt-3 divide-y divide-[#0e0b2b]/10 border-y border-[#0e0b2b]/10 text-[15px]">
                {(
                  [
                    [
                      'Delivery',
                      'Across India. Standard processing: 1–3 business days.',
                      'shipping-policy',
                    ],
                    [
                      'Returns & replacement',
                      'No change-of-mind returns; damaged, defective or wrong items covered per policy.',
                      'return-policy',
                    ],
                    [
                      'Refunds',
                      'Initiated within 5–7 business days of approval.',
                      'refund-policy',
                    ],
                    ['Warranty', '1 year for manufacturing defect.', 'warranty-policy'],
                    [
                      'Grievance Redressal',
                      'SimplyCura Grievance Redressal Team · Ack within 48 hrs · Resolution within 1 month.',
                      'grievance-policy',
                    ],
                  ] as const
                ).map(([label, desc, policyId]) => (
                  <div
                    key={label}
                    className="grid grid-cols-[120px_1fr] items-start gap-3 py-3 sm:grid-cols-[142px_1fr]"
                  >
                    <dt className="font-medium text-[#4f4b74]">{label}</dt>
                    <dd className="text-[#0e0b2b]">
                      <span>{desc}</span>{' '}
                      <a
                        href={`#${policyId}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectPolicy(policyId);
                        }}
                        className="ml-1 inline-block text-[13px] font-semibold whitespace-nowrap text-[#2e2874] no-underline transition hover:text-[#0e0b2b] hover:underline"
                      >
                        Read policy
                      </a>
                    </dd>
                  </div>
                ))}
                <div className="grid grid-cols-[120px_1fr] items-start gap-3 py-3 sm:grid-cols-[142px_1fr]">
                  <dt className="font-medium text-[#4f4b74]">Company &amp; GSTIN</dt>
                  <dd className="text-[#0e0b2b]">
                    SimplyCura Private Limited &middot; GSTIN: {tbc}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Complete Terms & Policies Reader (all 10 official documents) */}
      <section
        id="policies"
        aria-labelledby="policies-heading"
        className="border-t border-[#0e0b2b]/10 bg-[#f4f4f9] px-[max(5vw,18px)] py-[clamp(48px,7vw,84px)] text-[#0e0b2b]"
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="sc-num inline-block rounded-[2px] bg-[#fdb913] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#0e0b2b]">
                Effective 2 January 2027
              </span>
              <h2
                id="policies-heading"
                className="mt-2.5 text-[clamp(30px,4vw,48px)] font-semibold leading-[1.04] tracking-[-0.03em] text-[#0e0b2b]"
              >
                Terms &amp; Policies.
              </h2>
            </div>
            <p className="max-w-[48ch] text-[14.5px] leading-relaxed text-[#4f4b74]">
              Official customer policies for SimplyCura Private Limited (www.simplycura.com). Select
              any policy below to read it in full.
            </p>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
            {/* Policy Selector Navigation */}
            <nav
              aria-label="Terms and policies list"
              className="flex gap-2 overflow-x-auto pb-2 lg:sticky lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0"
              style={{ top: 'calc(var(--header-h, 102px) + 18px)' }}
            >
              {POLICIES.map((pol, idx) => {
                const isActive = pol.id === activePolicy.id;
                return (
                  <button
                    key={pol.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onSelectPolicy(pol.id)}
                    className={`group flex shrink-0 items-center justify-between gap-3 rounded-[3px] border px-3.5 py-2.5 text-left text-[14px] font-medium whitespace-nowrap transition lg:w-full lg:whitespace-normal ${
                      isActive
                        ? 'border-[#0e0b2b] bg-[#0e0b2b] text-white shadow-[0_8px_20px_rgba(14,11,43,0.16)]'
                        : 'border-[#0e0b2b]/12 bg-white text-[#0e0b2b] hover:border-[#0e0b2b] hover:bg-[#0e0b2b] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`sc-num text-[11px] font-semibold ${
                          isActive
                            ? 'text-[#fdb913]'
                            : 'text-[#4f4b74] group-hover:text-[#fdb913]'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{pol.shortTitle}</span>
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Active Legal Policy Document */}
            <article
              key={activePolicy.id}
              data-policy-id={activePolicy.id}
              aria-labelledby="active-policy-title"
              className="rounded-[3px] border border-[#0e0b2b]/12 bg-white p-[clamp(22px,3.2vw,42px)] shadow-[0_14px_34px_rgba(14,11,43,0.06)]"
            >
              <header className="border-b border-[#0e0b2b]/10 pb-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#2e2874]">
                    <FileText size={14} aria-hidden="true" />
                    <span>SimplyCura Private Limited</span>
                  </span>
                  <span className="sc-num rounded-[2px] border border-[#0e0b2b]/12 bg-[#f4f4f9] px-2.5 py-0.5 text-[12px] font-medium text-[#4f4b74]">
                    Effective Date: {activePolicy.effectiveDate}
                  </span>
                </div>
                <h3
                  id="active-policy-title"
                  className="mt-3 text-[clamp(24px,2.8vw,34px)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#0e0b2b]"
                >
                  {activePolicy.title}
                </h3>
                <div className="mt-4 space-y-2.5 text-[15.5px] leading-relaxed text-[#4f4b74]">
                  {activePolicy.intro.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
              </header>

              <div className="mt-7 space-y-7">
                {activePolicy.sections.map((sec) => (
                  <section key={sec.heading} className="space-y-2.5">
                    <h4 className="text-[17px] font-semibold tracking-[-0.01em] text-[#0e0b2b]">
                      {sec.heading}
                    </h4>

                    {sec.paragraphs?.map((para) => (
                      <p key={para} className="text-[15px] leading-relaxed text-[#2d295c]">
                        {para}
                      </p>
                    ))}

                    {sec.subgroups?.map((sub) => (
                      <div key={sub.label} className="pt-1">
                        <p className="text-[14px] font-semibold text-[#0e0b2b]">{sub.label}</p>
                        <ul className="mt-1.5 m-0 list-none space-y-1.5 p-0">
                          {sub.bullets.map((b) => (
                            <li
                              key={b}
                              className="border-l-2 border-[#fdb913] pl-3 text-[14.5px] leading-snug text-[#2d295c]"
                            >
                              {b}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}

                    {sec.bullets && (
                      <ul className="m-0 list-none space-y-1.5 pt-0.5 p-0">
                        {sec.bullets.map((b) => (
                          <li
                            key={b}
                            className="border-l-2 border-[#fdb913] pl-3 text-[14.5px] leading-snug text-[#2d295c]"
                          >
                            {b}
                          </li>
                        ))}
                      </ul>
                    )}

                    {sec.link && (
                      <p className="pt-1">
                        <a
                          href={sec.link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#0e0b2b]/16 bg-[#f4f4f9] px-3.5 py-2 text-[14px] font-semibold text-[#2e2874] no-underline transition hover:border-[#0e0b2b] hover:bg-white"
                        >
                          <span>{sec.link.label}</span>
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      </p>
                    )}

                    {sec.afterParagraphs?.map((para) => (
                      <p key={para} className="pt-1 text-[15px] leading-relaxed text-[#2d295c]">
                        {para}
                      </p>
                    ))}
                  </section>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      <DealerFormSection />
    </main>
  );
}
