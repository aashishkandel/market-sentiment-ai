import React, { useState, useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass, Activity, Radio, Settings2,
  Search, Sparkles, Leaf, RefreshCw, ArrowRight,
  TrendingUp, AlertCircle, Zap, ChevronRight, Flame,
  MessageSquare, Globe
} from 'lucide-react';

import { SentimentGauge } from './components/SentimentGauge';
import { NewsFeed } from './components/NewsFeed';
import { Settings } from './components/Settings';
import { SkeletonGauge, SkeletonText } from './components/SkeletonLoaders';
import { BTCIcon, ETHIcon, NVDAIcon, TSLAIcon } from './components/Icons';

const AIChat = lazy(() => import('./components/AIChat').then(m => ({ default: m.AIChat })));

import { fetchAllSources } from './utils/fetcher';
import { initEngine, streamCompletion, isEngineReady } from './utils/engine';
import { saveSentiment } from './utils/storage';

const AnalysisTab = lazy(() => import('./components/AnalysisTab').then(m => ({ default: m.AnalysisTab })));

const POPULAR_TICKERS = [
  { s: 'NVDA', label: 'Nvidia', d: '+2.4%', up: true },
  { s: 'BTC', label: 'Bitcoin', d: '-0.8%', up: false },
  { s: 'AAPL', label: 'Apple', d: '+0.5%', up: true },
  { s: 'ETH', label: 'Ethereum', d: '+1.2%', up: true },
  { s: 'SOL', label: 'Solana', d: '-4.1%', up: false },
  { s: 'TSLA', label: 'Tesla', d: '+3.1%', up: true },
  { s: 'MSFT', label: 'Microsoft', d: '+0.9%', up: true },
  { s: 'AMZN', label: 'Amazon', d: '+1.4%', up: true },
];

const MARKET_STATS = [
  { label: 'S&P 500', value: '5,461', change: '+0.4%', up: true },
  { label: 'VIX', value: '18.2', change: '-2.1%', up: false },
  { label: 'DXY', value: '104.3', change: '+0.2%', up: true },
  { label: 'Gold', value: '$2,185', change: '+0.6%', up: true },
];

const CATEGORIES = ['Crypto', 'AI Tech', 'Energy', 'Healthcare', 'Commodities', 'ESG'];

const NAV_ITEMS = [
  { id: 'explore', icon: Compass, label: 'Explore' },
  { id: 'insights', icon: Activity, label: 'Analysis' },
  { id: 'chat', icon: MessageSquare, label: 'AI Chat' },
  { id: 'settings', icon: Settings2, label: 'Controls' },
];

function parseSentiment(text) {
  const m = text.match(/sentiment[^\d]*?(\d{1,3})/i) || text.match(/score[:\s]+(\d{1,3})/i);
  if (m) {
    const s = parseInt(m[1]);
    if (s >= 0 && s <= 100) return { score: s, label: s >= 60 ? 'Bullish' : s <= 40 ? 'Bearish' : 'Neutral' };
  }
  return null;
}

// ── Ticker card ──────────────────────────────────────────────────────────────
function TickerCard({ t, onSearch }) {
  return (
    <button
      onClick={() => onSearch(t.s)}
      className="card flex items-center gap-3 p-3 text-left active:scale-95 transition-all cursor-pointer"
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-[11px] font-black shrink-0"
        style={{ background: 'var(--action-gradient)' }}>
        {t.s.slice(0, 2)}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-black leading-tight text-[var(--text-main)] truncate">{t.s}</p>
        <p className="text-[10px] text-[var(--text-dim)] truncate opacity-60">{t.label}</p>
      </div>
      <span className={`text-[11px] font-black shrink-0 ${t.up ? 'text-emerald-500' : 'text-red-400'}`}>{t.d}</span>
    </button>
  );
}

