import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const SpineSnakeModal = lazy(() =>
  import('@/components/SpineSnakeModal').then((m) => ({ default: m.SpineSnakeModal }))
);

interface SnakeCtaLauncherProps {
  suppressed?: boolean;
  onBrowseSeats: () => void;
}

const SHOW_EVERY_MS = 10_000;
const VISIBLE_FOR_MS = 5_000;

function SnakeFaceSvg() {
  return (
    <svg viewBox="0 0 56 56" className="h-11 w-11 shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id="sc-snake-head" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#584fc7" />
          <stop offset="55%" stopColor="#2e2874" />
          <stop offset="100%" stopColor="#0e0b2b" />
        </radialGradient>
      </defs>
      {/* Curved spine tail peek behind head */}
      <path
        d="M 8 44 Q 16 49 26 46"
        fill="none"
        stroke="#fdb913"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Sculpted snake head */}
      <rect x="8" y="10" width="40" height="33" rx="14" fill="url(#sc-snake-head)" />
      {/* Golden vertebral crest stripes */}
      <rect x="24" y="14" width="8" height="3.5" rx="1.5" fill="#fdb913" />
      <rect x="25.5" y="19.5" width="5" height="2.8" rx="1.4" fill="#fdb913" fillOpacity="0.85" />
      {/* Expressive eyes */}
      <circle cx="19" cy="26" r="4.6" fill="#ffffff" />
      <circle cx="37" cy="26" r="4.6" fill="#ffffff" />
      <circle cx="20.2" cy="25.8" r="2.3" fill="#0e0b2b" />
      <circle cx="38.2" cy="25.8" r="2.3" fill="#0e0b2b" />
      <circle cx="19.2" cy="24.5" r="0.9" fill="#ffffff" />
      <circle cx="37.2" cy="24.5" r="0.9" fill="#ffffff" />
      {/* Friendly snout nostrils & forked amber tongue */}
      <circle cx="25" cy="34" r="1.1" fill="#c8c5e3" />
      <circle cx="31" cy="34" r="1.1" fill="#c8c5e3" />
      <path
        d="M 28 42.5 V 49.5 L 25 52.5 M 28 49.5 L 31 52.5"
        fill="none"
        stroke="#fdb913"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SnakeCtaLauncher({ suppressed = false, onBrowseSeats }: SnakeCtaLauncherProps) {
  const [visible, setVisible] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const hoveredRef = useRef(false);
  const hideTimerRef = useRef<number | null>(null);
  const reduceMotion = useReducedMotion() ?? false;

  const isPaused = suppressed || gameOpen;

  // Appear every 10 seconds, disappear after 5 seconds (pauses cleanly while hovered/focused or modal open)
  useEffect(() => {
    if (isPaused) {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      return;
    }

    const triggerPeek = () => {
      if (document.hidden) return;
      setVisible(true);
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = window.setTimeout(() => {
        if (!hoveredRef.current) {
          setVisible(false);
        }
        hideTimerRef.current = null;
      }, VISIBLE_FOR_MS);
    };

    const intervalId = window.setInterval(triggerPeek, SHOW_EVERY_MS);
    return () => {
      window.clearInterval(intervalId);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };
  }, [isPaused]);

  const showLauncher = visible && !isPaused;

  return (
    <>
      <div
        data-snake-cta
        data-snake-visible={showLauncher ? 'true' : 'false'}
        className="pointer-events-none fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6"
      >
        <AnimatePresence>
          {showLauncher && (
            <motion.button
              type="button"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.92 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => {
                hoveredRef.current = true;
              }}
              onMouseLeave={() => {
                hoveredRef.current = false;
                if (hideTimerRef.current === null) {
                  hideTimerRef.current = window.setTimeout(() => {
                    setVisible(false);
                    hideTimerRef.current = null;
                  }, 1200);
                }
              }}
              onFocus={() => {
                hoveredRef.current = true;
              }}
              onBlur={() => {
                hoveredRef.current = false;
              }}
              onClick={() => {
                hoveredRef.current = false;
                setVisible(false);
                setGameOpen(true);
              }}
              aria-label="Play SimplyCura Spine Snake mini-game"
              className="pointer-events-auto group flex items-center gap-2.5 rounded-[3px] border border-[#0e0b2b]/18 bg-white/95 py-1.5 pr-3.5 pl-2 text-left text-[#0e0b2b] shadow-[0_18px_40px_rgba(14,11,43,0.22)] backdrop-blur-md transition hover:border-[#0e0b2b] hover:bg-[#0e0b2b] hover:text-white"
            >
              <SnakeFaceSvg />
              <span className="leading-tight">
                <span className="block text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#2e2874] group-hover:text-[#fdb913]">
                  Mini game
                </span>
                <span className="block text-[13.5px] font-semibold whitespace-nowrap">
                  Spine Snake
                </span>
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {gameOpen && (
        <Suspense fallback={null}>
          <SpineSnakeModal
            open={gameOpen}
            onClose={() => setGameOpen(false)}
            onBrowseSeats={() => {
              setGameOpen(false);
              onBrowseSeats();
            }}
          />
        </Suspense>
      )}
    </>
  );
}
