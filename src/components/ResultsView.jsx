import { memo } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Zap, MessageSquare, TrendingUp, Globe } from 'lucide-react';
import { SentimentGauge } from './SentimentGauge';
import { NewsFeed } from './NewsFeed';
import { SkeletonGauge } from './SkeletonLoaders';

export function ResultsView({ 
  ticker, 
  isLoading, 
  fetchLoading, 
  analysisLoading, 
  sentiment, 
  analysis, 
  articles, 
  onBack, 
  onRefresh 
}) {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700 px-2 pb-24">
      {/* Header with Back Button */}
      <div className="pt-2 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <button
              onClick={onBack}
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
                animate={{ x: ['-100%', '100%'] }} 
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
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

      {/* Sentiment Gauge Section */}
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
              <span className="text-[10px] font-black opacity-40 mt-1 uppercase tracking-tighter">
                {sentiment?.score ?? '50'}/100
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center py-0">
            <div className="scale-[1.0] origin-bottom relative">
              {(fetchLoading && !sentiment) ? (
                <SkeletonGauge />
              ) : (
                <SentimentGauge score={sentiment?.score} label={sentiment?.label} />
              )}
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
                {analysisLoading && (
                  <motion.span 
                    animate={{ opacity: [1, 0] }} 
                    transition={{ repeat: Infinity, duration: 0.8 }} 
                    className="inline-block w-1.5 h-4 bg-[var(--primary)] ml-1 align-middle" 
                  />
                )}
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
          onClick={onRefresh}
          title="New Analysis"
          className="w-16 h-16 rounded-full bg-[#cc3300] text-white shadow-2xl flex items-center justify-center active:scale-90 transition-transform shadow-[#cc3300]/40 border-4 border-white/10"
        >
          <Zap size={28} fill="white" className={fetchLoading ? "animate-pulse" : ""} />
        </button>
      </div>
    </div>
  );
}

export default memo(ResultsView);
