import React, { useState, useEffect } from 'react';
import { Search, X, Loader2, TrendingUp, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const POPULAR = ['AAPL', 'NVDA', 'BTC', 'TSLA', 'SPY', 'ETH'];

export function SearchBar({ onSearch, loading, currentTicker }) {
  const [query, setQuery] = useState(currentTicker || '');
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (currentTicker) setQuery(currentTicker);
  }, [currentTicker]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (query.trim()) {
      onSearch(query.trim().toUpperCase());
      setIsFocused(false);
    }
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto group z-40 px-4">
      <form onSubmit={handleSubmit}>
        <motion.div
          className={`flex items-center gap-4 px-6 h-16 rounded-[32px] transition-all duration-500 overflow-hidden ${
            isFocused
              ? 'bg-white shadow-2xl ring-4 ring-primary/20 scale-105'
              : 'overlay-bg border border-white/5 opacity-80'
          } backdrop-blur-3xl`}
        >
          <div className={`p-2 rounded-xl transition-colors ${isFocused ? 'bg-primary/10 text-primary' : 'text-dim'}`}>
             <Search size={22} strokeWidth={3} />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            placeholder="Search NVDA, BTC, TSLA..."
            className={`flex-1 bg-transparent border-none outline-none text-lg font-black tracking-tight w-full ${isFocused ? 'text-black' : 'text-main'}`}
          />

          <AnimatePresence>
            {query && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => setQuery('')}
                className="p-2 rounded-full hover:bg-black/5 text-dim transition-colors"
              >
                <X size={18} strokeWidth={3} />
              </motion.button>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="vibrant-pill flex items-center justify-center min-w-[100px] h-10 text-[11px] disabled:opacity-30 disabled:grayscale"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : 'ANALYZE'}
          </button>
        </motion.div>
      </form>

      {/* Popular Suggestions (Juicy Cards) */}
      <AnimatePresence>
        {isFocused && (
          <motion.div
            className="absolute top-full mt-6 left-6 right-6 premium-card p-8 shadow-3xl bg-white/95 border-none"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <Sparkles size={16} className="text-primary" strokeWidth={3} />
              <span className="text-[10px] font-black uppercase text-dim tracking-[0.3em]">Trending Velocity</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {POPULAR.map((t) => (
                <button
                  key={t}
                  onMouseDown={() => { setQuery(t); onSearch(t); }}
                  className={`px-5 py-2.5 rounded-2xl text-[11px] font-black tracking-widest transition-all ${
                    currentTicker === t
                      ? 'bg-primary text-white shadow-xl shadow-primary/30 scale-110'
                      : 'bg-black/5 text-dim hover:bg-primary/10 hover:text-primary'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
