import { useState } from 'react';
import { RotateCw, Ruler, Check } from 'lucide-react';
import { ROSETTE_BOMBER, ProductSizeSpec } from '../data/catalog';
import { soundEngine } from '../utils/soundEngine';
import { ResilientImage } from './ResilientImage';

interface ProductShowcaseProps {
  selectedSize: ProductSizeSpec['size'];
  onSelectSize: (size: ProductSizeSpec['size']) => void;
  onAddToBag: (product: {
    id: string;
    name: string;
    price: number;
    size: ProductSizeSpec['size'];
    image: string;
  }) => void;
  onOpenAdvisor: () => void;
}

export function ProductShowcase({
  selectedSize,
  onSelectSize,
  onAddToBag,
  onOpenAdvisor,
}: ProductShowcaseProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const activeImage = ROSETTE_BOMBER.images[activeImageIdx];
  const currentSpec =
    ROSETTE_BOMBER.sizes.find((s) => s.size === selectedSize) ?? ROSETTE_BOMBER.sizes[1];

  const handleSelectImage = (idx: number) => {
    soundEngine.unlock();
    soundEngine.playZipperPull();
    setActiveImageIdx(idx);
  };

  const handleFlipFrontBack = () => {
    soundEngine.unlock();
    soundEngine.playZipperPull();
    setActiveImageIdx((prev) => (prev === 0 ? 1 : 0));
  };

  const handleSelectSize = (size: ProductSizeSpec['size']) => {
    soundEngine.unlock();
    soundEngine.playDetentClick();
    onSelectSize(size);
  };

  const handleAdd = () => {
    soundEngine.unlock();
    soundEngine.playBagAdd();
    onAddToBag({
      id: ROSETTE_BOMBER.id,
      name: ROSETTE_BOMBER.name,
      price: ROSETTE_BOMBER.price,
      size: selectedSize,
      image: ROSETTE_BOMBER.images[0].src,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <section
      id="rosette-bomber"
      className="w-full bg-[#050505] py-16 md:py-24 border-b border-white/10"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Gallery Module: Thumbnail Rail + Main Square Crimson Stage */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            {/* Vertical Thumbnail Selector Rail */}
            <div className="flex sm:flex-col gap-3 shrink-0">
              {ROSETTE_BOMBER.images.map((img, idx) => {
                const isActive = idx === activeImageIdx;
                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => handleSelectImage(idx)}
                    aria-label={`View ${img.label}`}
                    className={`w-20 h-20 sm:w-24 sm:h-24 bg-[#D90416] overflow-hidden border-2 transition-all duration-150 cursor-pointer shrink-0 ${
                      isActive
                        ? 'border-white opacity-100'
                        : 'border-white/15 opacity-60 hover:opacity-95'
                    }`}
                  >
                    <ResilientImage
                      src={img.src}
                      alt={img.alt}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>

            {/* Main Crimson Studio Frame */}
            <div className="relative flex-1 bg-[#D90416] aspect-square overflow-hidden border border-white/15 group">
              <ResilientImage
                src={activeImage.src}
                alt={activeImage.alt}
                fallbackLabel="ROSETTE BOMBER"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />

              <button
                type="button"
                onClick={handleFlipFrontBack}
                className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-3.5 py-2 bg-black/80 hover:bg-black text-white border border-white/25 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer min-h-[40px]"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{activeImageIdx === 1 ? 'Show Front' : 'Flip Back'}</span>
              </button>

              <span className="absolute top-4 left-4 text-[11px] font-mono-tabular font-bold tracking-[0.14em] uppercase text-white/90 bg-black/65 px-2.5 py-1">
                {activeImage.label}
              </span>
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-white/60">
              <span>Drop 01</span>
              <span aria-hidden="true">·</span>
              <span>Milan Atelier</span>
              <span aria-hidden="true">·</span>
              <span>{ROSETTE_BOMBER.edition}</span>
            </div>

            <h2 className="mt-3 font-display text-[clamp(2.5rem,4.5vw,4rem)] font-extrabold leading-[0.95] uppercase text-white">
              {ROSETTE_BOMBER.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-4">
              <span className="font-mono-tabular text-2xl font-bold text-white">
                ${ROSETTE_BOMBER.price.toLocaleString()}
              </span>
              <span className="text-xs text-white/55">
                Complimentary Express Courier
              </span>
            </div>

            <p className="mt-5 text-sm md:text-base text-white/75 leading-relaxed">
              {ROSETTE_BOMBER.description}
            </p>

            {/* Craftsmanship Specs */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 py-4 border-y border-white/10 text-xs text-white/75">
              {ROSETTE_BOMBER.materials.map((mat) => (
                <div key={mat} className="flex items-start gap-2">
                  <span className="text-[#D90416] font-bold" aria-hidden="true">
                    /
                  </span>
                  <span>{mat}</span>
                </div>
              ))}
            </div>

            {/* Size Selection */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold tracking-[0.14em] uppercase text-white/80">
                  Select Size
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playDetentClick();
                    onOpenAdvisor();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-white/75 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5 text-[#D90416]" />
                  <span>Fit & Leather Care Advisor</span>
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {ROSETTE_BOMBER.sizes.map((spec) => {
                  const isSelected = spec.size === selectedSize;
                  return (
                    <button
                      key={spec.size}
                      type="button"
                      onClick={() => handleSelectSize(spec.size)}
                      className={`py-3 text-sm font-mono-tabular font-bold uppercase border transition-colors duration-150 cursor-pointer min-h-[44px] ${
                        isSelected
                          ? 'bg-white text-[#050505] border-white'
                          : 'bg-[#111111] text-white border-white/15 hover:border-white/50'
                      }`}
                    >
                      {spec.size}
                    </button>
                  );
                })}
              </div>

              {/* Tabular Measurement Readout */}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono-tabular text-white/60">
                <span>Chest {currentSpec.chestCm} cm</span>
                <span aria-hidden="true">·</span>
                <span>Length {currentSpec.lengthCm} cm</span>
                <span aria-hidden="true">·</span>
                <span>Shoulder {currentSpec.shoulderCm} cm</span>
                <span aria-hidden="true">·</span>
                <span className="text-white/85">{currentSpec.stock} remaining</span>
              </div>
            </div>

            {/* Primary Add to Bag CTA */}
            <button
              type="button"
              onClick={handleAdd}
              className={`mt-7 w-full py-4 px-6 flex items-center justify-center gap-2.5 text-xs font-bold tracking-[0.18em] uppercase transition-colors duration-150 cursor-pointer min-h-[52px] ${
                justAdded
                  ? 'bg-white text-[#050505]'
                  : 'bg-[#D90416] hover:bg-[#B80312] text-white'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added To Bag — Size {selectedSize}</span>
                </>
              ) : (
                <span>
                  Add To Bag — ${ROSETTE_BOMBER.price.toLocaleString()}
                </span>
              )}
            </button>

            <p className="mt-3 text-xs text-white/50">
              Hand-numbered inside the cupro lining · Ships from Via Solferino, Milano
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
