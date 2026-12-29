import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { formatINR, type SeatProduct } from '@/data/siteData';

interface HeroCylindricalLoopProps {
  products: SeatProduct[];
  onSelect: (id: string) => void;
  onAddToCart: (id: string, qty: number) => void;
}

const CARD_COUNT = 4;
const STEP_DEG = 360 / CARD_COUNT;

function modIndex(n: number, len: number) {
  return ((n % len) + len) % len;
}

export function HeroCylindricalLoop({
  products,
  onSelect,
  onAddToCart,
}: HeroCylindricalLoopProps) {
  const items = products.slice(0, CARD_COUNT);
  const stageRef = useRef<HTMLDivElement>(null);
  const [angleDeg, setAngleDeg] = useState(0);
  const targetStepRef = useRef<number | null>(null);
  const currentAngleRef = useRef(0);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [radiusX, setRadiusX] = useState(205);
  const pointerStartX = useRef<number | null>(null);
  const dragStartAngle = useRef(0);
  const didDragRef = useRef(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const sync = () => {
      const w = el.clientWidth;
      if (w < 400) setRadiusX(118);
      else if (w < 540) setRadiusX(155);
      else setRadiusX(205);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (dragging) return;

      if (targetStepRef.current !== null) {
        const goal = -targetStepRef.current * STEP_DEG;
        const diff = goal - currentAngleRef.current;
        if (Math.abs(diff) < 0.25) {
          currentAngleRef.current = goal;
          targetStepRef.current = null;
        } else {
          currentAngleRef.current += diff * Math.min(1, dt * 8.5);
        }
        setAngleDeg(currentAngleRef.current);
      } else if (!paused) {
        currentAngleRef.current -= dt * 20;
        setAngleDeg(currentAngleRef.current);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [paused, dragging]);

  const activeStepFloat = -angleDeg / STEP_DEG;
  const activeIdx = modIndex(Math.round(activeStepFloat), items.length);
  const active = items[activeIdx];

  const stepBy = (delta: number) => {
    const base = targetStepRef.current ?? Math.round(-currentAngleRef.current / STEP_DEG);
    targetStepRef.current = base + delta;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      currentAngleRef.current = -targetStepRef.current * STEP_DEG;
      setAngleDeg(currentAngleRef.current);
      targetStepRef.current = null;
    }
  };

  const jumpTo = (targetIdx: number) => {
    const base = targetStepRef.current ?? Math.round(-currentAngleRef.current / STEP_DEG);
    const cur = modIndex(base, items.length);
    let delta = targetIdx - cur;
    if (delta > items.length / 2) delta -= items.length;
    if (delta < -items.length / 2) delta += items.length;
    stepBy(delta);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    pointerStartX.current = e.clientX;
    dragStartAngle.current = currentAngleRef.current;
    didDragRef.current = false;
    targetStepRef.current = null;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    if (Math.abs(dx) > 6) didDragRef.current = true;
    const nextAngle = dragStartAngle.current + dx * 0.38;
    currentAngleRef.current = nextAngle;
    setAngleDeg(nextAngle);
  };

  const handlePointerUp = () => {
    if (pointerStartX.current === null) return;
    pointerStartX.current = null;
    setDragging(false);
    targetStepRef.current = Math.round(-currentAngleRef.current / STEP_DEG);
  };

  return (
    <div
      className="relative flex flex-col items-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* 3D Cylindrical transparent product cutout loop */}
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="SimplyCura product variants rotating in 3D"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            stepBy(1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            stepBy(-1);
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative h-[300px] w-full cursor-grab touch-pan-y select-none sm:h-[340px] lg:h-[355px] active:cursor-grabbing"
        style={{ perspective: '1100px' }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[6%] left-1/2 h-[32px] w-[58%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(14,11,43,0.18),transparent)]"
        />

        <div className="absolute left-1/2 top-[48%]" style={{ transformStyle: 'preserve-3d' }}>
          {items.map((product, i) => {
            const faceDeg = i * STEP_DEG;
            const normAngle = (((faceDeg + angleDeg) % 360) + 540) % 360 - 180;
            const rad = (normAngle * Math.PI) / 180;
            const facing = Math.cos(rad);
            const sinA = Math.sin(rad);

            const arcX = sinA * radiusX;
            const arcZ = (facing - 1) * Math.round(radiusX * 0.65);
            const tiltY = -sinA * 24;
            const scale = 0.52 + ((facing + 1) * 0.5) * 0.5;
            const opacity = Math.max(0, Math.min(1, facing < -0.35 ? 0 : 0.28 + ((facing + 0.35) / 1.35) * 0.72));
            const isFront = i === activeIdx;

            return (
              <button
                key={product.id}
                type="button"
                aria-label={`${product.name} — ${product.price ? formatINR(product.price) : ''}`}
                onClick={() => {
                  if (didDragRef.current) return;
                  if (isFront) onSelect(product.id);
                  else jumpTo(i);
                }}
                style={{
                  transform: `translate(-50%, -50%) translate3d(${arcX}px, 0px, ${arcZ}px) rotateY(${tiltY}deg) scale(${scale})`,
                  opacity,
                  zIndex: Math.round((facing + 1) * 50),
                  pointerEvents: opacity < 0.2 ? 'none' : 'auto',
                  backfaceVisibility: 'hidden',
                }}
                className="absolute left-0 top-0 flex h-[270px] w-[240px] items-center justify-center rounded-[3px] bg-transparent p-1 focus-visible:outline-offset-4 sm:h-[310px] sm:w-[275px]"
              >
                <img
                  src={`/img/${product.images[0]}.webp`}
                  alt={`${product.name} (${product.skuLabel})`}
                  draggable={false}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  decoding={i === 0 ? 'sync' : 'async'}
                  className={`pointer-events-none h-full w-full object-contain transition-opacity duration-200 ${
                    isFront ? 'drop-shadow-[0_18px_28px_rgba(14,11,43,0.18)]' : 'drop-shadow-[0_8px_14px_rgba(14,11,43,0.09)]'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Sharp architectural single-row dock — zero dots, zero redundant rows */}
      <div className="mt-2 flex w-full max-w-[490px] flex-wrap items-center justify-between gap-3 rounded-[3px] border border-[#0e0b2b]/14 bg-white/95 px-3 py-2.5 shadow-[0_14px_34px_rgba(14,11,43,0.08)] backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-3">
          <span className="sc-num inline-flex h-8 shrink-0 items-center rounded-[2px] bg-[#0e0b2b] px-2.5 text-[12px] font-semibold tracking-wider text-white">
            {String(activeIdx + 1).padStart(2, '0')}
            <span className="mx-1 text-white/45">/</span>
            <span className="text-white/75">{String(items.length).padStart(2, '0')}</span>
          </span>
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-[14px] font-semibold text-[#0e0b2b]">
              {active.name}
            </span>
            <span className="sc-num block text-[12px] font-medium text-[#4f4b74]">
              {active.skuLabel} &mdash; {active.price ? formatINR(active.price) : 'TBD'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Previous product"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#0e0b2b]/14 bg-[#f4f4f9] text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-white"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="Next product"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#0e0b2b]/14 bg-[#f4f4f9] text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-white"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onAddToCart(active.id, 1)}
            className="inline-flex h-10 items-center gap-1.5 rounded-[2px] bg-[#fdb913] px-4 text-[13px] font-semibold whitespace-nowrap text-[#0e0b2b] shadow-[0_6px_16px_rgba(118,82,0,0.2)] transition hover:bg-[#ffca45]"
          >
            <ShoppingBag size={14} strokeWidth={2.2} aria-hidden="true" />
            Add to cart
          </button>
        </div>
      </div>
    </div>
  );
}
