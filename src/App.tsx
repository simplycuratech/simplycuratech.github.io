import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { FloatingNavbar } from '@/components/FloatingNavbar';
import { BlogDialog, CartDialog } from '@/components/CartAndBlogDialogs';
import { HomePage } from '@/pages/HomePage';
import { getProductById, PRODUCTS } from '@/data/siteData';

const PosturePage = lazy(() =>
  import('@/pages/PosturePage').then((m) => ({ default: m.PosturePage }))
);
const ProductPage = lazy(() =>
  import('@/pages/ProductPage').then((m) => ({ default: m.ProductPage }))
);
const SciencePage = lazy(() =>
  import('@/pages/SciencePage').then((m) => ({ default: m.SciencePage }))
);
const DoctorsPage = lazy(() =>
  import('@/pages/DoctorsPage').then((m) => ({ default: m.DoctorsPage }))
);
const SolvingPage = lazy(() =>
  import('@/pages/SolvingPage').then((m) => ({ default: m.SolvingPage }))
);
const DiscoverPage = lazy(() =>
  import('@/pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage }))
);
const HelpPage = lazy(() => import('@/pages/HelpPage').then((m) => ({ default: m.HelpPage })));

function RouteSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="mx-auto min-h-[60svh] max-w-[1240px] px-[max(5vw,18px)] py-16"
    >
      <div className="sc-skeleton h-14 w-[min(420px,78%)] rounded-xl" />
      <div className="sc-skeleton mt-5 h-6 w-[min(560px,90%)] rounded-lg" />
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sc-skeleton h-64 rounded-2xl" />
        <div className="sc-skeleton h-64 rounded-2xl" />
        <div className="sc-skeleton hidden h-64 rounded-2xl lg:block" />
      </div>
    </div>
  );
}

type PageName =
  | 'home'
  | 'posture'
  | 'shop'
  | 'science'
  | 'doctors'
  | 'solving'
  | 'discover'
  | 'help';

const VALID_PAGES: PageName[] = [
  'home',
  'posture',
  'shop',
  'science',
  'doctors',
  'solving',
  'discover',
  'help',
];

const ANCHOR_TO_PAGE: Record<string, PageName> = {
  move: 'home',
  'explore-3d': 'home',
  find: 'posture',
  plan: 'posture',
  check: 'science',
  neck: 'science',
  videos: 'doctors',
  advice: 'doctors',
  stories: 'doctors',
  care: 'doctors',
  smart: 'solving',
  app: 'solving',
  pedal: 'solving',
  catalogue: 'solving',
  blogs: 'discover',
  instagram: 'discover',
  corporates: 'discover',
  story: 'discover',
  dealer: 'help',
};

const PAGE_META: Record<PageName, { title: string; description: string }> = {
  home: {
    title: 'SimplyCura — Posture Seats for Adults & Kids',
    description:
      'Ergonomic posture seats for adults and kids. No medicine. No straps. No batteries. Designed for chairs, floors, sofas, and travel.',
  },
  posture: {
    title: 'Posture Seats Range — SimplyCura',
    description:
      'Compare six SimplyCura posture seats for adults and kids, foldable and non-foldable, with a two-tap seat finder and three-week habit plan.',
  },
  shop: {
    title: 'Shop Posture Seat — SimplyCura',
    description: 'Inspect SimplyCura posture seats in interactive 3D and multi-angle photos.',
  },
  science: {
    title: 'Science of Sitting — SimplyCura',
    description:
      'Seven posture points, neck tilt load estimates, research summaries, and a 1-minute sitting habit check.',
  },
  doctors: {
    title: 'What Doctors Say — SimplyCura',
    description:
      'Physiotherapist feedback, everyday sitting advice, customer stories, and clear guidance on when to see a doctor.',
  },
  solving: {
    title: 'What We Are Solving — SimplyCura',
    description:
      'Explore upcoming SimplyCura posture tech: the smart posture corrector, daily movement app, and under-desk smart pedal.',
  },
  discover: {
    title: 'Discover — SimplyCura',
    description: 'Blogs on sitting, Instagram highlights, corporate wellness programs, and our story.',
  },
  help: {
    title: 'Help & Policies — SimplyCura',
    description: 'Frequently asked questions, contact details, delivery, returns, and warranty notes.',
  },
};

