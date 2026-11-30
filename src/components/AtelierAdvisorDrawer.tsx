import { useState, FormEvent } from 'react';
import { X, Send, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface AtelierAdvisorDrawerProps {
  isOpen: boolean;
  selectedSize: string;
  onClose: () => void;
}

const SAMPLE_PROMPTS = [
  'I am 183cm / 76kg with broad shoulders — should I take M or L to layer heavyweight wool knitwear?',
  'How do I care for vegetable-tanned embossed rosette calfskin in wet winter weather?',
  'Compare the cropped proportion of The Rosette Bomber with the Pleated Virgin Wool Trouser.',
];

export function AtelierAdvisorDrawer({
  isOpen,
  selectedSize,
  onClose,
}: AtelierAdvisorDrawerProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [reasoning, setReasoning] = useState<string | null>(null);
  const [showReasoning, setShowReasoning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const submitQuery = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    soundEngine.unlock();
    soundEngine.playDetentClick();
    setLoading(true);
    setError(null);
    setAnswer(null);
    setReasoning(null);

    try {
      const res = await fetch('/api/atelier-concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          selectedSize,
          activeGarment: 'The Rosette Bomber',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Unable to reach Atelier Consultation.');
      } else {
        soundEngine.playWhoosh();
        setAnswer(data.answer);
        setReasoning(data.reasoning ?? null);
      }
    } catch {
      setError('Network error while connecting to the Milan Atelier Consultation service.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuery(query);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={() => {
          soundEngine.playWhoosh();
          onClose();
        }}
        aria-hidden="true"
      />

      <aside
        aria-label="Atelier Consultation"
        className="relative z-10 w-full max-w-lg bg-[#0A0A0A] border-l border-white/15 h-full flex flex-col text-white"
      >
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide">
              Atelier Consultation
            </h2>
            <p className="text-xs text-white/55 mt-0.5">
              Patternmaking, calfskin care & sizing · Active Size {selectedSize}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playWhoosh();
              onClose();
            }}
            aria-label="Close consultation"
            className="p-2 text-white/70 hover:text-white cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60 mb-3">
              Common Atelier Inquiries
            </p>
            <div className="space-y-2">
              {SAMPLE_PROMPTS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setQuery(sample);
                    void submitQuery(sample);
                  }}
                  className="w-full text-left p-3 bg-[#111111] hover:bg-[#181818] border border-white/10 hover:border-white/30 text-xs text-white/80 leading-relaxed transition-colors cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div className="p-5 bg-[#111111] border border-white/15 flex items-center gap-3">
              <Loader2 className="w-4 h-4 animate-spin text-[#D90416]" />
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
                Analyzing garment pattern & calfskin specs...
              </span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-[#D90416]/15 border border-[#D90416]/50 text-xs text-white leading-relaxed">
              {error}
            </div>
          )}

          {answer && (
            <div className="space-y-4">
              <div className="p-5 bg-[#111111] border border-white/15">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D90416] mb-3">
                  Patternmaker Recommendation
                </p>
                <div className="text-sm text-white/85 leading-relaxed whitespace-pre-wrap">
                  {answer}
                </div>
              </div>

              {reasoning && (
                <div className="border border-white/10 bg-[#050505]">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playDetentClick();
                      setShowReasoning((prev) => !prev);
                    }}
                    className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.12em] text-white/65 hover:text-white cursor-pointer"
                  >
                    <span>Atelier Sizing & Material Reasoning</span>
                    {showReasoning ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                  {showReasoning && (
                    <div className="px-4 pb-4 text-xs text-white/60 leading-relaxed whitespace-pre-wrap border-t border-white/10 pt-3">
                      {reasoning}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="px-6 py-4 border-t border-white/10 bg-[#050505] flex gap-2"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask about height, shoulder fit, layering, or leather care..."
            className="flex-1 px-3.5 py-3 bg-[#111111] border border-white/20 focus:border-white text-sm text-white outline-none"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            aria-label="Send consultation inquiry"
            className="px-4 py-3 bg-[#D90416] hover:bg-[#B80312] disabled:opacity-40 text-white transition-colors cursor-pointer flex items-center justify-center min-w-[48px]"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </aside>
    </div>
  );
}
