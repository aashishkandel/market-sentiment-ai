import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, ChevronDown, ChevronUp, TrendingUp, MessageSquare, Globe } from 'lucide-react';

const SOURCE_CONFIG = {
  'Reddit WSB': { color: '#ff4500', icon: '🎯', short: 'WSB' },
  'Reddit Investing': { color: '#ff6314', icon: '📈', short: 'r/invest' },
  'Hacker News': { color: '#ff6600', icon: '⚡', short: 'HN' },
  'Google News': { color: '#4285f4', icon: '🌐', short: 'GNews' },
  'CoinGecko Trending': { color: '#8dc63f', icon: '🦎', short: 'CG' },
};

function SourceBadge({ source }) {
  const cfg = SOURCE_CONFIG[source] || { color: '#94a3b8', icon: '📰', short: '?' };
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold"
      style={{
        background: `${cfg.color}18`,
        color: cfg.color,
        border: `1px solid ${cfg.color}35`,
      }}
    >
      <span>{cfg.icon}</span>
      {cfg.short}
    </span>
  );
}

function NewsItem({ article, index }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <motion.div
      className="glass-card p-4 hover:border-white/10 transition-colors cursor-pointer group"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      onClick={() => setExpanded((v) => !v)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <SourceBadge source={article.source} />
            {article.time && (
              <span className="text-xs text-slate-500">{article.time}</span>
            )}
            {article.score != null && (
              <span className="text-xs text-slate-500">↑ {article.score}</span>
            )}
          </div>
          <p className="text-sm font-medium text-slate-200 leading-snug line-clamp-2 group-hover:text-white transition-colors">
            {article.title}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {article.url && (
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1 rounded-lg hover:bg-white/5 text-slate-500 hover:text-slate-300 transition-colors"
            >
              <ExternalLink size={13} />
            </a>
          )}
          <button className="p-1 rounded-lg hover:bg-white/5 text-slate-500 hover:text-slate-300 transition-colors">
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {expanded && article.text && (
          <motion.p
            className="text-xs text-slate-400 mt-2 leading-relaxed border-t border-white/5 pt-2"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            {article.text}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function NewsFeed({ articles, loading }) {
  const [filter, setFilter] = useState('All');
  const sources = ['All', ...new Set(articles.map((a) => a.source))];
  const filtered = filter === 'All' ? articles : articles.filter((a) => a.source === filter);

  return (
    <div className="space-y-3">
      {/* Filter pills */}
      <div className="flex gap-2 flex-wrap">
        {sources.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
              filter === s
                ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                : 'bg-white/5 text-slate-400 border border-white/5 hover:bg-white/10'
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      {/* Items */}
      <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="glass-card p-4 space-y-2">
                <div className="skeleton h-3 w-20 rounded" />
                <div className="skeleton h-4 w-full rounded" />
                <div className="skeleton h-3 w-3/4 rounded" />
              </div>
            ))
          : filtered.length === 0
          ? (
            <div className="text-center py-10 text-slate-500 text-sm">
              No articles found for this source.
            </div>
          )
          : filtered.map((art, i) => <NewsItem key={i} article={art} index={i} />)}
      </div>
    </div>
  );
}
