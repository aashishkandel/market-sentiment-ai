import { memo } from 'react';
import { Search, TrendingUp, Zap, Leaf } from 'lucide-react';
import { BTCIcon, ETHIcon, NVDAIcon, TSLAIcon } from './Icons';

export function HomeView({ searchQuery, setSearchQuery, onSearch }) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-700 px-2 pb-24">
      {/* Hero */}
      <div className="pt-8">
        <h2 className="text-5xl font-bold tracking-tight mb-2 leading-[1.05] text-[var(--text-main)]">
          Discover <span className="text-gradient-chromatic">Intelligence</span>
        </h2>
        <p className="text-[13px] text-[var(--text-dim)] opacity-60 leading-relaxed max-w-[280px]">
          Scan the markets with high-frequency chromatic analysis and real-time pulse monitoring.
        </p>
      </div>

      {/* Search Bar - Compact & Glowing */}
      <div className="relative group mt-8">
        <div className="absolute inset-x-4 -bottom-2 h-4 bg-[var(--primary)]/20 blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
        <div className="relative h-14 bg-[var(--bg-surface-low)] border border-[var(--text-main)]/5 rounded-full flex items-center px-6 gap-3 focus-within:border-[var(--text-main)]/15 transition-all shadow-inner">
          <Search size={18} className="text-[var(--text-dim)] opacity-40" />
          <input
            className="flex-1 bg-transparent border-none outline-none text-sm text-[var(--text-main)] placeholder:text-[var(--text-dim)] placeholder:opacity-40 font-medium"
            placeholder="Search Tickers, Trends..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
          />
          <button
            onClick={() => onSearch()}
            className="h-10 px-6 rounded-full font-black text-[10px] uppercase tracking-widest text-[var(--text-main)] bg-[var(--text-main)]/[0.04] hover:bg-[var(--primary)] hover:text-white border border-[var(--text-main)]/5 hover:border-[var(--primary)] transition-all active:scale-95 shadow-sm"
          >
            Analyze
          </button>
        </div>
      </div>

      {/* Market Pulse */}
      <section className="mt-8">
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-[10px] font-black tracking-[0.2em] text-[var(--text-dim)] opacity-40 uppercase">Market Pulse</h3>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            <span className="text-[9px] font-black text-cyan-400 tracking-wider">LIVE STREAM</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={() => onSearch('BTC')}
            className="pulse-card p-5 flex flex-col gap-4 text-left active:scale-95 transition-all cursor-pointer group"
          >
            <div className="flex justify-between items-start">
              <div className="w-11 h-11 rounded-full flex items-center justify-center border border-[var(--text-main)]/5 bg-[var(--bg-surface-low)] p-2.5 group-hover:border-[var(--primary)]/20 transition-colors">
                <BTCIcon />
              </div>
              <span className="text-[11px] font-bold text-[#4ade80]">+4.2%</span>
            </div>
            <div>
              <h4 className="text-lg font-bold tracking-tight text-[var(--text-main)]">BTC</h4>
              <p className="text-[9px] font-black text-[var(--text-dim)] opacity-40 tracking-widest uppercase">BITCOIN</p>
            </div>
          </button>
          <button 
            onClick={() => onSearch('ETH')}
            className="pulse-card p-5 flex flex-col gap-4 text-left active:scale-95 transition-all cursor-pointer group"
          >
            <div className="flex justify-between items-start">
              <div className="w-11 h-11 rounded-full flex items-center justify-center border border-[var(--text-main)]/5 bg-[var(--bg-surface-low)] p-2.5 group-hover:border-[var(--primary)]/20 transition-colors">
                <ETHIcon />
              </div>
              <span className="text-[11px] font-bold text-[#f87171]">-1.8%</span>
            </div>
            <div>
              <h4 className="text-lg font-bold tracking-tight text-[var(--text-main)]">ETH</h4>
              <p className="text-[9px] font-black text-[var(--text-dim)] opacity-40 tracking-widest uppercase">ETHEREUM</p>
            </div>
          </button>
        </div>
      </section>

      {/* Active Signals */}
      <section className="mt-10">
        <h3 className="text-[10px] font-black tracking-[0.2em] text-[var(--text-dim)] opacity-40 uppercase mb-3 px-1">Active Signals</h3>
        <div className="active-signal-card p-6 overflow-hidden relative border border-[var(--text-main)]/5 shadow-lg bg-[var(--bg-surface-lowest)]">
          <div className="flex justify-between items-start mb-5">
            <div className="space-y-1">
              <span className="inline-block px-2.5 py-0.5 bg-cyan-400/10 text-cyan-600 dark:text-cyan-400 text-[10px] font-black rounded-lg border border-cyan-400/20">
                HIGH VOLATILITY
              </span>
              <h4 className="text-xl font-bold tracking-tight text-[var(--text-main)]">Tech Sector Fusion</h4>
            </div>
            <TrendingUp className="text-[var(--text-dim)] opacity-40" size={20} />
          </div>

          <div className="flex items-end gap-2 h-14 mb-6 px-2">
            {[25, 45, 20, 65, 85, 35, 55].map((h, i) => (
              <div key={i} className={`flex-1 rounded-t-lg transition-all duration-1000 ${i === 4 ? 'bg-[var(--primary)] shadow-[0_0_15px_rgba(var(--primary-rgb),0.5)]' : i >= 5 ? 'bg-[var(--primary)] opacity-40' : 'bg-[var(--text-main)] opacity-5'}`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>

          <div className="flex justify-between items-center text-[13px] px-1">
            <span className="text-[var(--text-dim)] opacity-60 font-medium">Probability Score</span>
            <span className="text-lg font-black text-[var(--text-main)]">94.2%</span>
          </div>

          <div className="grid grid-cols-2 mt-8 pt-6 border-t border-[var(--text-main)]/5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--primary)] bg-[var(--bg-surface-low)]">
                <Zap size={20} />
              </div>
              <div>
                <p className="text-[9px] font-black text-[var(--text-dim)] opacity-40 uppercase tracking-widest">Sentiment</p>
                <p className="text-sm font-bold text-[var(--text-main)]">Bullish</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-pink-500 bg-[var(--bg-surface-low)]">
                <Leaf size={20} />
              </div>
              <div>
                <p className="text-[9px] font-black text-[var(--text-dim)] opacity-40 uppercase tracking-widest">Liquidity</p>
                <p className="text-sm font-bold text-[var(--text-main)]">Deep</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Now */}
      <section className="mt-10">
        <h3 className="text-[10px] font-black tracking-[0.2em] text-[var(--text-dim)] opacity-40 uppercase mb-3 px-1">Trending Now</h3>
        <div className="glass-card overflow-hidden bg-[var(--bg-surface-lowest)] border border-[var(--text-main)]/5 shadow-lg">
          <div 
            onClick={() => onSearch('NVDA')}
            className="trending-item p-4 flex items-center gap-4 hover:bg-[var(--overlay)] transition-colors cursor-pointer border-b border-[var(--text-main)]/5 group"
          >
            <div className="w-11 h-11 rounded-full flex items-center justify-center border border-[var(--text-main)]/5 bg-[var(--bg-surface-low)] p-2.5 group-hover:border-[var(--primary)]/20 transition-colors">
              <NVDAIcon />
            </div>
            <div className="flex-1">
              <h4 className="font-bold tracking-tight text-[var(--text-main)]">NVDA</h4>
              <p className="text-[9px] text-[var(--text-dim)] opacity-40 font-black uppercase tracking-widest">NVIDIA Corporation</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-[#4ade80] tracking-tight">+$12.42</p>
              <p className="text-[9px] text-[#4ade80] font-black">+1.4%</p>
            </div>
          </div>
          <div 
            onClick={() => onSearch('TSLA')}
            className="trending-item p-4 flex items-center gap-4 hover:bg-[var(--overlay)] transition-colors cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-full flex items-center justify-center border border-[var(--text-main)]/5 bg-[var(--bg-surface-low)] p-2.5 group-hover:border-[var(--primary)]/20 transition-colors">
              <TSLAIcon />
            </div>
            <div className="flex-1">
              <h4 className="font-bold tracking-tight text-[var(--text-main)]">TSLA</h4>
              <p className="text-[9px] text-[var(--text-dim)] opacity-40 font-black uppercase tracking-widest">Tesla, Inc.</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-[#f87171] tracking-tight">-$4.81</p>
              <p className="text-[9px] text-[#f87171] font-black">-0.9%</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default memo(HomeView);
