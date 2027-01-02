import { useRef, useState } from 'react';
import { ProductViewer3D } from '@/components/UltraFlex3D';
import { formatINR, PRODUCTS, type SeatProduct } from '@/data/siteData';

interface ProductPageProps {
  product: SeatProduct;
  onNavigate: (hash: string) => void;
  onAddToCart: (id: string, qty: number) => void;
}

export function ProductPage({ product, onNavigate, onAddToCart }: ProductPageProps) {
  const [mode, setMode] = useState<'3d' | 'photos'>(product.has3d ? '3d' : 'photos');
  const [frame, setFrame] = useState(0);
  const [qty, setQty] = useState(1);
  const dragXRef = useRef<number | null>(null);

  const count = product.images.length;
  const shiftFrame = (next: number) => setFrame(((next % count) + count) % count);

  const setupSteps = [
    product.fold ? 'Unfold it until the back stands up.' : 'Take it out. It is ready.',
    'Place it 3 to 5 cm ahead of the backrest.',
    'Push your hips gently back. Feet flat.',
  ];

  return (
    <main id="main-content" tabIndex={-1} className="bg-white text-[#1a1550]">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(360px,1fr)]">
        {/* Sticky visual stage */}
        <div
          className="flex flex-col justify-center bg-[#eeedf8] p-5 sm:p-8 lg:sticky lg:max-h-[880px]"
          style={{
            top: 'var(--header-h, 102px)',
            height: 'min(calc(100svh - var(--header-h, 102px)), 860px)',
          }}
        >
          {product.has3d && (
            <div className="mb-4 flex justify-center">
              <div className="inline-flex rounded-[3px] border border-[#0e0b2b]/14 bg-white p-1 shadow-[0_4px_12px_rgba(14,11,43,0.06)]">
                <button
                  type="button"
                  aria-pressed={mode === '3d'}
                  onClick={() => setMode('3d')}
                  className={`min-h-[38px] rounded-[2px] px-5 text-[14px] font-medium whitespace-nowrap transition ${
                    mode === '3d'
                      ? 'bg-[#0e0b2b] text-white'
                      : 'text-[#4f4b74] hover:text-[#0e0b2b]'
                  }`}
                >
                  3D Interactive
                </button>
                <button
                  type="button"
                  aria-pressed={mode === 'photos'}
                  onClick={() => setMode('photos')}
                  className={`min-h-[38px] rounded-[2px] px-5 text-[14px] font-medium whitespace-nowrap transition ${
                    mode === 'photos'
                      ? 'bg-[#0e0b2b] text-white'
                      : 'text-[#4f4b74] hover:text-[#0e0b2b]'
                  }`}
                >
                  Photos
                </button>
              </div>
            </div>
          )}

          {mode === '3d' && product.has3d ? (
            <ProductViewer3D initialSwatchId={product.id} />
          ) : (
            <div className="flex flex-1 flex-col justify-center">
              <div
                role="group"
                aria-label="Product pictures"
                onPointerDown={(e) => {
                  dragXRef.current = e.clientX;
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (dragXRef.current === null || count < 2) return;
                  const delta = e.clientX - dragXRef.current;
                  if (Math.abs(delta) > 42) {
                    shiftFrame(frame + (delta > 0 ? -1 : 1));
                    dragXRef.current = e.clientX;
                  }
                }}
                onPointerUp={() => {
                  dragXRef.current = null;
                }}
                onPointerCancel={() => {
                  dragXRef.current = null;
                }}
                className="relative mx-auto min-h-[300px] w-full max-w-[600px] flex-1 cursor-grab touch-pan-y select-none active:cursor-grabbing"
              >
                {product.images.map((img, i) => (
                  <img
                    key={img}
                    src={`/img/${img}.webp`}
                    alt={`${product.name}, view ${i + 1} of ${count}`}
                    className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-200 ${
                      frame === i ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                ))}
              </div>
              {count >= 8 && (
                <div className="mx-auto mt-4 w-[min(340px,84%)] text-center text-[#5b5788]">
                  <input
                    type="range"
                    className="sc-range"
                    min={0}
                    max={count - 1}
                    value={frame}
                    onChange={(e) => setFrame(Number(e.target.value))}
                    aria-label="Turn the seat"
                    aria-valuetext={`View ${frame + 1} of ${count}`}
                  />
                  <p className="text-[14px]">Drag to turn it all the way round</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Buy & specs column */}
        <div className="px-[clamp(20px,4vw,56px)] py-[clamp(32px,4vw,60px)]">
          <h1 className="text-[clamp(34px,3.6vw,48px)] font-medium leading-[1.06] tracking-[-0.025em]">
            {product.name}
          </h1>
          <p className="mt-3 mb-6 text-[18px] font-light text-[#5b5788]">{product.line}</p>
          <p className="mb-6 text-[26px]">
            {product.price ? (
              <>
                <b className="sc-num font-semibold text-[#2e2874]">{formatINR(product.price)}</b>{' '}
                <span className="text-[14px] font-normal text-[#524e7e]">MRP incl. of taxes</span>
              </>
            ) : (
              <>
                ₹{' '}
                <span className="inline-block rounded-md border border-dashed border-current px-2.5 py-0.5 text-[16px] opacity-85">
                  Price to confirm
                </span>
              </>
            )}
          </p>

          <p className="mb-2.5 mt-6 font-medium">Choose your seat</p>
          <div className="grid grid-cols-3 gap-2">
            {PRODUCTS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === product.id}
                onClick={() => onNavigate(p.id)}
                className={`flex min-h-[52px] flex-col items-center gap-1.5 rounded-[3px] border bg-[#f4f4f9] px-1.5 py-2.5 text-[13px] leading-tight text-[#0e0b2b] transition sm:text-[14px] ${
                  p.id === product.id
                    ? 'border-[#0e0b2b] bg-white shadow-[0_4px_12px_rgba(14,11,43,0.08)]'
                    : 'border-transparent hover:border-[#0e0b2b]/25 hover:bg-white'
                }`}
              >
                <img
                  src={`/img/${p.images[0]}.webp`}
                  alt=""
                  className="h-[54px] w-auto object-contain"
                />
                <span>{p.name}</span>
              </button>
            ))}
          </div>

          <p className="mb-2.5 mt-6 font-medium">Quantity</p>
          <div className="inline-flex items-center rounded-lg bg-[#f3f2fb]">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Fewer"
              className="h-12 w-12 text-[22px] text-[#1a1550]"
            >
              −
            </button>
            <output className="min-w-[32px] text-center">{qty}</output>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(20, q + 1))}
              aria-label="More"
              className="h-12 w-12 text-[22px] text-[#1a1550]"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(product.id, qty)}
            className="mt-3.5 inline-flex min-h-[52px] w-full items-center justify-center rounded-[3px] bg-[#fdb913] px-6 text-[15px] font-semibold whitespace-nowrap text-[#0e0b2b] shadow-[0_10px_22px_rgba(118,82,0,0.2)] transition hover:bg-[#ffca45]"
          >
            Add to cart
          </button>

          <dl className="mt-7 text-[16px]">
            {[
              [
                'Delivery',
                <span key="del">
                  Across India (1–3 business days processing).{' '}
                  <a
                    href="#shipping-policy"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('shipping-policy');
                    }}
                    className="text-[13px] font-semibold text-[#2e2874] no-underline hover:underline"
                  >
                    Policy
                  </a>
                </span>,
              ],
              [
                'Returns',
                <span key="ret">
                  No returns{' '}
                  <a
                    href="#return-policy"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('return-policy');
                    }}
                    className="text-[13px] font-semibold text-[#2e2874] no-underline hover:underline"
                  >
                    Policy
                  </a>
                </span>,
              ],
              [
                'Warranty',
                <span key="war">
                  1 year for manufacturing defect{' '}
                  <a
                    href="#warranty-policy"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('warranty-policy');
                    }}
                    className="text-[13px] font-semibold text-[#2e2874] no-underline hover:underline"
                  >
                    Policy
                  </a>
                </span>,
              ],
              ['Also on', 'Amazon'],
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

          <h2 className="mt-11 mb-3.5 text-[28px] font-medium">Set up in three moves</h2>
          <ol className="list-decimal space-y-2 pl-5 text-[16px]">
            {setupSteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>

          <h2 className="mt-11 mb-3.5 text-[28px] font-medium">Details</h2>
          <dl className="text-[16px]">
            {[
              ['For', product.who],
              ['Colour', product.color],
              ['Folds', product.fold ? 'Yes' : 'No'],
              ['Shell', 'Lightweight polypropylene (PP)'],
              ['Cushion', 'High-density foam, breathable surface'],
              ['Use it on', 'Chairs, floor, bed, sofa, car seats'],
              [
                'Size (L × W × H)',
                <span key="size" className="sc-num">
                  {product.dimensionsCm.length} × {product.dimensionsCm.width} ×{' '}
                  {product.dimensionsCm.height} cm
                </span>,
              ],
              ['Weight', <span key="weight" className="sc-num">{product.weightGrams} g</span>],
              ['Maximum user weight', 'No maximum user weight.'],
              ['Country of origin', product.origin],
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

          <h2 className="mt-11 mb-3.5 text-[28px] font-medium">Is it right for you?</h2>
          <p className="text-[16px] leading-relaxed text-[#2d295c]">
            Made for people who sit for long hours. Ask your doctor first if you are pregnant, have
            a spine condition, or had recent back or hip surgery. Stop if you feel pain, numbness
            or tingling.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-[13.5px] font-semibold">
            <a
              href="#health-disclaimer"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('health-disclaimer');
              }}
              className="text-[#2e2874] no-underline transition hover:text-[#0e0b2b] hover:underline"
            >
              Health &amp; Product Disclaimer
            </a>
            <a
              href="#disclosure-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('disclosure-policy');
              }}
              className="text-[#2e2874] no-underline transition hover:text-[#0e0b2b] hover:underline"
            >
              Product Information &amp; Disclosure Policy
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