function resolveHash(rawHash: string): {
  page: PageName;
  productId?: string;
  anchor?: string;
} {
  const h = rawHash.replace(/^#/, '');
  const prod = getProductById(h);
  if (prod) return { page: 'shop', productId: prod.id };
  if (h === 'shop') return { page: 'shop', productId: PRODUCTS[0].id };
  if (h in ANCHOR_TO_PAGE) return { page: ANCHOR_TO_PAGE[h], anchor: h };
  if (VALID_PAGES.includes(h as PageName)) return { page: h as PageName };
  return { page: 'home' };
}

function loadInitialCart(): Record<string, number> {
  const next: Record<string, number> = {};
  try {
    const raw = localStorage.getItem('sc-cart3');
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, number>;
      for (const p of PRODUCTS) {
        if (parsed[p.id] > 0) next[p.id] = Math.min(20, Math.floor(parsed[p.id]));
      }
    } else {
      const oldQty = Number(localStorage.getItem('sc-cart2'));
      if (oldQty > 0) next['adult-foldable'] = Math.min(20, oldQty);
    }
  } catch {
    // Ignore storage issues in restricted contexts
  }
  return next;
}

export default function App() {
  const headerWrapRef = useRef<HTMLDivElement>(null);
  const [route, setRoute] = useState(() => resolveHash(window.location.hash));
  const [activeProductId, setActiveProductId] = useState(
    () => resolveHash(window.location.hash).productId ?? PRODUCTS[0].id
  );
  const [cart, setCart] = useState<Record<string, number>>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [blogIndex, setBlogIndex] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const cartCount = PRODUCTS.reduce((acc, p) => acc + (cart[p.id] || 0), 0);

  // Measure sticky top stack (yellow preview bar + glassmorphic navbar) so zero overlap occurs
  useEffect(() => {
    const el = headerWrapRef.current;
    if (!el) return;
    const sync = () => {
      const h = Math.ceil(el.getBoundingClientRect().height);
      document.documentElement.style.setProperty('--header-h', `${h}px`);
      document.documentElement.style.scrollPaddingTop = `${h + 8}px`;
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    window.addEventListener('resize', sync);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', sync);
    };
  }, []);

  // Persist cart in localStorage under handoff key sc-cart3
  useEffect(() => {
    try {
      localStorage.setItem('sc-cart3', JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const scrollTimerRef = useRef<number | null>(null);

  const scrollAfterRoute = useCallback((anchor?: string) => {
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = null;
    }

    if (!anchor) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      });
      return;
    }

    // Delay slightly past native hashchange handling & retry so lazy chunks mount first
    let attempts = 0;
    const tryScroll = () => {
      const target = document.getElementById(anchor);
      if (target) {
        const headerH =
          parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) ||
          96;
        const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerH - 8);
        window.scrollTo({ top, behavior: 'smooth' });
        scrollTimerRef.current = null;
        return;
      }
      attempts += 1;
      if (attempts < 30) {
        scrollTimerRef.current = window.setTimeout(tryScroll, 60);
      } else {
        scrollTimerRef.current = null;
      }
    };
    scrollTimerRef.current = window.setTimeout(tryScroll, 40);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = resolveHash(window.location.hash);
      setRoute(next);
      if (next.productId) setActiveProductId(next.productId);
      setCartOpen(false);
      setBlogIndex(null);
      scrollAfterRoute(next.anchor);
    };
    window.addEventListener('hashchange', onHashChange);
    // Initial scroll if landing directly on an anchor
    if (route.anchor) scrollAfterRoute(route.anchor);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollAfterRoute]);

  const handleNavigate = useCallback(
    (hash: string) => {
      const clean = hash.replace(/^#/, '');
      const targetHash = `#${clean}`;
      if (window.location.hash === targetHash) {
        const next = resolveHash(targetHash);
        setRoute(next);
        if (next.productId) setActiveProductId(next.productId);
        scrollAfterRoute(next.anchor);
      } else {
        window.location.hash = targetHash;
      }
    },
    [scrollAfterRoute]
  );

  const handleUpdateQty = useCallback((id: string, delta: number) => {
    setCart((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(20, (prev[id] || 0) + delta)),
    }));
  }, []);

  const handleAddToCart = useCallback(
    (id: string, qty: number) => {
      const prod = getProductById(id);
      handleUpdateQty(id, qty);
      if (prod) setAnnouncement(`Added ${qty} ${prod.name} to cart.`);
      setCartOpen(true);
    },
    [handleUpdateQty]
  );

  const currentProduct = getProductById(activeProductId) ?? PRODUCTS[0];

  // Give every page its own document title & meta description for sharing and tabs
  useEffect(() => {
    const meta =
      route.page === 'shop'
        ? {
            title: `${currentProduct.name} — SimplyCura`,
            description: currentProduct.line,
          }
        : PAGE_META[route.page];

    document.title = meta.title;
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };
    setMeta('meta[name="description"]', meta.description);
    setMeta('meta[property="og:title"]', meta.title);
    setMeta('meta[property="og:description"]', meta.description);
    setMeta('meta[name="twitter:title"]', meta.title);
    setMeta('meta[name="twitter:description"]', meta.description);
  }, [route.page, currentProduct.name, currentProduct.line]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-[100svh] flex-col bg-white text-[#1a1550]">
        <a href="#main-content" className="sc-skip-link">
          Skip to main content
        </a>
        <div role="status" aria-live="polite" className="sr-only">
          {announcement}
        </div>

        {/* Unified sticky top bar: sleek obsidian disclaimer + sharp architectural navbar */}
        <div ref={headerWrapRef} className="sticky top-0 z-40">
          <div className="bg-[#0e0b2b] px-4 py-1.5 text-center text-[12px] font-medium tracking-[0.02em] leading-snug text-white/90 sm:text-[13px]">
            Design preview &mdash; &ldquo;To confirm&rdquo; marks details SimplyCura still needs to
            provide. Orders are not live.
          </div>
          <FloatingNavbar
            currentPage={route.page}
            cartCount={cartCount}
            onOpenCart={() => setCartOpen(true)}
            onNavigate={handleNavigate}
          />
        </div>

        {/* Active route (code-split non-home routes for fast first paint) */}
        <div className="flex-1">
          <Suspense fallback={<RouteSkeleton />}>
            {route.page === 'home' && (
              <HomePage onNavigate={handleNavigate} onAddToCart={handleAddToCart} />
            )}
            {route.page === 'posture' && <PosturePage onNavigate={handleNavigate} />}
            {route.page === 'shop' && (
              <ProductPage
                key={currentProduct.id}
                product={currentProduct}
                onNavigate={handleNavigate}
                onAddToCart={handleAddToCart}
              />
            )}
            {route.page === 'science' && <SciencePage onNavigate={handleNavigate} />}
            {route.page === 'doctors' && <DoctorsPage onNavigate={handleNavigate} />}
            {route.page === 'solving' && <SolvingPage onNavigate={handleNavigate} />}
            {route.page === 'discover' && (
              <DiscoverPage
                onNavigate={handleNavigate}
                onOpenBlog={(idx) => setBlogIndex(idx)}
              />
            )}
            {route.page === 'help' && <HelpPage />}
          </Suspense>
        </div>

      {/* Footer */}
      <footer className="border-t border-[#0e0b2b]/10 bg-[#f4f4f9] px-[max(5vw,18px)] py-14 text-[#4f4b74]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            <img src="/img/logo.png" alt="SimplyCura" className="h-12 w-auto" />
            <p className="mt-4 max-w-[26em] text-[15px] leading-relaxed text-[#524e7e]">
              For everyday comfort and better sitting habits. Our products do not diagnose, treat or
              replace medical care.
            </p>
          </div>
          <div className="flex flex-col">
            {[
              ['posture', 'Posture'],
              ['doctors', 'What doctors say?'],
              ['solving', 'What we are solving?'],
              ['discover', 'Discover'],
              ['help', 'Help and policies'],
            ].map(([hash, label]) => (
              <a
                key={hash}
                href={`#${hash}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate(hash);
                }}
                className="py-1.5 text-[16px] font-medium text-[#1a1550] no-underline transition hover:text-[#2e2874]"
              >
                {label}
              </a>
            ))}
          </div>
          <div className="space-y-1.5 text-[16px] text-[#1a1550]">
            <p>+91 90195 35387</p>
            <p>contactus@simplycura.com</p>
            <p>@SimplyCura</p>
            <p className="text-[#524e7e]">Bengaluru, India</p>
          </div>
        </div>
      </footer>

        <CartDialog
          open={cartOpen}
          cart={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onBrowseSeats={() => {
            setCartOpen(false);
            handleNavigate('posture');
          }}
        />
        <BlogDialog blogIndex={blogIndex} onClose={() => setBlogIndex(null)} />
      </div>
    </MotionConfig>
  );
}
