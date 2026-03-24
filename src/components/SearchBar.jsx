import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, TrendingUp, Loader2 } from 'lucide-react';

const POPULAR = ['AAPL', 'NVDA', 'BTC', 'TSLA', 'ETH', 'MSFT', 'SPY', 'META', 'AMD', 'AMZN'];

export function SearchBar({ onSearch, loading, currentTicker }) {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  function submit(q) {
    const query = (q || value).trim().toUpperCase();
    if (!query) return;
    setValue(query);
    onSearch(query);
    inputRef.current?.blur();
    setFocused(false);
  }

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div
        className={`relative flex items-center glass-card-bright transition-all duration-200 ${
          focused ? 'border-sky-500/40 shadow-lg shadow-sky-500/10' : ''
        }`}
      >
        <div className="pl-4 text-slate-500 shrink-0">
          {loading ? (
            <Loader2 size={18} className="animate-spin text-sky-400" />
          ) : (
            <Search size={18} />
          )}
        </div>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder="Search ticker or keyword… e.g. NVDA, Bitcoin, AI stocks"
          className="flex-1 bg-transparent px-3 py-3.5 text-slate-200 placeholder-slate-600 text-sm focus:outline-none font-mono"
        />
        {value && (
          <button
            onClick={() => setValue('')}
            className="pr-2 text-slate-600 hover:text-slate-400 transition-colors"
          >
            <X size={15} />
          </button>
        )}
        <button
          onClick={() => submit()}
          disabled={loading || !value.trim()}
          className="mr-2 px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 text-white text-sm font-semibold disabled:opacity-40 hover:opacity-90 transition-opacity shrink-0"
        >
          Analyze
        </button>
      </div>

      {/* Suggestions dropdown */}
      <AnimatePresence>
        {focused && (
          <motion.div
            className="absolute top-full mt-2 left-0 right-0 glass-card p-3 z-40"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <p className="text-xs text-slate-500 mb-2 flex items-center gap-1">
              <TrendingUp size={11} /> Popular tickers
            </p>
            <div className="flex gap-2 flex-wrap">
              {POPULAR.map((t) => (
                <button
                  key={t}
                  onMouseDown={() => submit(t)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-semibold transition-all ${
                    currentTicker === t
                      ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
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
