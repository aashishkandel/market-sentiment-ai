import { useState, useEffect, Suspense, lazy, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';

// Components
import { Settings } from './components/Settings';
import { SkeletonText } from './components/SkeletonLoaders';
import WelcomeScreen from './components/WelcomeScreen';
import HomeView from './components/HomeView';
import ResultsView from './components/ResultsView';
import BottomNav from './components/BottomNav';

// Utils
import { fetchAllSources } from './utils/fetcher';
import { initEngine, streamCompletion, isEngineReady } from './utils/engine';
import { saveSentiment } from './utils/storage';
import { parseSentiment } from './utils/sentiment';

// Lazy Loaded Components
const AIChat = lazy(() => import('./components/AIChat').then(m => ({ default: m.AIChat })));
const AnalysisTab = lazy(() => import('./components/AnalysisTab').then(m => ({ default: m.AnalysisTab })));

export default function App() {
  const [activeTab, setActiveTab] = useState('explore');
  const [searchQuery, setSearchQuery] = useState('');
  const [ticker, setTicker] = useState('');
  const [articles, setArticles] = useState([]);

  const [analysis, setAnalysis] = useState('');
  const [sentiment, setSentiment] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const [modelProgress, setModelProgress] = useState({ progress: 0 });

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


  // Initialize Global Market Sentiment
  useEffect(() => {
    const initGlobalView = async () => {
      if (!engineReady) return;
      // setGlobalLoading(true);
      try {
        const { articles: arts, contextText: ctx } = await fetchAllSources('global market sentiment');
        setGlobalArticles(arts);
        
        let fullText = '';
        await streamCompletion([
          { role: 'system', content: 'You are an elite quantitative global market strategist. Analyze the provided news context and determine the macroeconomic sentiment. Ignore irrelevant noise.\nFormat EXACTLY as:\nSentiment Score: [0-100]\nVerdict: [Bullish/Neutral/Bearish]\nAnalysis: [2-3 sentences of sharp, data-driven macroeconomic insight].' },
          { role: 'user', content: `Summarize the global market vibe strictly based on the following data:\n\n${ctx}` }
        ], chunk => {
          fullText += chunk;
          setGlobalAnalysis(fullText);
          const parsed = parseSentiment(fullText);
          if (parsed) setGlobalSentiment(parsed);
        });
      } catch (err) {
        console.warn('Global fetch failed:', err);
      } finally {
      // setGlobalLoading(false);
      }
    };
    initGlobalView();
  }, [engineReady]);

  // Theme Sync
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
    // setModelLoading(true);
    try {
      await initEngine(p => setModelProgress(p));
      setEngineReady(true);
      setTimeout(() => setShowWelcome(false), 600);
    } catch (e) {
      console.error(`Engine error: ${e.message}`);
    } finally {
    // setModelLoading(false);
    }
  };

  const handleSearch = useCallback(async (qParam) => {
    const q = (typeof qParam === 'string' ? qParam : searchQuery).trim();
    if (!q) return;
    const query = q.toUpperCase();
    
    setSearchQuery(q);
    setTicker(query);
    // setError('');
    setAnalysis('');
    setSentiment(null);
    setArticles([]);
    setFetchLoading(true);
    setActiveTab('explore');

    try {
      const { articles: arts, contextText: ctx } = await fetchAllSources(q);
      setArticles(arts);
      // setContextText(ctx);
      setFetchLoading(false);

      if (arts.length === 0) {
        console.warn(`No recent data for "${query}". Try another ticker.`);
        return;
      }

      if (!isEngineReady()) {
        // setModelLoading(true);
        await initEngine(p => setModelProgress(p));
        setEngineReady(true);
        // setModelLoading(false);
      }

      setAnalysisLoading(true);
      let fullText = '';

      await streamCompletion([
        { role: 'system', content: 'You are a highly accurate financial sentiment analyst. Analyze the provided news context for the requested asset. Do not hallucinate. If context is empty/irrelevant, output Neutral.\nFormat EXACTLY as:\nSentiment Score: [0-100]\nVerdict: [Bullish/Neutral/Bearish]\nAnalysis: [2-3 sentences of sharp, evidence-based insight].' },
        { role: 'user', content: `Analyze the current sentiment for "${query}" strictly using this news context:\n\n${ctx}` }
      ], chunk => {
        fullText += chunk;
        setAnalysis(fullText);
        const currentSentiment = parseSentiment(fullText);
        if (currentSentiment) setSentiment(currentSentiment);
      });

      const parsed = parseSentiment(fullText) || { score: 50, label: 'Neutral' };
      setSentiment(parsed);
      await saveSentiment(query, parsed.score, parsed.label, fullText);
      setChartRefreshKey(x => x + 1);
    } catch (err) {
      console.error(err.message);
    } finally {
      setFetchLoading(false);
      setAnalysisLoading(false);
    }
  }, [searchQuery]);

  const isLoading = fetchLoading || analysisLoading;

  if (showWelcome) {
    return (
      <WelcomeScreen 
        hasStarted={hasStarted} 
        modelProgress={modelProgress} 
        onStart={startEngine} 
      />
    );
  }

  return (
    <div className="min-h-screen pb-36 text-[var(--text-main)] overflow-x-hidden transition-colors duration-300">
      <main className="w-full max-w-xl md:max-w-3xl lg:max-w-4xl mx-auto px-4 pt-5 md:pt-10 transition-all duration-500">
        <AnimatePresence mode="wait">
          {/* EXPLORE TAB */}
          {activeTab === 'explore' && (
            <Suspense fallback={<SkeletonText lines={10} />}>
              {!ticker && !isLoading ? (
                <HomeView 
                  key="home"
                  searchQuery={searchQuery} 
                  setSearchQuery={setSearchQuery} 
                  onSearch={handleSearch} 
                />
              ) : (
                <ResultsView 
                  key="results"
                  ticker={ticker}
                  isLoading={isLoading}
                  fetchLoading={fetchLoading}
                  analysisLoading={analysisLoading}
                  sentiment={sentiment}
                  analysis={analysis}
                  articles={articles}
                  onBack={() => setTicker('')}
                  onRefresh={() => handleSearch()}
                />
              )}
            </Suspense>
          )}

          {/* ANALYSIS TAB */}
          {activeTab === 'insights' && (
            <Suspense fallback={<SkeletonText lines={8} />}>
              <AnalysisTab
                ticker=""
                sentiment={globalSentiment}
                analysis={globalAnalysis}
                articles={globalArticles}
                refreshKey={chartRefreshKey}
              />
            </Suspense>
          )}

          {/* AI CHAT TAB */}
          {activeTab === 'chat' && (
            <Suspense fallback={<SkeletonText lines={5} />}>
              <AIChat engineReady={engineReady} />
            </Suspense>
          )}

          {/* CONTROLS TAB */}
          {activeTab === 'settings' && (
            <Settings
              currentTheme={theme}
              onThemeChange={setTheme}
              currentAccent={accent}
              onAccentChange={setAccent}
            />
          )}
        </AnimatePresence>
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
