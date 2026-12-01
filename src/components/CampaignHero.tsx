import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Play, Pause, RotateCcw } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface CampaignHeroProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function CampaignHero({ soundEnabled, onToggleSound }: CampaignHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(9.8);
  const [isTabHidden, setIsTabHidden] = useState(document.hidden);

  // If browser blocked unmuted autoplay on initial load, unmute immediately on any gesture
  useEffect(() => {
    if (audioUnlocked) return;

    const unlockOnGesture = () => {
      soundEngine.unlock();
      const video = videoRef.current;
      setAudioUnlocked(true);
      if (video && soundEnabled && isHeroVisible && !userPaused) {
        video.muted = false;
        void video.play().then(
          () => setIsPlaying(true),
          () => {}
        );
      }
    };

    window.addEventListener('pointerdown', unlockOnGesture, { once: true });
    window.addEventListener('keydown', unlockOnGesture, { once: true });
    window.addEventListener('touchstart', unlockOnGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
      window.removeEventListener('touchstart', unlockOnGesture);
    };
  }, [audioUnlocked, soundEnabled, isHeroVisible, userPaused]);

  // Mute and pause when scrolled away from hero; resume from exact scene & unmute when scrolled back
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        setIsHeroVisible(visible);
      },
      { threshold: [0, 0.25, 0.5] }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Pause the film audio when the tab loses focus (switching tabs/windows);
  // resuming from the exact position happens automatically in the sync effect below.
  useEffect(() => {
    const handleVisibilityChange = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Sync playback & voice/audio with visibility, soundEnabled, audioUnlocked, and manual pause
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!isHeroVisible || isTabHidden) {
      video.muted = true;
      if (!video.paused) {
        video.pause();
      }
      setIsPlaying(false);
      return;
    }

    if (userPaused) {
      video.muted = !(soundEnabled && audioUnlocked);
      return;
    }

    // Attempt unmuted playback automatically when soundEnabled is true
    const wantUnmuted = soundEnabled && audioUnlocked;
    video.muted = !wantUnmuted;

    void video.play().then(
      () => {
        setIsPlaying(true);
      },
      () => {
        // Browser autoplay policy blocked unmuted start: play muted immediately & unlock on first gesture
        if (wantUnmuted) {
          setAudioUnlocked(false);
          video.muted = true;
          void video.play().then(
            () => setIsPlaying(true),
            () => setIsPlaying(false)
          );
        } else {
          setIsPlaying(false);
        }
      }
    );
  }, [isHeroVisible, soundEnabled, audioUnlocked, userPaused, isTabHidden]);

  const handleEnableAudioFromStart = () => {
    soundEngine.unlock();
    const video = videoRef.current;
    if (!soundEnabled) {
      onToggleSound();
    }
    setAudioUnlocked(true);
    setUserPaused(false);
    if (video) {
      video.muted = false;
      void video.play();
      setIsPlaying(true);
    }
  };

  const handleHeroClick = () => {
    if (!audioUnlocked) {
      handleEnableAudioFromStart();
    }
  };

  const handleTogglePlay = () => {
    soundEngine.unlock();
    soundEngine.playDetentClick();
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserPaused(false);
      void video.play();
      setIsPlaying(true);
    } else {
      setUserPaused(true);
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleRestart = () => {
    soundEngine.unlock();
    soundEngine.playShutterCut();
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setUserPaused(false);
    if (soundEnabled) {
      setAudioUnlocked(true);
      video.muted = false;
    }
    void video.play();
    setIsPlaying(true);
  };

  const handleSoundButton = () => {
    soundEngine.unlock();
    if (!audioUnlocked) {
      handleEnableAudioFromStart();
      return;
    }
    onToggleSound();
  };

  // Match the Dell monitor: "BORN BLACK." appears subtly during the roaring panther intro (0s - 2.3s)
  const showBornBlack = currentTime < 2.4;
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section
      ref={sectionRef}
      id="campaign"
      onClick={handleHeroClick}
      className="relative w-full h-[100svh] min-h-[600px] max-h-[980px] bg-[#D90416] overflow-hidden border-b border-white/10 select-none cursor-pointer"
    >
      {/* Full-Bleed Exact Starting Campaign Video */}
      <video
        ref={videoRef}
        src="/assets/milanist-hero.mp4"
        poster="/assets/hero_poster.jpg"
        autoPlay
        loop
        muted={!soundEnabled || !audioUnlocked}
        playsInline
        preload="auto"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (e.currentTarget.duration) {
            setDuration(e.currentTarget.duration);
          }
        }}
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Subtle bottom vignette only for clean control readability */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/65 to-transparent pointer-events-none z-10"
      />

      {/* Editorial Left Display Type matching frame 00:00 on monitor */}
      <div className="relative z-20 h-full max-w-[1440px] mx-auto px-6 md:px-10 pt-20 pb-6 flex flex-col justify-between pointer-events-none">
        <div className="my-auto">
          <h1
            className={`font-display text-[clamp(3.75rem,8.5vw,7.25rem)] font-extrabold leading-[0.86] tracking-[-0.02em] uppercase text-[#5C0008] transition-opacity duration-500 ${
              showBornBlack ? 'opacity-90' : 'opacity-0'
            }`}
          >
            BORN
            <br />
            BLACK.
          </h1>
        </div>

        {/* Minimal Bottom Video & Audio Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-4">
          {/* Thin film timeline bar + Shop jump */}
          <div className="flex items-center gap-4">
            <div className="w-32 sm:w-44 h-[3px] bg-white/25 overflow-hidden">
              <div
                className="h-full bg-white transition-[width] duration-100 ease-linear"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <a
              href="#rosette-bomber"
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.unlock();
                soundEngine.playWhoosh();
              }}
              className="text-[11px] font-semibold tracking-[0.14em] uppercase text-white/90 hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Scroll To Collection
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRestart();
              }}
              aria-label="Restart campaign film"
              className="p-2 bg-black/50 hover:bg-black/80 text-white border border-white/25 transition-colors cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleTogglePlay();
              }}
              aria-label={isPlaying ? 'Pause campaign film' : 'Play campaign film'}
              className="p-2 bg-black/50 hover:bg-black/80 text-white border border-white/25 transition-colors cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center"
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSoundButton();
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-black/70 hover:bg-black text-white border border-white/30 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[38px]"
            >
              {soundEnabled && audioUnlocked ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#D90416]" />
                  <span>Sound On</span>
                  <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
                    <span className="w-[2px] h-full bg-white animate-eq-1" />
                    <span className="w-[2px] h-full bg-[#D90416] animate-eq-2" />
                    <span className="w-[2px] h-full bg-white animate-eq-3" />
                  </span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-white/80" />
                  <span>{soundEnabled ? 'Tap For Film Audio' : 'Muted'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
