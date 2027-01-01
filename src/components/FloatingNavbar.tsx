import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { PRODUCTS } from '@/data/siteData';

/* Adapted from 21st.dev Floating Glassmorphic Navbar with Morphing Pill Indicator (id: 45733) */
const SPRING = { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 } as const;

type MenuKey = 'posture' | 'doctors' | 'solving' | 'discover';

interface MegaColumn {
  heading: string;
  links: Array<{ hash: string; label: string }>;
}

interface NavGroup {
  id: MenuKey;
  label: string;
  columns: MegaColumn[];
  showSeats?: boolean;
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'posture',
    label: 'Posture',
    showSeats: true,
    columns: [
      {
        heading: 'Shop',
        links: [
          { hash: 'posture', label: 'All seats' },
          { hash: 'find', label: 'Find my seat' },
          { hash: 'plan', label: 'Three-week plan' },
        ],
      },
      {
        heading: 'Science of Sitting',
        links: [
          { hash: 'science', label: 'How to sit' },
          { hash: 'neck', label: 'Phone and neck' },
          { hash: 'check', label: '1-minute sitting check' },
        ],
      },
    ],
  },
  {
    id: 'doctors',
    label: 'What doctors say?',
    columns: [
      {
        heading: 'Listen',
        links: [
          { hash: 'doctors', label: 'Doctors and physios' },
          { hash: 'videos', label: 'Feedback videos' },
        ],
      },
      {
        heading: 'Real people',
        links: [{ hash: 'stories', label: 'Customer stories' }],
      },
      {
        heading: 'Advice',
        links: [
          { hash: 'advice', label: 'Use it today' },
          { hash: 'care', label: 'When to see a doctor' },
        ],
      },
    ],
  },
  {
    id: 'solving',
    label: 'What we are solving?',
    columns: [
      {
        heading: 'Coming soon',
        links: [{ hash: 'smart', label: 'Smart posture corrector' }],
      },
      {
        heading: 'In design',
        links: [{ hash: 'app', label: 'Mobile app' }],
      },
      {
        heading: 'Concept',
        links: [{ hash: 'pedal', label: 'Smart pedal' }],
      },
    ],
  },
  {
    id: 'discover',
    label: 'Discover',
    columns: [
      {
        heading: 'Learn',
        links: [
          { hash: 'blogs', label: 'Blogs' },
          { hash: 'instagram', label: 'Instagram' },
          { hash: 'science', label: 'Science of Sitting' },
        ],
      },
      {
        heading: 'Connect',
        links: [
          { hash: 'doctors', label: 'Doctors and feedback' },
          { hash: 'corporates', label: 'Corporates' },
          { hash: 'dealer', label: 'Become a dealer' },
        ],
      },
      {
        heading: 'Company',
        links: [
          { hash: 'story', label: 'Our story' },
          { hash: 'help', label: 'Help and policies' },
        ],
      },
    ],
  },
];

interface FloatingNavbarProps {
  currentPage: string;
  cartCount: number;
  onOpenCart: () => void;
  onNavigate: (hash: string) => void;
}

