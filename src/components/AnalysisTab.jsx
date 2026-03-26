import React from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Heart,
  Zap,
  TrendingUp,
  Rocket,
  MessageSquare,
  ChevronRight,
  BarChart3,
  ArrowUpRight
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from 'recharts';
import { TrendChart } from './TrendChart';
import { SentimentGauge } from './SentimentGauge';

const CHART_DATA = [
  { name: 'OCT 01', value: 30 },
  { name: 'OCT 05', value: 25 },
  { name: 'OCT 10', value: 45 },
  { name: 'OCT 15', value: 35 },
  { name: 'OCT 20', value: 55 },
  { name: 'OCT 25', value: 40 },
  { name: 'TODAY', value: 84 },
];


export const AnalysisTab = ({ ticker, sentiment, analysis, articles, refreshKey }) => {
  const displayTicker = ticker || "Curated Market";
  const displayScore = sentiment?.score ?? 50;
  const displayLabel = sentiment?.label || "Neutral";
  const displayTitle = sentiment?.label === 'Bullish' ? "Strong Bull" :
    sentiment?.label === 'Bearish' ? "Extreme Bear" :
      ticker ? `${sentiment?.label || 'Neutral'} Trend` : "Market Pulse";

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] pb-32 relative overflow-hidden transition-colors duration-400">
      {/* Background Glows */}
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-[var(--primary)] opacity-[0.08] blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-[var(--tertiary)] opacity-[0.04] blur-[120px] pointer-events-none" />



      {/* Hero Section */}
      <section className="flex flex-col items-center pt-8 px-2 text-center">
        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--text-dim)] opacity-50 mb-2">
          {ticker ? `${ticker} Market Vibe` : "Current Market Vibe"}
        </p>
        <h2 className="text-5xl font-bold tracking-tight mb-4 text-[var(--text-main)]">
          {displayTitle}
        </h2>

        <div className="py-4">
          <SentimentGauge score={displayScore} label={displayLabel} size={220} />
        </div>
      </section>

      {/* Intelligence Summary */}
      <section className="px-2 mt-4">
        <div className="bg-[var(--primary)]/10 backdrop-blur-sm rounded-[2.5rem] p-6 border border-[var(--primary)]/20 relative overflow-hidden text-center">
          <div className="flex flex-col items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-[var(--primary)]/10 flex items-center justify-center mb-1">
              <Zap size={20} className="text-[var(--primary)]" />
            </div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--primary)]">Global Signal Synthesis</h3>
          </div>
          <p className="text-[14px] leading-relaxed text-[var(--text-main)] font-medium max-w-[280px] mx-auto opacity-80">
            {analysis || "Markets are currently showing high-frequency chromatic resonance in the tech clusters. Social dominance indicators suggest a radiant momentum shift across primary risk assets."}
          </p>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 gap-4 px-2 mt-8">
        <div className="bg-[var(--bg-surface-low)]/40 backdrop-blur-sm rounded-[2.5rem] p-6 border border-[var(--text-main)]/10">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-dim)] opacity-60 leading-tight">
              Social<br />Dominance
            </span>
            <Heart size={18} className="text-[var(--primary)] opacity-80" />
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold tracking-tight text-[var(--primary)]">
              62.4%
            </p>
            <p className="text-[10px] font-bold text-[var(--primary)] opacity-60 uppercase tracking-widest">
              +12% vs last week
            </p>
          </div>
        </div>

        <div className="bg-[var(--bg-surface-low)]/40 backdrop-blur-sm rounded-[2.5rem] p-6 border border-[var(--text-main)]/10">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-dim)] opacity-60 leading-tight">
              Pulse<br />Intensity
            </span>
            <Zap size={18} className="text-[var(--accent)] opacity-80" />
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold tracking-tight text-[var(--text-main)]">
              High
            </p>
            <p className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-widest">
              Elevated social chatter
            </p>
          </div>
        </div>
      </section>

      {/* Historical Trend */}
      <section className="px-2 mt-6">
        <div className="bg-[var(--bg-surface-low)]/40 backdrop-blur-sm rounded-[2.5rem] p-6 border border-[var(--text-main)]/10 relative overflow-hidden">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-bold tracking-tight mb-1 text-[var(--text-main)]">Historical Trend</h3>
              <p className="text-xs text-[var(--text-dim)] font-medium tracking-tight opacity-60">Sentiment trajectory (30 Days)</p>
            </div>
            <div className="flex gap-1 items-end pt-1">
              {[0.4, 0.7, 0.5, 0.9, 0.6].map((o, i) => (
                <div key={i} className="w-1.5 bg-[var(--primary)] opacity-40 rounded-full" style={{ height: 16 + i * 4 }} />
              ))}
            </div>
          </div>

          <div className="h-44 w-full">
            {ticker ? (
              <TrendChart ticker={ticker} refreshKey={refreshKey} />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={CHART_DATA}>
                  <defs>
                    <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="name"
                    hide={true}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="var(--primary)"
                    strokeWidth={4}
                    fillOpacity={1}
                    fill="url(#trendGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="flex justify-between items-center text-[10px] font-black text-[var(--text-dim)] tracking-widest uppercase mt-2 px-2 opacity-40">
            <span>Oct 01</span>
            <span>Oct 15</span>
            <span>Today</span>
          </div>
        </div>
      </section>

      {/* Top Signals */}
      <section className="px-2 mt-10 relative z-10">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold tracking-tight text-[var(--text-main)]">Top Signals</h3>
          <button className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-[var(--primary)] hover:opacity-80 transition-opacity">
            See All <ChevronRight size={14} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="bg-[var(--bg-surface-low)]/40 backdrop-blur-md rounded-[2.5rem] p-5 flex items-center gap-4 border border-[var(--text-main)]/10 hover:border-[var(--text-main)]/20 transition-all cursor-pointer">
            <div className="w-12 h-12 rounded-full bg-[var(--primary)]/10 flex items-center justify-center border border-[var(--primary)]/10">
              <Rocket size={20} className="text-[var(--primary)]" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-[15px] mb-0.5 tracking-tight text-[var(--text-main)]">Whale Accumulation</h4>
              <p className="text-[11px] text-[var(--text-dim)] truncate pr-4 font-medium opacity-60">Major wallet movements detected ...</p>
            </div>
            <div className="text-right">
              <p className="text-[var(--accent)] font-bold text-[15px] tracking-tight">+4.2%</p>
              <p className="text-[9px] font-black text-[var(--text-dim)] uppercase tracking-widest mt-0.5 opacity-40">2m ago</p>
            </div>
          </div>

          <div className="bg-[var(--bg-surface-low)]/40 backdrop-blur-md rounded-[2.5rem] p-5 flex items-center gap-4 border border-[var(--text-main)]/10 hover:border-[var(--text-main)]/20 transition-all cursor-pointer">
            <div className="w-12 h-12 rounded-full bg-[var(--tertiary)]/10 flex items-center justify-center border border-[var(--tertiary)]/10">
              <MessageSquare size={20} className="text-[var(--tertiary)]" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-[15px] mb-0.5 tracking-tight text-[var(--text-main)]">Mainstream Mention</h4>
              <p className="text-[11px] text-[var(--text-dim)] truncate pr-4 font-medium opacity-60">Featured on Global Tech Review...</p>
            </div>
            <div className="text-right">
              <p className="text-[var(--accent)] font-bold text-[15px] tracking-tight">+1.8%</p>
              <p className="text-[9px] font-black text-[var(--text-dim)] uppercase tracking-widest mt-0.5 opacity-40">15m ago</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
