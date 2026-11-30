import { soundEngine } from '../utils/soundEngine';

interface TopNavProps {
  bagCount: number;
  onOpenBag: () => void;
}

export function TopNav({ bagCount, onOpenBag }: TopNavProps) {
  const handleNavClick = () => {
    soundEngine.unlock();
    soundEngine.playWhoosh();
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 bg-gradient-to-b from-black/80 via-black/45 to-transparent backdrop-blur-[2px] border-b border-white/10">
      <div className="max-w-[1440px] mx-auto h-full px-6 md:px-10 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single-element Brand Wordmark (continuously glides left-to-right on mobile) */}
        <div className="flex-1 min-w-0 overflow-hidden mobile-nav-track md:flex-none md:overflow-visible">
          <a
            href="#campaign"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playDetentClick();
            }}
            className="inline-block font-display text-2xl font-extrabold tracking-[0.06em] uppercase text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white animate-nav-ltr"
          >
            Dev by MUIZZZ
          </a>
        </div>

        {/* Zone 2: 4 Single-line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-xs font-semibold tracking-[0.14em] uppercase text-white/85"
        >
          <a
            href="#campaign"
            onClick={handleNavClick}
            className="hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 py-2"
          >
            The Film
          </a>
          <a
            href="#rosette-bomber"
            onClick={handleNavClick}
            className="hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 py-2"
          >
            Rosette Bomber
          </a>
          <a
            href="#editorial"
            onClick={handleNavClick}
            className="hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 py-2"
          >
            Editorial
          </a>
          <a
            href="#lookbook"
            onClick={handleNavClick}
            className="hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 py-2"
          >
            Lookbook
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playWhoosh();
              onOpenBag();
            }}
            className="px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase bg-white text-[#050505] hover:bg-[#D90416] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums min-h-[40px]"
          >
            Bag ({bagCount})
          </button>
        </div>
      </div>
    </header>
  );
}
