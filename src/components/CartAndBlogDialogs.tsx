import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import { BLOGS, formatINR, PRODUCTS } from '@/data/siteData';

interface CartDialogProps {
  open: boolean;
  cart: Record<string, number>;
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onBrowseSeats?: () => void;
  onNavigatePolicy?: (hash: string) => void;
}

export function CartDialog({
  open,
  cart,
  onClose,
  onUpdateQty,
  onBrowseSeats,
  onNavigatePolicy,
}: CartDialogProps) {
  const [payMsg, setPayMsg] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [consentError, setConsentError] = useState('');
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const items = PRODUCTS.filter((p) => (cart[p.id] || 0) > 0);
  const hasUnpriced = items.some((p) => !p.price);
  const subtotal = items.reduce((sum, p) => sum + (p.price ?? 0) * (cart[p.id] || 0), 0);

  const handleClose = () => {
    setPayMsg('');
    setConsentError('');
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPayMsg('');
        setConsentError('');
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lastFocusedRef.current?.focus();
    };
  }, [open, onClose]);

  const handleCheckout = () => {
    if (!acceptedTerms) {
      setPayMsg('');
      setConsentError('Please accept the Terms & Conditions and Privacy Policy before checkout.');
      consentRef.current?.focus();
      return;
    }
    setConsentError('');
    setPayMsg('Policies accepted. Checkout opens once online payments go live.');
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Your cart"
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={handleClose}
            className="absolute inset-0 bg-[#2e2874]/35 backdrop-blur-xs"
          />
          <motion.div
            initial={reduceMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="relative flex h-[100svh] w-[min(440px,100vw)] flex-col bg-white p-6 text-[#1a1550] shadow-[-16px_0_48px_rgba(46,40,116,0.16)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[21px] font-medium">Your cart</h3>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleClose}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[3px] border border-[#0e0b2b]/14 bg-[#f4f4f9] px-4 whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-white"
              >
                <X size={16} aria-hidden="true" />
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4">
              {items.length ? (
                <div className="space-y-5">
                  {items.map((p) => (
                    <div key={p.id} className="grid grid-cols-[100px_1fr] items-center gap-4">
                      <img
                        src={`/img/${p.images[0]}.webp`}
                        alt={p.name}
                        className="rounded-lg bg-[#eeedf8] p-2.5"
                      />
                      <div>
                        <h4 className="text-[18px] font-semibold leading-tight">{p.name}</h4>
                        <p className="mt-0.5 text-[13px] text-[#524e7e]">
                          {p.skuLabel} · {p.color}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-lg bg-[#f5f5fb]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(p.id, -1)}
                              aria-label={`Fewer ${p.name}`}
                              className="h-10 w-10 text-[20px] text-[#1a1550]"
                            >
                              −
                            </button>
                            <output className="sc-num min-w-[26px] text-center text-[15px] font-medium">
                              {cart[p.id]}
                            </output>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(p.id, 1)}
                              aria-label={`More ${p.name}`}
                              className="h-10 w-10 text-[20px] text-[#1a1550]"
                            >
                              +
                            </button>
                          </div>
                          <span className="sc-num text-[15px] font-semibold text-[#2e2874]">
                            {p.price ? formatINR(p.price * (cart[p.id] || 0)) : 'TBD'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="my-10 flex flex-col items-center rounded-2xl bg-[#f5f5fb] px-6 py-10 text-center">
                  <span className="mb-4 grid h-14 w-14 place-items-center rounded-[3px] border border-[#0e0b2b]/10 bg-white text-[#0e0b2b]">
                    <ShoppingBag size={24} aria-hidden="true" />
                  </span>
                  <p className="text-[19px] font-semibold text-[#1a1550]">Your cart is empty</p>
                  <p className="mt-1.5 max-w-[26ch] text-[15px] text-[#524e7e]">
                    Pick an adult or kids posture seat to compare models and calculate your total.
                  </p>
                  {onBrowseSeats && (
                    <button
                      type="button"
                      onClick={onBrowseSeats}
                      className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-[3px] bg-[#0e0b2b] px-6 text-[14px] font-medium whitespace-nowrap text-white transition hover:bg-[#2e2874]"
                    >
                      Browse seats
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="mt-auto">
              <div className="flex items-baseline justify-between border-t border-[#2e2874]/12 py-4 text-[17px]">
                <span className="font-medium">Total</span>
                {items.length === 0 ? (
                  <span className="sc-num font-semibold text-[#2e2874]">{formatINR(0)}</span>
                ) : hasUnpriced ? (
                  <span className="sc-num font-semibold text-[#2e2874]">
                    {formatINR(subtotal)}+{' '}
                    <span className="ml-1 inline-block rounded-md border border-dashed border-current px-2 py-0.5 text-[12px] font-normal opacity-80">
                      + TBD item
                    </span>
                  </span>
                ) : (
                  <span className="sc-num text-[22px] font-semibold text-[#2e2874]">
                    {formatINR(subtotal)}
                  </span>
                )}
              </div>
              {items.length > 0 && (
                <>
                  <div
                    className={`mb-3.5 rounded-[3px] border p-3.5 transition-colors ${
                      consentError
                        ? 'border-[#b45309] bg-[#fffbeb]'
                        : acceptedTerms
                          ? 'border-[#0e0b2b]/35 bg-white'
                          : 'border-[#0e0b2b]/14 bg-[#f4f4f9]'
                    }`}
                  >
                    <label
                      htmlFor="cart-policy-consent"
                      className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-snug text-[#0e0b2b]"
                    >
                      <input
                        ref={consentRef}
                        id="cart-policy-consent"
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => {
                          setAcceptedTerms(e.target.checked);
                          if (e.target.checked) setConsentError('');
                          setPayMsg('');
                        }}
                        aria-invalid={Boolean(consentError)}
                        aria-describedby={consentError ? 'cart-consent-error' : undefined}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded-[2px] accent-[#0e0b2b]"
                      />
                      <span>
                        I accept the{' '}
                        <a
                          href="#policies"
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigatePolicy?.('policies');
                          }}
                          className="font-semibold text-[#2e2874] no-underline hover:underline"
                        >
                          Terms &amp; Conditions
                        </a>{' '}
                        and{' '}
                        <a
                          href="#privacy-policy"
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigatePolicy?.('privacy-policy');
                          }}
                          className="font-semibold text-[#2e2874] no-underline hover:underline"
                        >
                          Privacy Policy
                        </a>
                        .
                      </span>
                    </label>
                    {consentError && (
                      <p
                        id="cart-consent-error"
                        role="alert"
                        className="mt-2 text-[12.5px] font-semibold leading-snug text-[#9a4606]"
                      >
                        {consentError}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="inline-flex min-h-[52px] w-full items-center justify-center rounded-[3px] bg-[#fdb913] px-6 text-[15px] font-semibold whitespace-nowrap text-[#0e0b2b] shadow-[0_8px_20px_rgba(118,82,0,0.2)] transition hover:bg-[#ffca45]"
                  >
                    Checkout
                  </button>
                </>
              )}
              {payMsg && (
                <p role="status" className="mt-2.5 text-[14px] font-medium text-[#2e2874]">
                  {payMsg}
                </p>
              )}
              {onNavigatePolicy && (
                <p className="mt-1 text-[12.5px] leading-relaxed text-[#4f4b74]">
                  Orders are subject to our{' '}
                  <a
                    href="#shipping-policy"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePolicy('shipping-policy');
                    }}
                    className="font-medium text-[#2e2874] no-underline hover:underline"
                  >
                    Shipping
                  </a>
                  ,{' '}
                  <a
                    href="#cancellation-policy"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePolicy('cancellation-policy');
                    }}
                    className="font-medium text-[#2e2874] no-underline hover:underline"
                  >
                    Cancellation
                  </a>
                  ,{' '}
                  <a
                    href="#return-policy"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePolicy('return-policy');
                    }}
                    className="font-medium text-[#2e2874] no-underline hover:underline"
                  >
                    Return
                  </a>{' '}
                  &amp;{' '}
                  <a
                    href="#payment-policy"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePolicy('payment-policy');
                    }}
                    className="font-medium text-[#2e2874] no-underline hover:underline"
                  >
                    Payment
                  </a>{' '}
                  policies.
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface BlogDialogProps {
  blogIndex: number | null;
  onClose: () => void;
}

export function BlogDialog({ blogIndex, onClose }: BlogDialogProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const article = blogIndex !== null ? BLOGS[blogIndex] : null;

  useEffect(() => {
    if (!article) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lastFocusedRef.current?.focus();
    };
  }, [article, onClose]);

  return (
    <AnimatePresence>
      {article && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Article"
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#2e2874]/35 backdrop-blur-xs"
          />
          <motion.div
            initial={reduceMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="relative flex h-[100svh] w-[min(460px,100vw)] flex-col bg-white p-6 text-[#1a1550] shadow-[-16px_0_48px_rgba(46,40,116,0.16)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[21px] font-medium">Blog</h3>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[3px] border border-[#0e0b2b]/14 bg-[#f4f4f9] px-4 whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-white"
              >
                <X size={16} aria-hidden="true" />
                Close
              </button>
            </div>
            <div className="overflow-y-auto py-6">
              <h2 className="text-[32px] font-medium leading-[1.1] tracking-[-0.02em]">
                {article.title}
              </h2>
              <div className="mt-5 space-y-4 text-[17px] leading-relaxed text-[#2d295c]">
                {article.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