// ── Stat tile ────────────────────────────────────────────────────────────────
function StatTile({ stat }) {
  return (
    <div className="card p-3 text-center cursor-default">
      <p className="text-label-sm mb-1">{stat.label}</p>
      <p className="text-[13px] font-black text-[var(--text-main)]">{stat.value}</p>
      <p className={`text-[10px] font-black mt-0.5 ${stat.up ? 'text-emerald-500' : 'text-red-400'}`}>{stat.change}</p>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('explore');
  const [searchQuery, setSearchQuery] = useState('');
  const [ticker, setTicker] = useState('');
  const [articles, setArticles] = useState([]);
  const [contextText, setContextText] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [sentiment, setSentiment] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const [modelProgress, setModelProgress] = useState({ progress: 0 });
  const [modelLoading, setModelLoading] = useState(false);
  const [error, setError] = useState('');
  const [chartRefreshKey, setChartRefreshKey] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('mp-theme');
    return ['light', 'dark', 'auto'].includes(saved) ? saved : 'dark';
  });
  const [accent, setAccent] = useState(() => localStorage.getItem('mp-accent') || 'lavender');

  const [globalSentiment, setGlobalSentiment] = useState({ score: 68, label: 'Bullish' });
  const [globalAnalysis, setGlobalAnalysis] = useState('Global markets are currently showing strong resilience in the technology cluster, with significant momentum shifts in AI infrastructure. Social dominance indicators confirm a radiant trend across primary risk assets.');
  const [globalArticles, setGlobalArticles] = useState([]);
  const [globalLoading, setGlobalLoading] = useState(false);

  useEffect(() => {
    const initGlobalView = async () => {
      setGlobalLoading(true);
      try {
        const { articles: arts, contextText: ctx } = await fetchAllSources('global market sentiment');
        setGlobalArticles(arts);
        if (!isEngineReady()) return;
        let fullText = '';
        await streamCompletion([
          { role: 'system', content: 'You are a global market strategist. Format: Sentiment Score: (0-100) | Verdict: Bullish/Neutral/Bearish | Analysis: (2-3 sentences).' },
          { role: 'user', content: `Summarize global vibe:\n\n${ctx}` }
        ], chunk => {
          fullText += chunk;
          setGlobalAnalysis(fullText);
          const parsed = parseSentiment(fullText);
          if (parsed) setGlobalSentiment(parsed);
        });
      } catch (err) {
        console.warn('Global fetch failed:', err);
      } finally {
        setGlobalLoading(false);
      }
    };
    if (engineReady) initGlobalView();
  }, [engineReady]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'auto') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', theme);
    }
    root.setAttribute('data-accent', accent);
    localStorage.setItem('mp-theme', theme);
    localStorage.setItem('mp-accent', accent);
  }, [theme, accent]);

  const startEngine = async () => {
    setHasStarted(true);
    setModelLoading(true);
    try {
      await initEngine(p => setModelProgress(p));
      setEngineReady(true);
      setTimeout(() => setShowWelcome(false), 600);
    } catch (e) {
      setError(`Engine error: ${e.message}`);
    } finally {
      setModelLoading(false);
    }
  };

  const handleSearch = async (qParam) => {
    const q = (typeof qParam === 'string' ? qParam : searchQuery).trim();
    if (!q) return;
    const query = q.toUpperCase();
    setSearchQuery(q);
    setTicker(query);
    setError('');
    setAnalysis('');
    setSentiment(null);
    setArticles([]);
    setFetchLoading(true);
    setActiveTab('explore');

    try {
      const { articles: arts, contextText: ctx } = await fetchAllSources(q);
      setArticles(arts);
      setContextText(ctx);
      setFetchLoading(false);

      if (arts.length === 0) {
        setError(`No recent data for "${query}". Try another ticker.`);
        return;
      }

      if (!isEngineReady()) {
        setModelLoading(true);
        await initEngine(p => setModelProgress(p));
        setEngineReady(true);
        setModelLoading(false);
      }

      setAnalysisLoading(true);
      let fullText = '';

      await streamCompletion([
        { role: 'system', content: 'You are a concise financial strategist. Format: Sentiment Score: (0-100) | Verdict: Bullish/Neutral/Bearish | Analysis: (2–3 sentences max).' },
        { role: 'user', content: `Analyse current sentiment for "${query}" using this news context:\n\n${ctx}` }
      ], chunk => {
        fullText += chunk;
        setAnalysis(fullText);

        // Only set sentiment if a value is actually parsed from text
        const currentSentiment = parseSentiment(fullText);
        if (currentSentiment) {
          setSentiment(currentSentiment);
        }
      });

      const parsed = parseSentiment(fullText) || { score: 50, label: 'Neutral' };
      setSentiment(parsed);
      await saveSentiment(query, parsed.score, parsed.label, fullText);
      setChartRefreshKey(x => x + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setFetchLoading(false);
      setAnalysisLoading(false);
    }
  };

  const isLoading = fetchLoading || analysisLoading;

  /* ── WELCOME SCREEN ──────────────────────────────────────────────────────── */
  if (showWelcome) return (
    <div className="min-h-screen bg-[var(--bg-main)] flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-[var(--primary)] opacity-[0.06] blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-[var(--tertiary)] opacity-[0.07] blur-[100px]" />
      </div>

      <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}
        className="z-10 flex flex-col items-center max-w-xs w-full">
        <div className="welcome-icon w-[72px] h-[72px] mb-6">
          <Leaf size={34} />
        </div>
        <h1 className="text-display-lg text-[var(--primary)] mb-2">Market Vibe</h1>
        <p className="text-[var(--text-dim)] text-sm font-medium mb-10 opacity-70">
          Real-time social sentiment, powered locally.
        </p>

        {!hasStarted ? (
          <button onClick={startEngine} className="btn-primary flex items-center gap-3 w-full justify-center">
            Launch AI <ArrowRight size={16} />
          </button>
        ) : (
          <div className="w-full flex flex-col items-center gap-3">
            <p className="text-label-sm flex items-center gap-2">
              <RefreshCw size={12} className="animate-spin text-[var(--primary)]" />
              Loading model…
            </p>
            <div className="w-full h-1.5 bg-[var(--bg-surface-low)] rounded-full overflow-hidden">
              <motion.div className="h-full rounded-full"
                style={{ background: 'var(--action-gradient)' }}
                initial={{ width: 0 }}
                animate={{ width: `${modelProgress.progress * 100}%` }}
                transition={{ ease: 'easeOut' }}
              />
            </div>
            <p className="text-[10px] text-[var(--text-dim)] opacity-40 font-medium">{Math.round((modelProgress.progress || 0) * 100)}%</p>
          </div>
        )}
      </motion.div>
    </div>
  );

  /* ── MAIN APP ────────────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen pb-36 text-[var(--text-main)] overflow-x-hidden transition-colors duration-300">

      {/* ── Sticky search header ── */}
      {/* Header removed as per request to focus on Discover Intelligence at top */}

      {/* ── Tab content ── */}
      <main className="max-w-xl mx-auto px-4 pt-5">
        <AnimatePresence mode="wait">

          {/* ═══ EXPLORE ═══════════════════════════════════════════════════ */}
          {activeTab === 'explore' && (
            <motion.div key="explore" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>

              {/* Empty state matches screenshot EXACTLY but without top header */}
              {!ticker && !isLoading && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-700 px-2 pb-24">
                  {/* Header removed as requested, Discover Intelligence is now the absolute top */}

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
                        onChange={e => setSearchQuery(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSearch()}
                      />
                      <button
                        onClick={() => handleSearch()}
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
                        onClick={() => handleSearch('BTC')}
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
                        onClick={() => handleSearch('ETH')}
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

                      {/* Bar Chart Mockup */}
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
                        onClick={() => handleSearch('NVDA')}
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
                        onClick={() => handleSearch('TSLA')}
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
              )}

              {/* Results state matches screenshot EXACTLY */}
              {(ticker || isLoading) && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700 px-2 pb-24">
                  {/* Header with Back Button */}
                  <div className="pt-2 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <button
                          onClick={() => setTicker('')}
                          className="w-10 h-10 rounded-full flex items-center justify-center bg-[var(--bg-surface-low)] hover:bg-[var(--overlay)] text-[var(--text-main)] transition-colors border border-[var(--text-main)]/5 active:scale-95"
                        >
                          <ChevronRight size={18} className="rotate-180" />
                        </button>
                        <h2 className="text-2xl font-black tracking-tight text-[var(--text-main)]">Quantum Signals</h2>
                      </div>
                      <p className="pl-1 text-[13px] text-[var(--text-dim)] font-medium">
                        Real-time cross-platform synthesis for <span className="text-[var(--primary)] font-bold">"{ticker || '…'}"</span>
                      </p>
                    </div>
                  </div>

                  {/* Processing Status - only visible while loading */}
                  <AnimatePresence>
                    {(isLoading || fetchLoading || analysisLoading) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="relative h-12 bg-[var(--primary)]/10 rounded-full flex items-center px-6 gap-3 border border-[var(--primary)]/10 shadow-inner overflow-hidden mb-8">
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-transparent via-[var(--primary)]/10 to-transparent w-full"
                            animate={{ x: ['-100%', '100%'] }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                          />
                          <div className="relative z-10 flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                              <Zap size={14} className="text-[var(--primary)]" />
                              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--primary)]">
                                PROCESSING: 4.2 GB/S
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <div className="w-1 h-1 rounded-full bg-[var(--primary)] animate-pulse" />
                              <div className="w-1 h-1 rounded-full bg-[var(--primary)] animate-pulse delay-75" />
                              <div className="w-1 h-1 rounded-full bg-[var(--primary)] animate-pulse delay-150" />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Signal Sources */}
                  <section>
                    <h3 className="text-[10px] font-black tracking-[0.2em] text-[var(--text-dim)] uppercase mb-4 px-1 opacity-40">Signal Sources</h3>
                    <div className="bg-[var(--bg-surface-lowest)] rounded-[2.5rem] p-5 border border-[var(--text-main)]/5 shadow-sm space-y-4">
                      {['Reddit Alpha', 'Hacker News', 'Global News'].map((source, i) => (
                        <div key={source} className="flex items-center justify-between px-2">
                          <div className="flex items-center gap-4">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px]
                                ${i === 0 ? 'bg-orange-500' : i === 1 ? 'bg-[#f59e0b]' : 'bg-[#0d9488]'}`}>
                              {i === 0 ? <MessageSquare size={14} /> : i === 1 ? <TrendingUp size={14} /> : <Globe size={14} />}
                            </div>
                            <span className="text-[13px] font-bold text-[var(--text-main)]">{source}</span>
                          </div>
                          <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center">
                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <div className="bg-[var(--primary)] rounded-[2.25rem] p-4 text-white shadow-lg relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-12 -mt-12 blur-3xl" />

                      <div className="flex items-center justify-between mb-1">
                        <div className="space-y-0">
                          <h4 className="text-[9px] font-black uppercase tracking-[0.2em] opacity-60">Market Pulse</h4>
                          <h3 className="text-lg font-bold tracking-tight">Synthesized Sentiment</h3>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="px-2.5 py-0.5 bg-white/20 backdrop-blur-md rounded-lg text-[8px] font-black uppercase tracking-wider border border-white/10">
                            {sentiment?.label || 'NEUTRAL'}
                          </span>
                          <span className="text-[10px] font-black opacity-40 mt-1 uppercase tracking-tighter">{sentiment?.score ?? '50'}/100</span>
                        </div>
                      </div>

                      <div className="flex flex-col items-center py-0">
                        <div className="scale-[1.0] origin-bottom relative">
                          {(fetchLoading && !sentiment) ? <SkeletonGauge /> : <SentimentGauge score={sentiment?.score} label={sentiment?.label} />}
                        </div>
                      </div>

                      <div className="mt-2 flex items-center justify-between opacity-80 border-t border-white/5 pt-3">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span className="text-[10px] font-bold">Confidence Signal</span>
                        </div>
                        <span className="text-lg font-black">{sentiment?.score || '50'}%</span>
                      </div>
                    </div>
                  </section>

                  {/* AI Analysis Summary */}
                  <AnimatePresence>
                    {(analysis || analysisLoading) && (
                      <motion.section
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-2"
                      >
                        <div className="flex items-center gap-2 mb-3 px-1">
                          <h3 className="text-[10px] font-black tracking-[0.2em] text-[var(--text-dim)] uppercase opacity-40">Intelligence Synthesis</h3>
                          {analysisLoading && (
                            <div className="flex items-center gap-1">
                              <div className="w-1 h-1 rounded-full bg-[var(--primary)] animate-bounce" style={{ animationDelay: '0ms' }} />
                              <div className="w-1 h-1 rounded-full bg-[var(--primary)] animate-bounce" style={{ animationDelay: '150ms' }} />
                              <div className="w-1 h-1 rounded-full bg-[var(--primary)] animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                          )}
                        </div>
                        <div className="bg-[var(--bg-surface-lowest)] rounded-[2.5rem] p-6 border border-[var(--text-main)]/5 shadow-lg relative overflow-hidden">
                          <div className="absolute top-0 left-0 w-1 h-full bg-[var(--primary)] opacity-40" />
                          <p className="text-[14px] leading-relaxed text-[var(--text-main)] font-medium whitespace-pre-wrap">
                            {analysis || "Synthesizing cross-platform intelligence clusters..."}
                            {analysisLoading && <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.8 }} className="inline-block w-1.5 h-4 bg-[var(--primary)] ml-1 align-middle" />}
                          </p>
                        </div>
                      </motion.section>
                    )}
                  </AnimatePresence>

                  {/* Signal Stream (News) */}
                  <section>
                    <NewsFeed articles={articles} loading={fetchLoading} />
                  </section>

                  {/* Floating Action Button - Quick Refresh */}
                  <div className="fixed bottom-24 right-6 z-50">
                    <button
                      onClick={() => handleSearch()}
                      title="New Analysis"
                      className="w-16 h-16 rounded-full bg-[#cc3300] text-white shadow-2xl flex items-center justify-center active:scale-90 transition-transform shadow-[#cc3300]/40 border-4 border-white/10"
                    >
                      <Zap size={28} fill="white" className={fetchLoading ? "animate-pulse" : ""} />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* ═══ INSIGHTS ══════════════════════════════════════════════════ */}
          {activeTab === 'insights' && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full"
            >
              <Suspense fallback={<SkeletonText lines={8} />}>
                <AnalysisTab
                  ticker=""
                  sentiment={globalSentiment}
                  analysis={globalAnalysis}
                  articles={globalArticles}
                  refreshKey={0}
                />
              </Suspense>
            </motion.div>
          )}

          {/* ═══ AI CHAT ════════════════════════════════════════════════════ */}
          {activeTab === 'chat' && (
            <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-1">
              <Suspense fallback={<SkeletonText lines={5} />}>
                <AIChat engineReady={engineReady} />
              </Suspense>
            </motion.div>
          )}

          {/* ═══ SETTINGS ══════════════════════════════════════════════════ */}
          {activeTab === 'settings' && (
            <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Settings
                currentTheme={theme}
                onThemeChange={setTheme}
                currentAccent={accent}
                onAccentChange={setAccent}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* ── Chromatic Bottom Nav ── */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[min(92vw,400px)] h-20 bg-[var(--nav-bg)] backdrop-blur-3xl rounded-[2.5rem] border border-[var(--glass-border)] px-6 flex items-center justify-between z-50 shadow-2xl">
        {[
          { id: 'explore', icon: Compass, label: 'EXPLORE' },
          { id: 'insights', icon: Activity, label: 'ANALYSIS' },
          { id: 'chat', icon: MessageSquare, label: 'AI CHAT' },
          { id: 'settings', icon: Settings2, label: 'CONTROLS' },
        ].map(item => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
              }}
              className={`flex flex-col items-center gap-1 transition-all duration-300 ${active ? 'text-[var(--text-main)]' : 'text-[var(--text-dim)]/40'}`}
            >
              <div className={`relative w-12 h-10 flex items-center justify-center transition-all ${active ? 'text-[var(--primary)] scale-110' : 'hover:text-[var(--text-main)]/60'}`}>
                {active && (
                  <motion.div
                    layoutId="nav-bg"
                    className="absolute inset-0 bg-[var(--primary)]/10 blur-xl rounded-full"
                  />
                )}
                <item.icon size={20} strokeWidth={active ? 2.5 : 1.5} />
              </div>
              <span className={`text-[8px] font-black tracking-[0.2em] ${active ? 'opacity-100' : 'opacity-40'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
