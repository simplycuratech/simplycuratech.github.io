import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { formatINR, type SeatProduct } from '@/data/siteData';

interface CylindricalCarouselProps {
  products: SeatProduct[];
  onSelect: (id: string) => void;
  onAddToCart: (id: string, qty: number) => void;
}

const CARD_COUNT = 4;
const STEP_DEG = 360 / CARD_COUNT;

function modIndex(n: number, len: number) {
  return ((n % len) + len) % len;
}

export function CylindricalCarousel({
  products,
  onSelect,
  onAddToCart,
}: CylindricalCarouselProps) {
  const items = products.slice(0, CARD_COUNT);
  const stageRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0); // unbounded integer step for infinite seamless loop
  const [dragDeg, setDragDeg] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  const [radius, setRadius] = useState(320);
  const pointerStartX = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const activeIdx = modIndex(step, items.length);

  // Measure container width so cylinder fits cleanly without horizontal overflow on mobile or desktop
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const sync = () => {
      const w = el.clientWidth;
      if (w < 480) setRadius(165);
      else if (w < 760) setRadius(230);
      else if (w < 1024) setRadius(290);
      else setRadius(350);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Gentle auto-loop when idle & reduced-motion is off
  useEffect(() => {
    if (paused || dragging) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setStep((s) => s + 1);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [paused, dragging]);

  const jumpTo = (targetIdx: number) => {
    const current = modIndex(step, items.length);
    let delta = targetIdx - current;
    if (delta > items.length / 2) delta -= items.length;
    if (delta < -items.length / 2) delta += items.length;
    setStep((s) => s + delta);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    pointerStartX.current = e.clientX;
    didDragRef.current = false;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    if (Math.abs(dx) > 6) didDragRef.current = true;
    setDragDeg(dx * 0.24);
  };

  const handlePointerUp = () => {
    if (pointerStartX.current === null) return;
    const moved = dragDeg;
    pointerStartX.current = null;
    setDragging(false);
    setDragDeg(0);
    if (moved <= -18) setStep((s) => s + 1);
    else if (moved >= 18) setStep((s) => s - 1);
  };

  const cylinderAngle = -step * STEP_DEG + dragDeg;

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Top numerical progress & directional controls */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="sc-num text-[15px] font-semibold tracking-wider text-[#2e2874]">
            {String(activeIdx + 1).padStart(2, '0')}
            <span className="mx-1.5 font-normal text-[#524e7e]">/</span>
            <span className="font-normal text-[#524e7e]">
              {String(items.length).padStart(2, '0')}
            </span>
          </span>
          <span className="h-1 w-20 overflow-hidden rounded-full bg-[#2e2874]/12">
            <span
              className="block h-full rounded-full bg-[#fdb913] transition-[width] duration-300"
              style={{ width: `${((activeIdx + 1) / items.length) * 100}%` }}
            />
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            aria-label="Previous seat variant"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#2e2874]/15 bg-[#f5f5fb] text-[#2e2874] transition hover:bg-[#2e2874] hover:text-white"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            aria-label="Next seat variant"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#2e2874]/15 bg-[#f5f5fb] text-[#2e2874] transition hover:bg-[#2e2874] hover:text-white"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 3D Cylindrical Drum Stage */}
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured SimplyCura variants"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative h-[470px] w-full cursor-grab touch-pan-y select-none overflow-hidden rounded-2xl bg-[radial-gradient(62%_70%_at_50%_46%,#ffffff_0%,#f5f5fb_64%,#ececf6_100%)] active:cursor-grabbing sm:h-[500px]"
        style={{ perspective: '1300px' }}
      >
        <div
          className="absolute left-1/2 top-1/2"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {items.map((product, i) => {
            const faceDeg = i * STEP_DEG;
            const normAngle = (((faceDeg + cylinderAngle) % 360) + 540) % 360 - 180;
            const rad = (normAngle * Math.PI) / 180;
            const facing = Math.cos(rad); // 1 = front, 0 = sides, -1 = back
            const sinA = Math.sin(rad);
            const isFront = i === activeIdx;

            // True cylindrical loop X/Z coordinates with gentle inward tilt so side cards
            // stay crisp and readable (never flipped/mirrored inside-out!)
            const arcX = sinA * Math.min(radius * 1.18, 390);
            const arcZ = (facing - 1) * Math.min(radius * 0.58, 190);
            const tiltY = -sinA * 28;
            const cardOpacity = Math.max(0, Math.min(1, facing < -0.15 ? 0 : 0.42 + facing * 0.58));
            const cardScale = 0.8 + Math.max(0, (facing + 1) * 0.5) * 0.2;

            return (
              <article
                key={product.id}
                aria-hidden={!isFront && facing < 0}
                onClick={() => {
                  if (!didDragRef.current && !isFront) jumpTo(i);
                }}
                style={{
                  transform: `translate(-50%, -50%) translate3d(${arcX}px, 0px, ${arcZ}px) rotateY(${tiltY}deg) scale(${cardScale})`,
                  opacity: cardOpacity,
                  zIndex: Math.round((facing + 1) * 50),
                  pointerEvents: facing < -0.15 ? 'none' : 'auto',
                  transition: dragging
                    ? 'none'
                    : 'opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
                  backfaceVisibility: 'hidden',
                }}
                className={`absolute left-0 top-0 flex w-[min(310px,80vw)] flex-col rounded-2xl border bg-white p-5 ${
                  isFront
                    ? 'border-[#2e2874]/20 shadow-[0_22px_48px_rgba(46,40,116,0.16)]'
                    : 'cursor-pointer border-[#2e2874]/10 shadow-[0_10px_28px_rgba(46,40,116,0.08)]'
                }`}
              >
                {/* Top row: Numerical badge + Cushion reference swatch */}
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span
                    className={`sc-num inline-flex h-7 items-center rounded-full px-2.5 text-[13px] font-semibold ${
                      isFront
                        ? 'bg-[#2e2874] text-white'
                        : 'bg-[#f5f5fb] text-[#2e2874]'
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5fb] px-2.5 py-1 text-[12px] font-medium text-[#524e7e]">
                    <span
                      className="h-3 w-3 rounded-full border border-[#1a1550]/20"
                      style={{ backgroundColor: product.cushionHex }}
                      aria-hidden="true"
                    />
                    {product.color}
                  </span>
                </div>

                {/* Studio product cutout */}
                <button
                  type="button"
                  onClick={() => onSelect(product.id)}
                  aria-label={`View details for ${product.name}`}
                  className="mb-4 flex h-[190px] w-full items-center justify-center rounded-xl bg-[#f5f5fb] p-3 transition hover:bg-[#ececf6]"
                >
                  <img
                    src={`/img/${product.images[0]}.webp`}
                    alt={`${product.name} — ${product.skuLabel}`}
                    className="h-full w-auto max-w-full object-contain pointer-events-none"
                    draggable={false}
                  />
                </button>

                {/* Title, SKU & MRP pricing */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[20px] font-semibold leading-tight text-[#1a1550]">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 text-[13px] font-medium text-[#524e7e]">
                      {product.skuLabel} · {product.who}
                    </p>
                  </div>
                  <div className="text-right">
                    <b className="sc-num block text-[20px] font-semibold leading-tight text-[#2e2874]">
                      {product.price ? formatINR(product.price) : 'TBD'}
                    </b>
                    <span className="block text-[11px] font-medium text-[#524e7e]">MRP</span>
                  </div>
                </div>

                <p className="mt-2 text-[14px] text-[#524e7e]">{product.line}</p>

                {/* Actions */}
                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAddToCart(product.id, 1)}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#fdb913] px-4 text-[14px] font-semibold whitespace-nowrap text-[#1a1550] shadow-[0_6px_16px_rgba(140,96,0,0.2)] transition hover:bg-[#ffcb4a]"
                  >
                    <ShoppingBag size={15} strokeWidth={2.2} aria-hidden="true" />
                    Add to cart
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelect(product.id)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#2e2874]/15 bg-[#f5f5fb] px-3.5 text-[14px] font-medium whitespace-nowrap text-[#2e2874] transition hover:bg-[#ececf6]"
                  >
                    Details
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Soft eased edge fade vignette to deepen cylindrical feel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20"
          style={{
            background:
              'linear-gradient(90deg, rgba(245,245,251,0.96) 0%, rgba(245,245,251,0.62) 32%, rgba(245,245,251,0.22) 68%, rgba(245,245,251,0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20"
          style={{
            background:
              'linear-gradient(270deg, rgba(245,245,251,0.96) 0%, rgba(245,245,251,0.62) 32%, rgba(245,245,251,0.22) 68%, rgba(245,245,251,0) 100%)',
          }}
        />
      </div>

      {/* Bottom numerical variant pills */}
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {items.map((product, i) => {
          const active = i === activeIdx;
          return (
            <button
              key={product.id}
              type="button"
              aria-pressed={active}
              onClick={() => jumpTo(i)}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                active
                  ? 'border-[#2e2874] bg-[#2e2874] text-white shadow-[0_8px_20px_rgba(46,40,116,0.18)]'
                  : 'border-[#2e2874]/10 bg-[#f5f5fb] text-[#1a1550] hover:bg-[#ececf6]'
              }`}
            >
              <span
                className={`sc-num text-[14px] font-semibold whitespace-nowrap ${
                  active ? 'text-[#fdb913]' : 'text-[#2e2874]'
                }`}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium leading-tight">
                  {product.name}
                </span>
                <span
                  className={`sc-num block text-[12px] leading-tight ${
                    active ? 'text-white/85' : 'text-[#524e7e]'
                  }`}
                >
                  {product.price ? formatINR(product.price) : 'TBD'}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
