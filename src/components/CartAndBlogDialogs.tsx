import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { BLOGS, PRODUCTS } from '@/data/siteData';

interface CartDialogProps {
  open: boolean;
  cart: Record<string, number>;
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
}

export function CartDialog({ open, cart, onClose, onUpdateQty }: CartDialogProps) {
  const [payMsg, setPayMsg] = useState('');
  const reduceMotion = useReducedMotion() ?? false;
  const items = PRODUCTS.filter((p) => (cart[p.id] || 0) > 0);

  useEffect(() => {
    if (!open) {
      setPayMsg('');
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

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
            onClick={onClose}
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
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#f5f5fb] px-4 whitespace-nowrap text-[#1a1550] transition hover:bg-[#e5e4f5]"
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
                        <h4 className="text-[19px] font-medium">{p.name}</h4>
                        <div className="mt-2 inline-flex items-center rounded-lg bg-[#f3f2fb]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(p.id, -1)}
                            aria-label={`Fewer ${p.name}`}
                            className="h-11 w-11 text-[20px] text-[#1a1550]"
                          >
                            −
                          </button>
                          <output className="min-w-[28px] text-center">{cart[p.id]}</output>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(p.id, 1)}
                            aria-label={`More ${p.name}`}
                            className="h-11 w-11 text-[20px] text-[#1a1550]"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="my-7 text-[#5b5788]">Your cart is empty.</p>
              )}
            </div>

            <div className="mt-auto">
              <div className="flex justify-between border-t border-[#dddbef] py-4 text-[17px]">
                <span>Total</span>
                <span className="inline-block rounded-md border border-dashed border-current px-2.5 py-0.5 text-[15px] opacity-85">
                  Price to confirm
                </span>
              </div>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setPayMsg('Checkout opens once prices and payments are set up.')
                  }
                  className="inline-flex min-h-[52px] w-full items-center justify-center rounded-md bg-[#fdb913] px-6 font-medium whitespace-nowrap text-[#1a1550] shadow-[0_8px_20px_rgba(140,96,0,0.2)] transition hover:bg-[#ffcb4a]"
                >
                  Checkout
                </button>
              )}
              <p role="status" className="mt-2.5 min-h-[1.5em] text-[15px] text-[#5b5788]">
                {payMsg}
              </p>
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
  const article = blogIndex !== null ? BLOGS[blogIndex] : null;

  useEffect(() => {
    if (!article) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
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
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#f5f5fb] px-4 whitespace-nowrap text-[#1a1550] transition hover:bg-[#e5e4f5]"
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
