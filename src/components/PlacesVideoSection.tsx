import { useEffect, useRef } from 'react';

export function PlacesVideoSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      video.pause();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible) {
          video.play().catch(() => {
            // Browser autoplay policy fallback
          });
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="every-seat-heading"
      className="sc-dark-focus bg-[#0e0b2b] px-[max(5vw,18px)] py-[clamp(52px,7vw,96px)] text-white"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <h2
            id="every-seat-heading"
            className="text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.03em] text-white"
          >
            One support. Every seat.
          </h2>
          <p className="max-w-[34ch] text-[15px] text-[#c8c5e3]">
            Office chairs, park benches, sofas, floors, and travel &mdash; one seat moves with you.
          </p>
        </div>

        <div className="relative aspect-video w-full overflow-hidden rounded-[3px] border border-white/14 bg-[#070518] shadow-[0_24px_60px_rgba(4,2,18,0.45)]">
          <video
            ref={videoRef}
            src="/video/one-support-every-seat.mp4"
            poster="/video/one-support-every-seat-poster.webp"
            loop
            muted
            playsInline
            preload="metadata"
            aria-label="SimplyCura posture seat used across everyday seating situations"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
