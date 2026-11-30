import { useState, FormEvent } from 'react';
import { X, Minus, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import { ResilientImage } from './ResilientImage';

export interface BagItem {
  id: string;
  name: string;
  price: number;
  size: string;
  quantity: number;
  image: string;
}

interface BagDrawerProps {
  isOpen: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQuantity: (id: string, size: string, delta: number) => void;
  onRemoveItem: (id: string, size: string) => void;
  onClearBag: () => void;
}

export function BagDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [checkoutStep, setCheckoutStep] = useState<'bag' | 'shipping' | 'confirmed'>('bag');
  const [orderCode, setOrderCode] = useState('MLN-0104');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [cityPostal, setCityPostal] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleClose = () => {
    soundEngine.playWhoosh();
    if (checkoutStep === 'confirmed') {
      setCheckoutStep('bag');
    }
    onClose();
  };

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim() || !shippingAddress.trim()) return;
    soundEngine.unlock();
    soundEngine.playOrderConfirm();
    const randomNum = Math.floor(100 + Math.random() * 899);
    setOrderCode(`MLN-0${randomNum}`);
    onClearBag();
    setCheckoutStep('confirmed');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        aria-label="Shopping Bag"
        className="relative z-10 w-full max-w-md bg-[#0A0A0A] border-l border-white/15 h-full flex flex-col text-white"
      >
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide">
              {checkoutStep === 'confirmed'
                ? 'Order Confirmed'
                : checkoutStep === 'shipping'
                  ? 'Atelier Dispatch'
                  : 'Your Bag'}
            </h2>
            <p className="text-xs text-white/55 mt-0.5">
              Complimentary DHL Express from Milano
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="p-2 text-white/70 hover:text-white cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {checkoutStep === 'confirmed' ? (
            <div className="py-8 flex flex-col items-start">
              <CheckCircle2 className="w-10 h-10 text-[#D90416]" />
              <p className="mt-4 font-mono-tabular text-xs font-bold uppercase tracking-[0.14em] text-white/65">
                Order #{orderCode} Confirmed
              </p>
              <h3 className="mt-2 font-display text-3xl font-extrabold uppercase text-white">
                Preparing Milan Dispatch
              </h3>
              <p className="mt-3 text-sm text-white/75 leading-relaxed">
                Thank you, {customerName}. Your numbered allocation has been reserved at
                Via Solferino and confirmation has been sent to {customerEmail}.
              </p>

              <div className="mt-6 w-full p-4 bg-[#111111] border border-white/10 text-xs space-y-2">
                <div className="flex justify-between text-white/70">
                  <span>Destination</span>
                  <span className="text-white text-right">
                    {shippingAddress}, {cityPostal}
                  </span>
                </div>
                <div className="flex justify-between text-white/70">
                  <span>Courier</span>
                  <span className="text-white">DHL Express Priority (1–3 days)</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playDetentClick();
                  setCheckoutStep('bag');
                  onClose();
                }}
                className="mt-8 w-full py-3.5 bg-white text-[#050505] hover:bg-[#D90416] hover:text-white text-xs font-bold tracking-[0.16em] uppercase transition-colors cursor-pointer"
              >
                Return To Campaign
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-2xl font-bold uppercase text-white/80">
                Your Bag Is Empty
              </p>
              <p className="mt-2 text-xs text-white/55">
                Select a size of The Rosette Bomber or companion pieces to reserve your allocation.
              </p>
            </div>
          ) : checkoutStep === 'shipping' ? (
            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/75 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Lorenzo Visconti"
                  className="w-full px-3.5 py-2.5 bg-[#111111] border border-white/20 focus:border-white text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/75 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="client@milanist.it"
                  className="w-full px-3.5 py-2.5 bg-[#111111] border border-white/20 focus:border-white text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/75 mb-1.5">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Via Brera 28"
                  className="w-full px-3.5 py-2.5 bg-[#111111] border border-white/20 focus:border-white text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/75 mb-1.5">
                  City & Postal Code
                </label>
                <input
                  type="text"
                  required
                  value={cityPostal}
                  onChange={(e) => setCityPostal(e.target.value)}
                  placeholder="20121 Milano, Italy"
                  className="w-full px-3.5 py-2.5 bg-[#111111] border border-white/20 focus:border-white text-sm text-white outline-none"
                />
              </div>

              <div className="pt-2 border-t border-white/10 text-xs text-white/60 flex justify-between">
                <span>Duties & Express Courier</span>
                <span className="text-white">Included</span>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              {items.map((item) => (
                <div
                  key={`${item.id}-${item.size}`}
                  className="flex gap-4 pb-5 border-b border-white/10"
                >
                  <div className="w-20 h-24 bg-[#D90416] shrink-0 overflow-hidden border border-white/10">
                    <ResilientImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-bold uppercase leading-tight">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-xs font-mono-tabular text-white/60">
                          Size {item.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playDetentClick();
                          onRemoveItem(item.id, item.size);
                        }}
                        aria-label={`Remove ${item.name}`}
                        className="text-white/45 hover:text-white cursor-pointer p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-white/20 bg-[#111111]">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playDetentClick();
                            onUpdateQuantity(item.id, item.size, -1);
                          }}
                          aria-label="Decrease quantity"
                          className="p-2 text-white/75 hover:text-white cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 text-xs font-mono-tabular font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playDetentClick();
                            onUpdateQuantity(item.id, item.size, 1);
                          }}
                          aria-label="Increase quantity"
                          className="p-2 text-white/75 hover:text-white cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-mono-tabular text-sm font-bold">
                        ${(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Totals & Checkout Actions */}
        {items.length > 0 && checkoutStep !== 'confirmed' && (
          <div className="px-6 py-5 border-t border-white/10 bg-[#050505]">
            <div className="flex items-center justify-between text-sm mb-4">
              <span className="text-white/70 uppercase tracking-[0.12em] text-xs font-semibold">
                Subtotal
              </span>
              <span className="font-mono-tabular text-lg font-bold">
                ${subtotal.toLocaleString()}
              </span>
            </div>

            {checkoutStep === 'bag' ? (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playDetentClick();
                  setCheckoutStep('shipping');
                }}
                className="w-full py-4 bg-[#D90416] hover:bg-[#B80312] text-white text-xs font-bold tracking-[0.18em] uppercase transition-colors cursor-pointer min-h-[48px]"
              >
                Proceed To Dispatch
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playDetentClick();
                    setCheckoutStep('bag');
                  }}
                  className="px-4 py-4 border border-white/25 text-xs font-semibold uppercase tracking-[0.12em] text-white/80 hover:text-white cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 py-4 bg-[#D90416] hover:bg-[#B80312] text-white text-xs font-bold tracking-[0.18em] uppercase transition-colors cursor-pointer min-h-[48px]"
                >
                  Confirm Allocation
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
