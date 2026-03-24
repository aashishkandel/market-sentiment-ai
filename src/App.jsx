import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  MessageSquare,
  TrendingUp,
  Settings,
  Cpu,
  Globe,
  Zap,
  BarChart2,
  BookOpen,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

import { SearchBar } from './components/SearchBar';
import { SentimentGauge } from './components/SentimentGauge';
import { NewsFeed } from './components/NewsFeed';
import { ModelLoader } from './components/ModelLoader';
import { SkeletonGauge, SkeletonText } from './components/SkeletonLoaders';

const AIChat = lazy(() => import('./components/AIChat').then(module => ({ default: module.AIChat })));
const TrendChart = lazy(() => import('./components/TrendChart').then(module => ({ default: module.TrendChart })));

import { fetchAllSources } from './utils/fetcher';
import { initEngine, streamCompletion, isEngineReady, MODEL_NAME } from './utils/engine';
import { saveSentiment } from './utils/storage';

// ─── Sentiment parser ────────────────────────────────────────────────
function parseSentiment(text) {
  const lower = text.toLowerCase();
  // Look for explicit score
  const scoreMatch = text.match(/sentiment[^\d]*?(\d{1,3})\s*(?:\/\s*100|out of|score)/i)
    || text.match(/score[:\s]+(\d{1,3})/i)
    || text.match(/(\d{1,3})\/100/i);
  if (scoreMatch) {
    const score = parseInt(scoreMatch[1]);
    if (score >= 0 && score <= 100) {
      return { score, label: score >= 60 ? 'Bullish' : score <= 40 ? 'Bearish' : 'Neutral' };
    }
  }
  // Keyword fallback
  const bullishWords = ['bullish', 'positive', 'optimistic', 'upward', 'rally', 'surge', 'strong buy'];
  const bearishWords = ['bearish', 'negative', 'pessimistic', 'downward', 'sell-off', 'crash', 'weak'];
  const bullCount = bullishWords.filter((w) => lower.includes(w)).length;
  const bearCount = bearishWords.filter((w) => lower.includes(w)).length;
  if (bullCount > bearCount) return { score: 62 + bullCount * 4, label: 'Bullish' };
  if (bearCount > bullCount) return { score: 38 - bearCount * 4, label: 'Bearish' };
  return { score: 50, label: 'Neutral' };
}

// ─── Prompt builder ──────────────────────────────────────────────────
function buildPrompt(ticker, contextText) {
  return [
    {
      role: 'system',
      content: `You are an expert financial analyst AI. Analyze market sentiment for "${ticker}" based on the news/discussion data provided. 
Structure your response as:
1. A sentiment score (0-100, where 0=extremely bearish, 100=extremely bullish). Always include it as "Score: XX/100".
2. A 2-3 sentence summary of the overall sentiment.
3. Key bullish catalysts (if any).
4. Key bearish risks (if any).
5. Bottom line: Overall sentiment label (Bullish / Neutral / Bearish) and brief rationale.
Be concise, precise, and data-driven.`,
    },
    {
      role: 'user',
      content: `Analyze sentiment for ${ticker}:\n\n${contextText}`,
    },
  ];
}

// ─── Nav items ───────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'chat', icon: MessageSquare, label: 'AI Chat' },
  { id: 'trends', icon: TrendingUp, label: 'Trends' },
];

