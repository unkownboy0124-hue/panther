import { useState } from 'react';
import { Plus } from 'lucide-react';
import { CAMPAIGN_IMAGES, LOOKBOOK_COMPANIONS, ProductSizeSpec } from '../data/catalog';
import { soundEngine } from '../utils/soundEngine';
import { ResilientImage } from './ResilientImage';

interface EditorialCounterSplitProps {
  onAddCompanion: (item: {
    id: string;
    name: string;
    price: number;
    size: ProductSizeSpec['size'];
    image: string;
  }) => void;
}

export function EditorialCounterSplit({ onAddCompanion }: EditorialCounterSplitProps) {
  const [editionNum, setEditionNum] = useState(1);
  const [companionSizes, setCompanionSizes] = useState<Record<string, ProductSizeSpec['size']>>({
    'milanist-wool-trouser': 'M',
    'milanist-lug-boot': 'L',
  });

  const handleCycleEdition = () => {
    soundEngine.unlock();
    soundEngine.playDetentClick();
    setEditionNum((prev) => (prev >= 10 ? 1 : prev + 1));
  };

  return (
    <>
      {/* Frame 00:19: "1 10" Stark White / "THE SPOTS NEVER LEFT." Crimson Split */}
      <section id="editorial" className="w-full border-b border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left White Counter Block */}
          <button
            type="button"
            onClick={handleCycleEdition}
            aria-label={`Edition ${editionNum} of 10. Click to inspect edition numbering.`}
            className="md:col-span-5 bg-white text-[#050505] px-8 py-14 md:py-20 flex flex-col justify-between text-left hover:bg-[#F4F4F5] transition-colors cursor-pointer group"
          >
            <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#050505]/60">
              Archive Allocation · Click to Cycle
            </span>

            <div className="my-6 flex items-baseline gap-6 font-display font-extrabold leading-none tabular-nums">
              <span className="text-[clamp(4.5rem,9vw,7.5rem)] tracking-tight">
                {editionNum}
              </span>
              <span className="text-[clamp(4.5rem,9vw,7.5rem)] tracking-tight text-[#050505]/25 group-hover:text-[#D90416] transition-colors">
                10
              </span>
            </div>

            <span className="text-xs font-mono-tabular uppercase tracking-[0.12em] text-[#050505]/70">
              Edition No. {String(editionNum).padStart(2, '0')} / 10 · Via Solferino Atelier
            </span>
          </button>

          {/* Right Crimson Manifesto Block */}
          <div className="md:col-span-7 bg-[#D90416] text-white px-8 md:px-14 py-14 md:py-20 flex flex-col justify-between">
            <span className="text-xs font-semibold tracking-[0.16em] uppercase text-white/80">
              Milanese Outerwear Standard
            </span>

            <h2 className="my-6 font-display text-[clamp(3.25rem,6.5vw,5.75rem)] font-extrabold leading-[0.88] uppercase text-[#050505] text-balance">
              THE SPOTS NEVER LEFT.
            </h2>

            <div className="flex flex-wrap items-center gap-6 text-xs font-bold tracking-[0.18em] uppercase text-white">
              <span>Born In Shadow</span>
              <span aria-hidden="true">·</span>
              <span>Worn Black</span>
              <span aria-hidden="true">·</span>
              <span>No Restocks</span>
            </div>
          </div>
        </div>
      </section>

      {/* Frame 00:20: Dual Editorial Lookbook Split on Crimson */}
      <section id="lookbook" className="w-full bg-[#050505] py-16 md:py-24 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-6 md:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#D90416]">
                Editorial Lookbook · Autumn / Winter
              </p>
              <h2 className="mt-2 font-display text-4xl md:text-5xl font-extrabold uppercase text-white">
                WORN BLACK.
              </h2>
            </div>
            <p className="text-xs md:text-sm text-white/65 max-w-sm">
              Photographed in Milan on crimson cyclorama. Click either frame for studio shutter audio.
            </p>
          </div>

          {/* 2-Column Equal-Height Lookbook Split */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
            <div
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playShutterCut();
              }}
              className="relative bg-[#D90416] aspect-[3/4] lg:aspect-[4/5] overflow-hidden border border-white/10 cursor-pointer group"
            >
              <ResilientImage
                src={CAMPAIGN_IMAGES.lookbookPortrait}
                alt="Editorial portrait of model wearing black embossed rosette leather bomber on crimson backdrop"
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/80 via-black/30 to-transparent">
                <span className="font-mono-tabular text-xs font-bold uppercase tracking-[0.14em] text-white">
                  Look 01 · Rosette Bomber Portrait
                </span>
              </div>
            </div>

            <div
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playSceneImpact();
              }}
              className="relative bg-[#D90416] aspect-[3/4] lg:aspect-[4/5] overflow-hidden border border-white/10 cursor-pointer group"
            >
              <ResilientImage
                src={CAMPAIGN_IMAGES.modelPanther}
                alt="Full-body editorial shot of model walking beside black panther in embossed leather bomber"
                className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/80 via-black/30 to-transparent">
                <span className="font-mono-tabular text-xs font-bold uppercase tracking-[0.14em] text-white">
                  Look 02 · Full Silhouette & Panther
                </span>
              </div>
            </div>
          </div>

          {/* Companion Capsule Pieces from the Look */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
            {LOOKBOOK_COMPANIONS.map((item) => {
              const selectedSize = companionSizes[item.id] ?? 'M';
              return (
                <div
                  key={item.id}
                  className="p-6 bg-[#0C0C0C] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                >
                  <div>
                    <div className="text-xs font-medium tracking-[0.14em] uppercase text-white/55">
                      {item.category}
                    </div>
                    <h3 className="mt-1 font-display text-2xl font-bold uppercase text-white">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs text-white/65 max-w-md">{item.note}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center border border-white/15 bg-[#050505]">
                      {item.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            soundEngine.playDetentClick();
                            setCompanionSizes((prev) => ({ ...prev, [item.id]: sz }));
                          }}
                          className={`px-2.5 py-2 text-[11px] font-mono-tabular font-bold transition-colors cursor-pointer min-h-[38px] ${
                            selectedSize === sz
                              ? 'bg-white text-[#050505]'
                              : 'text-white/70 hover:text-white'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playBagAdd();
                        onAddCompanion({
                          id: item.id,
                          name: item.name,
                          price: item.price,
                          size: selectedSize,
                          image: CAMPAIGN_IMAGES.modelPanther,
                        });
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D90416] hover:bg-[#B80312] text-white text-xs font-bold tracking-[0.12em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px] tabular-nums"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>${item.price}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
