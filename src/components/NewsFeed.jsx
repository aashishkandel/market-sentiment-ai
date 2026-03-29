import { useState, useMemo } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Zap, TrendingUp, AlertCircle, Share2, MoreHorizontal, MessageCircle, Heart } from 'lucide-react';

const SOURCE_CONFIG = {
  'Reddit WSB': { color: '#ef4444', icon: '🎯', label: 'Reddit Alpha' },
  'Reddit Investing': { color: '#f97316', icon: '📈', label: 'Reddit Investing' },
  'Hacker News': { color: '#f59e0b', icon: '⚡', label: 'Hacker News' },
  'Google News': { color: '#3b82f6', icon: '🌐', label: 'Global News' },
  'CoinGecko Trending': { color: '#10b981', icon: '🦎', label: 'Crypto Pulse' },
  'Twitter': { color: '#0ea5e9', icon: '🐦', label: 'Twitter Alpha' },
};

function NewsItem({ article, index }) {
  const cfg = SOURCE_CONFIG[article.source] || { color: 'var(--text-dim)', icon: '📰', label: article.source };

  return (
    <motion.a
      href={article.url || '#'}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="block bg-[var(--bg-surface-lowest)] rounded-[2rem] p-6 mb-4 shadow-lg border border-[var(--text-main)]/5 cursor-pointer hover:bg-[var(--bg-surface-low)] transition-colors"
    >
      <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div
              className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-white flex items-center gap-1.5"
              style={{ backgroundColor: cfg.color }}
            >
              <span>{cfg.icon}</span>
              {cfg.label}
            </div>
            <span className="text-[11px] font-medium text-[var(--text-dim)] opacity-60">
              • {article.time || '2m ago'}
            </span>
          </div>
        </div>

      <h3 className="text-xl font-bold tracking-tight mb-3 text-[var(--text-main)] leading-tight">
        {article.title}
      </h3>

      <p className="text-[13px] text-[var(--text-dim)] leading-relaxed mb-6 line-clamp-2 opacity-80">
        {article.text || "Scanning real-time intelligence for high-conviction signals and sentiment shifts."}
      </p>

      <div className="flex items-center gap-6 pt-4 border-t border-[var(--text-main)]/5">
        <div className="flex items-center gap-1.5 text-[var(--text-dim)] opacity-40">
          <Heart size={16} />
          <span className="text-xs font-bold">1.2k</span>
        </div>
        <div className="flex items-center gap-1.5 text-[var(--text-dim)] opacity-40">
          <MessageCircle size={16} />
          <span className="text-xs font-bold">428</span>
        </div>
      </div>
    </motion.a>
  );
}

export function NewsFeed({ articles, loading }) {
  const [filter, setFilter] = useState('All');

  const sources = useMemo(() => ['All', ...new Set(articles.map(a => a.source))], [articles]);

  const filteredArticles = useMemo(() => {
    if (filter === 'All') return articles;
    return articles.filter(a => a.source === filter);
  }, [articles, filter]);

  if (loading) return (
    <div className="space-y-4 pt-4">
      {[1, 2, 3].map(i => (
        <div key={i} className="h-48 w-full bg-[var(--bg-surface-low)] rounded-[2rem] animate-pulse border border-[var(--text-main)]/5" />
      ))}
    </div>
  );

  return (
    <div className="flex flex-col">
      {/* Source Filters */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-4 mb-2 -mx-4 px-4">
        {sources.map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-widest whitespace-nowrap transition-all border
              ${filter === s
                ? 'bg-[var(--text-main)] text-[var(--bg-surface-lowest)] border-[var(--text-main)] shadow-lg'
                : 'bg-[var(--bg-surface-low)] text-[var(--text-dim)] border-transparent hover:bg-[var(--overlay)]'}`}
          >
            {s === 'All' ? 'All Sources' : s.replace('Reddit ', '')}
          </button>
        ))}
      </div>

      <div className="space-y-1">
        {filteredArticles.slice(0, 15).map((art, i) => (
          <NewsItem key={i} article={art} index={i} />
        ))}
        {filteredArticles.length === 0 && (
          <div className="py-20 text-center opacity-30">
            <Zap size={40} className="mx-auto mb-3 text-[var(--text-dim)]" />
            <p className="text-xs font-black uppercase tracking-widest text-[var(--text-dim)]">No signals found for this source</p>
          </div>
        )}
      </div>
    </div>
  );
}
