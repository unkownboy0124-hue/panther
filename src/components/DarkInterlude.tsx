import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { CAMPAIGN_IMAGES } from '../data/catalog';
import { soundEngine } from '../utils/soundEngine';

interface DarkInterludeProps {
  onOpenAdvisor: () => void;
}

export function DarkInterlude({ onOpenAdvisor }: DarkInterludeProps) {
  const pantherBoxRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [inViewport, setInViewport] = useState(false);
  const [roarKey, setRoarKey] = useState(0);

  // Trigger real roaring video + panther voice when scrolled into viewport; stop on scroll away
  useEffect(() => {
    const target = pantherBoxRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
        setInViewport((prev) => {
          const video = videoRef.current;
          if (visible && !prev) {
            setRoarKey((k) => k + 1);
            if (video) {
              video.currentTime = 0;
              void video.play();
            }
            soundEngine.playPantherRoar();
          } else if (!visible && prev) {
            if (video) {
              if (!video.paused) {
                video.pause();
              }
              video.currentTime = 0;
            }
            soundEngine.stopPantherRoar();
          }
          return visible;
        });
      },
      { threshold: [0, 0.35, 0.7] }
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
      soundEngine.stopPantherRoar();
    };
  }, []);

  const triggerManualRoar = () => {
    soundEngine.unlock();
    setRoarKey((k) => k + 1);
    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      void video.play();
    }
    soundEngine.playPantherRoar();
  };

  return (
    <section className="relative w-full bg-[#050505] border-b border-white/10 overflow-hidden">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Copy Block */}
        <div className="lg:col-span-6 px-6 md:px-10 py-16 md:py-24 flex flex-col justify-center relative z-10">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D90416] mb-3">
            Campaign Chapter II · Milan
          </p>
          <h2 className="font-display text-[clamp(3rem,6.5vw,5.5rem)] font-extrabold leading-[0.9] uppercase text-white text-balance">
            HE CAME FOR YOU.
          </h2>
          <p className="mt-5 text-sm md:text-base text-white/70 max-w-md leading-relaxed">
            Hand-finished in our Milanese workshop from full-grain vegetable-tanned Tuscan
            calfskin. Each hide is deeply heat-embossed with tonal leopard rosettes so the
            pattern catches light only in motion.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#rosette-bomber"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playWhoosh();
              }}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#D90416] hover:bg-[#B80312] text-white text-xs font-bold tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <span>Inspect Garment</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playDetentClick();
                onOpenAdvisor();
              }}
              className="inline-flex items-center gap-2 px-5 py-3 bg-transparent hover:bg-white/10 text-white border border-white/25 text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D90416]" />
              <span>Atelier Consultation</span>
            </button>
          </div>
        </div>

        {/* Right Emerging Panther Visual — Plays single roar & holds frame until scrolled away & back */}
        <div
          ref={pantherBoxRef}
          className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto lg:min-h-[520px] cursor-pointer group overflow-hidden bg-[#120002]"
          onClick={triggerManualRoar}
          title="Click to trigger panther roar"
        >
          <video
            ref={videoRef}
            src="/assets/panther-roar.mp4"
            poster={CAMPAIGN_IMAGES.pantherHero}
            muted
            playsInline
            preload="auto"
            className="w-full h-full object-cover object-[62%_44%] brightness-[1.12] contrast-[1.12] transition-transform duration-500 group-hover:scale-[1.03]"
          />

          {/* Subtle crimson roar glow pulse */}
          <motion.div
            key={`glow-${roarKey}`}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={inViewport ? { opacity: [0, 0.28, 0.1, 0.2, 0] } : { opacity: 0 }}
            transition={{ duration: 1.8, ease: 'easeOut' }}
            className="absolute inset-0 bg-[radial-gradient(circle_at_60%_45%,rgba(217,4,22,0.42),transparent_65%)] pointer-events-none"
          />

          {/* Light left-edge blend into obsidian copy column without darkening the panther */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-[#050505] via-[#050505]/45 to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#050505]/75 to-transparent pointer-events-none"
          />
        </div>
      </div>
    </section>
  );
}