// ─── Main App ────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [ticker, setTicker] = useState('');
  const [articles, setArticles] = useState([]);
  const [contextText, setContextText] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [sentiment, setSentiment] = useState(null); // { score, label }
  const [fetchLoading, setFetchLoading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const [modelProgress, setModelProgress] = useState({ progress: 0, text: '' });
  const [modelLoading, setModelLoading] = useState(false);
  const [error, setError] = useState('');
  const [chartRefreshKey, setChartRefreshKey] = useState(0);
  const analysisRef = useRef(null);

  // ── Load WebLLM on mount ─────────────────────────────────────────
  useEffect(() => {
    if (window.isSecureContext === false && window.location.hostname !== 'localhost') {
      setError('WebGPU and other modern APIs require a Secure Context (HTTPS) to work correctly. Mobile Safari will not enable WebGPU over plain HTTP.');
      return;
    }
    setModelLoading(true);
    initEngine((prog) => {
      setModelProgress(prog);
    })
      .then(() => {
        setEngineReady(true);
        setModelLoading(false);
      })
      .catch((e) => {
        console.error('Engine init failed:', e);
        setModelLoading(false);
        setError(`AI Engine error: ${e.message || 'Unknown error'}. Make sure your browser supports WebGPU.`);
      });
  }, []);

  // ── Search handler ───────────────────────────────────────────────
  const handleSearch = useCallback(async (query) => {
    setTicker(query);
    setError('');
    setAnalysis('');
    setSentiment(null);
    setArticles([]);
    setContextText('');
    setFetchLoading(true);

    try {
      const { articles: arts, contextText: ctx } = await fetchAllSources(query);
      setArticles(arts);
      setContextText(ctx);
      setFetchLoading(false);

      if (arts.length === 0) {
        setError(`No news found for "${query}". Try a different search.`);
        return;
      }

      // AI analysis - auto recovery
      if (!isEngineReady()) {
        setModelLoading(true);
        try {
          await initEngine((prog) => setModelProgress(prog));
          setModelLoading(false);
        } catch (e) {
          setModelLoading(false);
          setError(`Could not recover AI Engine: ${e.message}`);
          return;
        }
      }

      setAnalysisLoading(true);
      setActiveTab('dashboard');

      let fullText = '';
      const messages = buildPrompt(query, ctx);

      await streamCompletion(messages, (chunk) => {
        fullText += chunk;
        setAnalysis(fullText);
        // Auto-scroll to analysis
        analysisRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });

      const parsed = parseSentiment(fullText);
      setSentiment(parsed);

      // Save to history
      await saveSentiment(query, Math.max(0, Math.min(100, parsed.score)), parsed.label, fullText);
      setChartRefreshKey((k) => k + 1);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setFetchLoading(false);
      setAnalysisLoading(false);
    }
  }, []);

  const isLoading = fetchLoading || analysisLoading;

  // ─── Render ──────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 relative overflow-x-hidden">
      {/* ── Background gradient orbs ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-sky-600/8 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-80 h-80 bg-violet-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-emerald-600/6 rounded-full blur-3xl" />
      </div>

      {/* ── Header ── */}
      <header className="sticky top-0 z-30 w-full border-b border-white/5 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-violet-500 flex items-center justify-center">
              <BarChart2 size={15} className="text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight hidden sm:block">
              <span className="gradient-text">Local</span> Market Sentiment
            </span>
          </div>

          {/* Nav — desktop */}
          <nav className="hidden md:flex items-center gap-1 ml-4">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeTab === item.id
                    ? 'bg-white/10 text-slate-100'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                }`}
              >
                <item.icon size={13} />
                {item.label}
              </button>
            ))}
          </nav>

          {/* Search */}
          <div className="flex-1 ml-2 max-w-xl">
            <SearchBar onSearch={handleSearch} loading={isLoading} currentTicker={ticker} />
          </div>

          {/* Engine status */}
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <div className={`w-1.5 h-1.5 rounded-full ${engineReady ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
            <span className="text-xs text-slate-500">
              {engineReady ? 'AI Ready' : 'Loading AI…'}
            </span>
            <Cpu size={13} className="text-slate-600" />
          </div>
        </div>
      </header>

      {/* ── Model loader ── */}
      <AnimatePresence>
        {modelLoading && (
          <ModelLoader
            visible={modelLoading}
            progress={modelProgress.progress}
            text={modelProgress.text}
          />
        )}
      </AnimatePresence>

      {/* ── Main content ── */}
      <main className="max-w-7xl mx-auto px-4 py-6 pb-24 md:pb-8">
        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              className="mb-5 flex items-start gap-3 p-4 rounded-xl border border-rose-500/20 bg-rose-500/8 text-sm text-rose-300"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-400" />
              <span>{error}</span>
              <button onClick={() => setError('')} className="ml-auto text-rose-500 hover:text-rose-300">✕</button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ──────── DASHBOARD TAB ──────── */}
        {activeTab === 'dashboard' && (
          <div className="space-y-5">
            {/* Hero: Gauge + Analysis */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Gauge card */}
              <div className="glass-card p-6 flex flex-col items-center justify-center md:col-span-1">
                <div className="flex items-center gap-2 w-full mb-4">
                  <Zap size={13} className="text-amber-400" />
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sentiment Gauge</span>
                  {ticker && <span className="ml-auto font-mono text-xs font-bold text-sky-400">{ticker}</span>}
                </div>
                {fetchLoading ? (
                  <SkeletonGauge />
                ) : sentiment ? (
                  <SentimentGauge score={sentiment.score} label={sentiment.label} />
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <div className="w-32 h-32 rounded-full border-4 border-dashed border-slate-700 flex items-center justify-center mb-4">
                      <BarChart2 size={32} className="text-slate-700" />
                    </div>
                    <p className="text-xs text-slate-600">Search a ticker to see the sentiment gauge</p>
                  </div>
                )}
              </div>

              {/* AI Analysis card */}
              <div className="glass-card p-6 md:col-span-2 flex flex-col" ref={analysisRef}>
                <div className="flex items-center gap-2 mb-4">
                  <Cpu size={13} className="text-sky-400" />
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">AI Analysis</span>
                  {ticker && (
                    <span className="badge badge-neutral ml-auto">{ticker}</span>
                  )}
                  {sentiment && (
                    <span
                      className={`badge ${
                        sentiment.label === 'Bullish'
                          ? 'badge-bullish'
                          : sentiment.label === 'Bearish'
                          ? 'badge-bearish'
                          : 'badge-neutral'
                      }`}
                    >
                      {sentiment.label}
                    </span>
                  )}
                </div>

                {analysisLoading && !analysis ? (
                  <SkeletonText lines={6} />
                ) : analysis ? (
                  <div
                    className={`text-sm text-slate-300 leading-relaxed whitespace-pre-wrap flex-1 overflow-y-auto max-h-[360px] font-mono ${
                      analysisLoading ? 'typing-cursor' : ''
                    }`}
                  >
                    {analysis}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center flex-1 py-8 text-center">
                    <Globe size={28} className="text-slate-700 mb-3" />
                    <p className="text-sm text-slate-600 max-w-xs">
                      Enter a ticker or keyword above to fetch real-time market data and run local AI analysis.
                    </p>
                    <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                      {['Reddit WSB', 'Hacker News', 'Google News'].map((s) => (
                        <div key={s} className="px-2 py-1.5 rounded-lg bg-white/3 border border-white/5 text-slate-600">
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* News Feed */}
            <div className="glass-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen size={13} className="text-violet-400" />
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">News & Discussions</span>
                {articles.length > 0 && (
                  <span className="ml-auto text-xs text-slate-600">{articles.length} sources</span>
                )}
              </div>
              <NewsFeed articles={articles} loading={fetchLoading} />
            </div>

            {/* Bottom row: Trend + Quick stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Trend chart */}
              <div className="glass-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp size={13} className="text-emerald-400" />
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sentiment Trend</span>
                  {ticker && <span className="ml-auto font-mono text-xs text-emerald-400">{ticker}</span>}
                </div>
                <Suspense fallback={<div className="h-40 bg-white/5 animate-pulse rounded-xl" />}>
                  <TrendChart ticker={ticker} refreshKey={chartRefreshKey} />
                </Suspense>
              </div>

              {/* Stats card */}
              <div className="glass-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 size={13} className="text-sky-400" />
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Analysis Info</span>
                </div>
                <div className="space-y-3">
                  {[
                    { label: 'Data Sources', value: articles.length > 0 ? `${articles.length} articles` : '—' },
                    {
                      label: 'Reddit WSB',
                      value: `${articles.filter((a) => a.source === 'Reddit WSB').length} posts`,
                    },
                    {
                      label: 'Hacker News',
                      value: `${articles.filter((a) => a.source === 'Hacker News').length} stories`,
                    },
                    {
                      label: 'Google News',
                      value: `${articles.filter((a) => a.source === 'Google News').length} articles`,
                    },
                    {
                      label: 'AI Model',
                      value: `${MODEL_NAME} · Local WebGPU`,
                    },
                    {
                      label: 'Privacy',
                      value: '100% on-device',
                    },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between py-1.5 border-b border-white/4">
                      <span className="text-xs text-slate-500">{row.label}</span>
                      <span className="text-xs font-semibold text-slate-300">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ──────── CHAT TAB ──────── */}
        {activeTab === 'chat' && (
          <div className="max-w-2xl mx-auto">
            <div className="glass-card p-6 min-h-[580px] flex flex-col">
              <Suspense fallback={<div className="flex-1 flex items-center justify-center text-slate-500 text-sm">Loading AI Chat...</div>}>
                <AIChat contextText={contextText} ticker={ticker} engineReady={engineReady} />
              </Suspense>
            </div>
          </div>
        )}

        {/* ──────── TRENDS TAB ──────── */}
        {activeTab === 'trends' && (
          <div className="space-y-5">
            <div className="glass-card p-6">
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp size={13} className="text-emerald-400" />
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sentiment Trend</span>
                {ticker && <span className="ml-auto font-mono text-sm font-bold text-emerald-400">{ticker}</span>}
              </div>
              {ticker ? (
                <Suspense fallback={<div className="h-64 bg-white/5 animate-pulse rounded-xl" />}>
                  <TrendChart ticker={ticker} refreshKey={chartRefreshKey} />
                </Suspense>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <TrendingUp size={36} className="text-slate-700 mb-3" />
                  <p className="text-sm text-slate-600">Search and analyze a ticker first to see its trend.</p>
                </div>
              )}
            </div>
            {ticker && (
              <div className="glass-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <RefreshCw size={13} className="text-sky-400" />
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Re-Analyze</span>
                </div>
                <p className="text-sm text-slate-500 mb-4">Run a fresh analysis to update the trend.</p>
                <button
                  onClick={() => handleSearch(ticker)}
                  disabled={isLoading}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 text-white text-sm font-semibold disabled:opacity-40 hover:opacity-90 transition-opacity flex items-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" /> Analyzing…
                    </>
                  ) : (
                    <>
                      <RefreshCw size={14} /> Re-analyze {ticker}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ── Mobile bottom nav ── */}
      <nav className="bottom-nav md:hidden flex items-center justify-around py-2">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl transition-colors ${
              activeTab === item.id ? 'text-sky-400' : 'text-slate-600 hover:text-slate-400'
            }`}
          >
            <item.icon size={20} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
