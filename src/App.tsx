import { lazy, Suspense, useEffect, useState } from 'react';
import { TopNav } from './components/TopNav';
import { CampaignHero } from './components/CampaignHero';
import { DarkInterlude } from './components/DarkInterlude';
import { ProductShowcase } from './components/ProductShowcase';
import { EditorialCounterSplit } from './components/EditorialCounterSplit';
import type { BagItem } from './components/BagDrawer';
import { ProductSizeSpec } from './data/catalog';
import { soundEngine } from './utils/soundEngine';

const BagDrawer = lazy(() =>
  import('./components/BagDrawer').then((m) => ({ default: m.BagDrawer }))
);
const AtelierAdvisorDrawer = lazy(() =>
  import('./components/AtelierAdvisorDrawer').then((m) => ({
    default: m.AtelierAdvisorDrawer,
  }))
);

export default function App() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedSize, setSelectedSize] = useState<ProductSizeSpec['size']>('M');
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);

  // Unlock Web Audio context seamlessly on first user gesture anywhere in the viewport
  useEffect(() => {
    const handleFirstGesture = () => {
      soundEngine.unlock();
      window.removeEventListener('pointerdown', handleFirstGesture);
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    return () => window.removeEventListener('pointerdown', handleFirstGesture);
  }, []);

  const handleToggleSound = () => {
    soundEngine.unlock();
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
  };

  const handleAddToBag = (newItem: Omit<BagItem, 'quantity'>) => {
    setBagItems((prev) => {
      const existing = prev.find(
        (item) => item.id === newItem.id && item.size === newItem.size
      );
      if (existing) {
        return prev.map((item) =>
          item.id === newItem.id && item.size === newItem.size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...newItem, quantity: 1 }];
    });
    setIsBagOpen(true);
  };

  const handleUpdateQuantity = (id: string, size: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.id === id && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string, size: string) => {
    setBagItems((prev) =>
      prev.filter((item) => !(item.id === id && item.size === size))
    );
  };

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <TopNav bagCount={totalBagCount} onOpenBag={() => setIsBagOpen(true)} />

      <main>
        <CampaignHero
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />

        <DarkInterlude onOpenAdvisor={() => setIsAdvisorOpen(true)} />

        <ProductShowcase
          selectedSize={selectedSize}
          onSelectSize={setSelectedSize}
          onAddToBag={handleAddToBag}
          onOpenAdvisor={() => setIsAdvisorOpen(true)}
        />

        <EditorialCounterSplit onAddCompanion={handleAddToBag} />
      </main>

      <footer className="bg-[#050505] py-12 px-6 md:px-10">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <span className="font-display text-2xl font-extrabold uppercase tracking-[0.06em]">
              MILANIST
            </span>
            <p className="mt-1 text-xs text-white/50">
              Via Solferino 18, 20121 Milano · Drop 01 Archive
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-white/60">
            <a href="#campaign" className="hover:text-white transition-colors">
              The Film
            </a>
            <a href="#rosette-bomber" className="hover:text-white transition-colors">
              The Rosette Bomber
            </a>
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playDetentClick();
                setIsAdvisorOpen(true);
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Atelier Consultation
            </button>
            <span>© 2026 MILANIST Milano</span>
          </div>
        </div>
      </footer>

      <Suspense fallback={null}>
        {isBagOpen && (
          <BagDrawer
            isOpen={isBagOpen}
            items={bagItems}
            onClose={() => setIsBagOpen(false)}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearBag={() => setBagItems([])}
          />
        )}

        {isAdvisorOpen && (
          <AtelierAdvisorDrawer
            isOpen={isAdvisorOpen}
            selectedSize={selectedSize}
            onClose={() => setIsAdvisorOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
}
