import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export function PlacesVideoSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const userPausedRef = useRef(false);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      userPausedRef.current = true;
      video.pause();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible && !userPausedRef.current) {
          video.play().catch(() => {
            // Browser autoplay policy fallback
            setPlaying(false);
          });
        } else if (!visible && !video.paused) {
          video.pause();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => {});
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="every-seat-heading"
      className="bg-white px-[max(5vw,18px)] py-[clamp(52px,7vw,96px)] text-[#0e0b2b]"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <h2
            id="every-seat-heading"
            className="text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#0e0b2b]"
          >
            One support. Every seat.
          </h2>
          <p className="max-w-[34ch] text-[15px] text-[#4f4b74]">
            Office chairs, park benches, sofas, floors, and travel &mdash; one seat moves with you.
          </p>
        </div>

        <div className="relative aspect-video w-full overflow-hidden rounded-[3px] border border-[#0e0b2b]/12 bg-[#0e0b2b] shadow-[0_20px_48px_rgba(14,11,43,0.12)]">
          <video
            ref={videoRef}
            src="/video/one-support-every-seat.mp4"
            poster="/video/one-support-every-seat-poster.webp"
            loop
            muted
            playsInline
            preload="metadata"
            aria-label="SimplyCura posture seat used across everyday seating situations"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="h-full w-full object-cover"
          />

          {/* Bottom-left toggle keeps the bottom-right SimplyCura watermark unobstructed */}
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? 'Pause video' : 'Play video'}
            className="absolute bottom-4 left-4 inline-flex h-10 items-center gap-2 rounded-[2px] border border-white/20 bg-[#0e0b2b]/82 px-3.5 text-[13px] font-medium whitespace-nowrap text-white backdrop-blur-sm transition hover:bg-[#0e0b2b]"
          >
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