export function FloatingNavbar({
  currentPage,
  cartCount,
  onOpenCart,
  onNavigate,
}: FloatingNavbarProps) {
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [hovered, setHovered] = useState<MenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<MenuKey | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pillId = useId();
  const reduceMotion = useReducedMotion() ?? false;

  const activeGroup: MenuKey | null =
    currentPage === 'shop' || currentPage === 'science'
      ? 'posture'
      : (NAV_GROUPS.find((g) => g.id === currentPage)?.id ?? null);

  const highlighted = hovered ?? openMenu ?? activeGroup;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setHovered(null);
        setMobileOpen(false);
      }
    };
    const onDocClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setHovered(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onDocClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onDocClick);
    };
  }, []);

  const handleLink = (hash: string) => {
    setOpenMenu(null);
    setHovered(null);
    setMobileOpen(false);
    setMobileExpanded(null);
    onNavigate(hash);
  };

  const activeMega = openMenu ? NAV_GROUPS.find((g) => g.id === openMenu) : null;

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse' && window.innerWidth >= 900) {
          setOpenMenu(null);
          setHovered(null);
        }
      }}
    >
      <div
        className={`w-full border-b transition-colors duration-200 ${
          scrolled || openMenu || mobileOpen
            ? 'border-[#0e0b2b]/14 bg-white/96 shadow-[0_10px_28px_rgba(14,11,43,0.08)] backdrop-blur-xl'
            : 'border-[#0e0b2b]/10 bg-white/95 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-[max(5vw,18px)] py-2">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleLink('home');
            }}
            aria-label="SimplyCura home"
            className="shrink-0 rounded-[2px] py-1"
          >
            <img
              src="/img/logo.png"
              alt="SimplyCura"
              width={640}
              height={377}
              className="h-9 w-auto sm:h-11"
            />
          </a>

          {/* Desktop sharp architectural nav bar */}
          <nav
            aria-label="Main"
            className="hidden items-center gap-0.5 rounded-[3px] border border-[#0e0b2b]/12 bg-[#f4f4f9] p-1 lg:flex"
          >
            {NAV_GROUPS.map((group) => {
              const isHighlighted = highlighted === group.id;
              const isCurrent = activeGroup === group.id;
              const isExpanded = openMenu === group.id;

              return (
                <button
                  key={group.id}
                  type="button"
                  aria-expanded={isExpanded}
                  aria-current={isCurrent ? 'page' : undefined}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') {
                      setHovered(group.id);
                      setOpenMenu(group.id);
                    }
                  }}
                  onFocus={() => setHovered(group.id)}
                  onBlur={() => setHovered(null)}
                  onClick={() => handleLink(group.id)}
                  className={`relative isolate flex min-h-[38px] items-center rounded-[2px] px-4 text-[14px] font-medium whitespace-nowrap transition-colors duration-200 ${
                    isHighlighted ? 'text-white' : 'text-[#0e0b2b]'
                  }`}
                >
                  {isHighlighted && (
                    <motion.span
                      layoutId={`nav-pill-${pillId}`}
                      transition={reduceMotion ? { duration: 0 } : SPRING}
                      className="absolute inset-0 -z-10 rounded-[2px] bg-[#0e0b2b] shadow-[0_4px_12px_rgba(14,11,43,0.18)]"
                    />
                  )}
                  {group.label}
                </button>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open cart, ${cartCount} items`}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-[3px] border border-[#0e0b2b]/16 bg-white px-3.5 text-[14px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-[#f4f4f9] sm:px-4"
            >
              <ShoppingBag size={16} strokeWidth={2} aria-hidden="true" className="text-[#2e2874]" />
              <span className="hidden sm:inline">Cart</span>
              <span className="sc-num inline-flex min-w-[22px] items-center justify-center rounded-[2px] bg-[#fdb913] px-1.5 text-[12px] font-bold leading-[22px] text-[#0e0b2b]">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => {
                setMobileOpen((prev) => !prev);
                setMobileExpanded(null);
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[3px] border border-[#0e0b2b]/16 bg-white px-3.5 text-[14px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b] hover:bg-[#f4f4f9] lg:hidden"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              <span>Menu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Mega-Menu Panel */}
      <AnimatePresence>
        {activeMega && (
          <motion.div
            key={activeMega.id}
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="hidden border-b border-[#0e0b2b]/14 bg-white/98 px-8 pt-7 pb-9 shadow-[0_24px_52px_rgba(14,11,43,0.12)] backdrop-blur-xl lg:block lg:absolute lg:inset-x-0 lg:top-full"
          >
            <div
              className={`mx-auto grid max-w-[1140px] gap-10 ${
                activeMega.showSeats ? 'grid-cols-[2fr_1fr_1fr]' : 'grid-cols-3'
              }`}
            >
              {activeMega.showSeats && (
                <div>
                  <h4 className="mb-3 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#4f4b74]">
                    Our seats
                  </h4>
                  <div className="grid grid-cols-3 gap-3">
                    {PRODUCTS.map((p) => (
                      <a
                        key={p.id}
                        href={`#${p.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleLink(p.id);
                        }}
                        className="group rounded-[3px] border border-[#0e0b2b]/10 bg-[#f4f4f9] p-2.5 text-center text-[14px] font-medium text-[#0e0b2b] no-underline transition-colors duration-150 hover:border-[#0e0b2b] hover:bg-[#0e0b2b] hover:text-white focus-visible:border-[#0e0b2b] focus-visible:bg-[#0e0b2b] focus-visible:text-white"
                      >
                        <span className="mb-2 flex h-[92px] items-center justify-center rounded-[2px] bg-white p-1.5">
                          <img
                            src={`/img/${p.images[0]}.webp`}
                            alt=""
                            loading="lazy"
                            className="h-full w-auto object-contain"
                          />
                        </span>
                        <span className="block font-medium">{p.name}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {activeMega.columns.map((col) => (
                <div key={col.heading}>
                  <h4 className="mb-2.5 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#4f4b74]">
                    {col.heading}
                  </h4>
                  <div className="flex flex-col gap-1">
                    {col.links.map((link) => (
                      <a
                        key={`${col.heading}-${link.label}`}
                        href={`#${link.hash}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleLink(link.hash);
                        }}
                        className="-mx-3 rounded-[2px] px-3 py-2.5 text-[16px] font-medium text-[#0e0b2b] no-underline transition-colors duration-150 hover:bg-[#0e0b2b] hover:text-white focus-visible:bg-[#0e0b2b] focus-visible:text-white"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile menu"
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden border-b border-[#0e0b2b]/14 bg-white shadow-[0_20px_48px_rgba(14,11,43,0.14)] lg:hidden"
          >
            <div className="max-h-[calc(100svh-110px)] overflow-y-auto px-5 py-2">
              {NAV_GROUPS.map((group) => {
                const isOpen = mobileExpanded === group.id;
                return (
                  <div key={group.id} className="border-t border-[#0e0b2b]/10 first:border-t-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setMobileExpanded(isOpen ? null : group.id)}
                      className="flex min-h-[56px] w-full items-center justify-between text-left text-[18px] font-semibold text-[#0e0b2b]"
                    >
                      <span>{group.label}</span>
                      <span className="font-semibold text-[#2e2874]">{isOpen ? '−' : '+'}</span>
                    </button>

                    {isOpen && (
                      <div className="space-y-5 pb-5">
                        {group.showSeats && (
                          <div>
                            <h4 className="mb-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#4f4b74]">
                              Our seats
                            </h4>
                            <div className="grid grid-cols-3 gap-2">
                              {PRODUCTS.map((p) => (
                                <a
                                  key={p.id}
                                  href={`#${p.id}`}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleLink(p.id);
                                  }}
                                  className="rounded-[3px] border border-[#0e0b2b]/10 bg-[#f4f4f9] p-2 text-center text-[12px] font-medium text-[#0e0b2b] no-underline transition-colors duration-150 hover:border-[#0e0b2b] hover:bg-[#0e0b2b] hover:text-white active:bg-[#0e0b2b] active:text-white"
                                >
                                  <span className="mb-1 flex h-14 items-center justify-center rounded-[2px] bg-white p-1">
                                    <img
                                      src={`/img/${p.images[0]}.webp`}
                                      alt=""
                                      className="h-full object-contain"
                                    />
                                  </span>
                                  {p.name}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                        {group.columns.map((col) => (
                          <div key={col.heading}>
                            <h4 className="mb-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#4f4b74]">
                              {col.heading}
                            </h4>
                            <div className="flex flex-col gap-1">
                              {col.links.map((link) => (
                                <a
                                  key={`${col.heading}-${link.label}`}
                                  href={`#${link.hash}`}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleLink(link.hash);
                                  }}
                                  className="-mx-2 rounded-[2px] px-2.5 py-2.5 text-[16px] font-medium text-[#0e0b2b] no-underline transition-colors duration-150 hover:bg-[#0e0b2b] hover:text-white focus-visible:bg-[#0e0b2b] focus-visible:text-white active:bg-[#0e0b2b] active:text-white"
                                >
                                  {link.label}
                                </a>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
