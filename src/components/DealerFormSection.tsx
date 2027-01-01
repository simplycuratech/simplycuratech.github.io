import { useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, Mail } from 'lucide-react';

const CONTACT_EMAIL = 'contactus@simplycura.com';
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

interface DealerValues {
  name: string;
  mobile: string;
  email: string;
  city: string;
  honey: string;
}

type FieldKey = 'name' | 'mobile' | 'email' | 'city';
type DealerErrors = Partial<Record<FieldKey, string>>;

function validateDealer(values: DealerValues): DealerErrors {
  const errors: DealerErrors = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Enter your full name.';
  }
  const digits = values.mobile.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) {
    errors.mobile = 'Enter a valid mobile number (8 to 15 digits).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (values.city.trim().length < 2) {
    errors.city = 'Enter your city.';
  }
  return errors;
}

export function DealerFormSection() {
  const [values, setValues] = useState<DealerValues>({
    name: '',
    mobile: '',
    email: '',
    city: '',
    honey: '',
  });
  const [errors, setErrors] = useState<DealerErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const updateField = (key: FieldKey, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (status === 'error') {
      setStatus('idle');
      setFeedback('');
    }
  };

  const mailtoFallbackHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `Dealer Inquiry — ${values.city || 'SimplyCura'}`
  )}&body=${encodeURIComponent(
    `Name: ${values.name}\nMobile: ${values.mobile}\nEmail: ${values.email}\nCity: ${values.city}\n`
  )}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (values.honey) return; // Honeypot bot guard

    const nextErrors = validateDealer(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus('idle');
      setFeedback('Please check the highlighted fields and try again.');
      return;
    }

    setErrors({});
    setStatus('submitting');
    setFeedback('');

    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `New Dealer Inquiry — ${values.city.trim()} (${values.name.trim()})`,
          _template: 'table',
          _captcha: 'false',
          Name: values.name.trim(),
          Mobile: values.mobile.trim(),
          Email: values.email.trim(),
          City: values.city.trim(),
          Source: 'SimplyCura Website — Become a Dealer',
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean | string;
        message?: string;
      } | null;

      if (!response.ok || data?.success === 'false' || data?.success === false) {
        const msg =
          data?.message ||
          `Could not send automatically right now. Email us directly at ${CONTACT_EMAIL}.`;
        setStatus('error');
        setFeedback(msg);
        return;
      }

      setStatus('success');
      setFeedback(
        `Thank you, ${values.name.trim()}. Your dealer inquiry has been sent to ${CONTACT_EMAIL}.`
      );
      setValues({ name: '', mobile: '', email: '', city: '', honey: '' });
    } catch {
      setStatus('error');
      setFeedback(
        `Network issue while sending. Please use the direct email option below to send your details to ${CONTACT_EMAIL}.`
      );
    }
  };

  return (
    <section
      id="dealer"
      aria-labelledby="dealer-heading"
      className="sc-dark-focus border-t border-white/10 bg-[#0e0b2b] px-[max(5vw,18px)] py-[clamp(48px,6.5vw,84px)] text-white"
    >
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-start gap-[clamp(28px,5vw,72px)] lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
        <div>
          <h2
            id="dealer-heading"
            className="text-[clamp(32px,4.2vw,52px)] font-semibold leading-[1.03] tracking-[-0.03em] text-white"
          >
            Become a dealer.
          </h2>
          <p className="mt-4 max-w-[36ch] text-[clamp(16px,1.4vw,19px)] leading-relaxed text-[#c8c5e3]">
            Join 37+ active dealers across India and Dubai. Share your details and our partnerships
            team will reach out directly.
          </p>
          <div className="mt-7 border-t border-white/12 pt-5 text-[14px] text-[#c8c5e3]">
            <p className="font-semibold text-white">Direct partnerships inbox</p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-1 inline-flex items-center gap-1.5 text-[#fdb913] no-underline transition hover:underline"
            >
              <Mail size={15} aria-hidden="true" />
              <span>{CONTACT_EMAIL}</span>
            </a>
          </div>
        </div>

        <div className="rounded-[3px] border border-white/14 bg-white p-[clamp(22px,3vw,36px)] text-[#0e0b2b] shadow-[0_24px_56px_rgba(4,2,18,0.42)]">
          {status === 'success' ? (
            <div role="status" className="py-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] bg-[#fdb913] text-[#0e0b2b]">
                <CheckCircle2 size={22} aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-[24px] font-semibold tracking-[-0.02em] text-[#0e0b2b]">
                Inquiry submitted.
              </h3>
              <p className="mt-2 max-w-[44ch] text-[15px] leading-relaxed text-[#4f4b74]">
                {feedback}
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatus('idle');
                  setFeedback('');
                }}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white px-6 text-[14px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-[#f4f4f9]"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={handleSubmit} className="grid gap-4">
              {/* Honeypot anti-spam field */}
              <input
                type="text"
                name="_honey"
                tabIndex={-1}
                autoComplete="off"
                value={values.honey}
                onChange={(e) => setValues((prev) => ({ ...prev, honey: e.target.value }))}
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="dealer-name"
                    className="mb-1.5 block text-[13px] font-semibold text-[#0e0b2b]"
                  >
                    Name
                  </label>
                  <input
                    id="dealer-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Your full name"
                    value={values.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'dealer-name-err' : undefined}
                    className={`min-h-[46px] w-full rounded-[2px] border bg-[#f4f4f9] px-3.5 text-[15px] text-[#0e0b2b] placeholder:text-[#4f4b74]/75 focus:bg-white ${
                      errors.name ? 'border-[#b45309] ring-1 ring-[#b45309]' : 'border-[#0e0b2b]/18'
                    }`}
                  />
                  {errors.name && (
                    <p id="dealer-name-err" role="alert" className="mt-1 text-[12px] font-semibold text-[#9a4606]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="dealer-mobile"
                    className="mb-1.5 block text-[13px] font-semibold text-[#0e0b2b]"
                  >
                    Mobile
                  </label>
                  <input
                    id="dealer-mobile"
                    name="mobile"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    value={values.mobile}
                    onChange={(e) => updateField('mobile', e.target.value)}
                    aria-invalid={Boolean(errors.mobile)}
                    aria-describedby={errors.mobile ? 'dealer-mobile-err' : undefined}
                    className={`sc-num min-h-[46px] w-full rounded-[2px] border bg-[#f4f4f9] px-3.5 text-[15px] text-[#0e0b2b] placeholder:text-[#4f4b74]/75 focus:bg-white ${
                      errors.mobile ? 'border-[#b45309] ring-1 ring-[#b45309]' : 'border-[#0e0b2b]/18'
                    }`}
                  />
                  {errors.mobile && (
                    <p id="dealer-mobile-err" role="alert" className="mt-1 text-[12px] font-semibold text-[#9a4606]">
                      {errors.mobile}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="dealer-email"
                    className="mb-1.5 block text-[13px] font-semibold text-[#0e0b2b]"
                  >
                    Email
                  </label>
                  <input
                    id="dealer-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={values.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'dealer-email-err' : undefined}
                    className={`min-h-[46px] w-full rounded-[2px] border bg-[#f4f4f9] px-3.5 text-[15px] text-[#0e0b2b] placeholder:text-[#4f4b74]/75 focus:bg-white ${
                      errors.email ? 'border-[#b45309] ring-1 ring-[#b45309]' : 'border-[#0e0b2b]/18'
                    }`}
                  />
                  {errors.email && (
                    <p id="dealer-email-err" role="alert" className="mt-1 text-[12px] font-semibold text-[#9a4606]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="dealer-city"
                    className="mb-1.5 block text-[13px] font-semibold text-[#0e0b2b]"
                  >
                    City
                  </label>
                  <input
                    id="dealer-city"
                    name="city"
                    type="text"
                    required
                    autoComplete="address-level2"
                    placeholder="Bengaluru"
                    value={values.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? 'dealer-city-err' : undefined}
                    className={`min-h-[46px] w-full rounded-[2px] border bg-[#f4f4f9] px-3.5 text-[15px] text-[#0e0b2b] placeholder:text-[#4f4b74]/75 focus:bg-white ${
                      errors.city ? 'border-[#b45309] ring-1 ring-[#b45309]' : 'border-[#0e0b2b]/18'
                    }`}
                  />
                  {errors.city && (
                    <p id="dealer-city-err" role="alert" className="mt-1 text-[12px] font-semibold text-[#9a4606]">
                      {errors.city}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[3px] bg-[#fdb913] px-7 text-[15px] font-semibold whitespace-nowrap text-[#0e0b2b] shadow-[0_10px_22px_rgba(118,82,0,0.18)] transition hover:bg-[#ffca45] disabled:cursor-wait disabled:opacity-70"
                >
                  {status === 'submitting' ? 'Sending inquiry…' : 'Submit dealer inquiry'}
                </button>
                {status === 'error' && (
                  <a
                    href={mailtoFallbackHref}
                    className="inline-flex min-h-[48px] items-center gap-1.5 rounded-[3px] border border-[#0e0b2b]/20 bg-white px-5 text-[14px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-[#f4f4f9]"
                  >
                    <span>Open email draft</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                )}
              </div>

              {feedback && (
                <p
                  role={status === 'error' ? 'alert' : 'status'}
                  className="text-[13px] font-semibold leading-snug text-[#9a4606]"
                >
                  {feedback}
                </p>
              )}

              <p className="border-t border-[#0e0b2b]/10 pt-3 text-[12px] leading-relaxed text-[#4f4b74]">
                Delivered to <span className="font-medium text-[#0e0b2b]">{CONTACT_EMAIL}</span> via
                FormSubmit. On the first submission, click the one-time activation link sent to that
                inbox to turn on automated emails.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
