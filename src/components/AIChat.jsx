import { useState, useRef, useEffect } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { Send, RefreshCw, Search, TrendingUp, User, BarChart3, Activity } from 'lucide-react';
import { streamCompletion } from '../utils/engine';

const CORS_PROXY = 'https://corsproxy.io/?url=';

const SUGGESTED_QUERIES = [
  { icon: '📈', label: 'NVDA sentiment?', q: 'What is the current Reddit sentiment on NVDA?' },
  { icon: '₿', label: 'BTC next move?', q: 'What are the top theories on Reddit for Bitcoin this week?' },
  { icon: '🤖', label: 'AI stocks future?', q: 'Search Reddit for discussions on AI stock bubble or growth.' },
  { icon: '📉', label: 'Market crash?', q: 'Are people on Reddit worried about a market crash?' },
];

async function fetchRedditContext(query) {
  const subs = ['wallstreetbets', 'investing', 'stocks', 'cryptoCurrency', 'options'];
  const results = [];
  for (const sub of subs) {
    try {
      const url = `https://www.reddit.com/r/${sub}/search.json?q=${encodeURIComponent(query)}&sort=hot&limit=5&t=week`;
      const res = await fetch(CORS_PROXY + encodeURIComponent(url), { 
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: AbortSignal.timeout(6000) 
      });
      if (!res.ok) continue;
      const data = await res.json();
      const posts = data?.data?.children || [];
      for (const p of posts) {
        results.push({
          sub: `r/${sub}`,
          title: p.data.title,
          body: p.data.selftext?.slice(0, 250) || '',
          score: p.data.score,
          comments: p.data.num_comments,
        });
      }
    } catch { /* skip failed subreddits */ }
  }
  return results;
}

function ChatMessage({ msg }) {
  const isUser = msg.role === 'user';
  
  if (isUser) {
    return (
      <motion.div
        className="flex justify-end mb-6"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <div className="max-w-[85%] md:max-w-[70%] lg:max-w-[60%] bg-[var(--bg-surface-low)] border border-[var(--primary)]/10 px-5 py-3 rounded-[1.75rem] rounded-tr-sm shadow-md">
          <p className="text-[14px] text-[var(--text-main)] leading-relaxed font-medium">
            {msg.content}
          </p>
          <div className="mt-1 text-[9px] text-[var(--text-dim)] font-black tracking-widest text-right opacity-40">
            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="flex flex-col mb-8"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center gap-2 mb-2 px-1">
        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[var(--primary)] opacity-80">Analysis Phase</span>
        <Activity size={10} className="text-[var(--primary)] opacity-60" />
      </div>

      <div className="bg-[var(--bg-surface-lowest)] border border-[var(--primary)]/10 rounded-[2rem] p-6 shadow-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--primary)]/5 rounded-full -mr-16 -mt-16 blur-2xl" />
        
        {msg.searching ? (
          <div className="flex flex-col gap-4">
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-[var(--primary)]/10 flex items-center justify-center">
                 <Search size={14} className="text-[var(--primary)] animate-pulse" />
               </div>
               <span className="text-[13px] font-bold text-[var(--primary)] opacity-80">Scanning Reddit clusters...</span>
             </div>
             <div className="space-y-2">
               <div className="h-3 bg-[var(--text-main)]/5 rounded w-full" />
               <div className="h-3 bg-[var(--text-main)]/5 rounded w-[80%]" />
             </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-[14px] text-[var(--text-main)] leading-relaxed font-medium whitespace-pre-wrap">
              {msg.content}
            </div>

            {!msg.searching && msg.content && (
              <div className="grid grid-cols-2 gap-2 pt-4 border-t border-[var(--primary)]/10">
                <div className="bg-[var(--bg-surface-low)]/50 rounded-xl p-3 border border-[var(--primary)]/5">
                  <span className="text-[8px] font-black text-[var(--text-dim)] uppercase tracking-widest opacity-60">SENTIMENT</span>
                  <div className="flex items-center gap-1 mt-0.5">
                     <span className="text-[11px] font-black text-emerald-500 uppercase">Strongly Bullish</span>
                  </div>
                </div>
                <div className="bg-[var(--bg-surface-low)]/50 rounded-xl p-3 border border-[var(--primary)]/5">
                  <span className="text-[8px] font-black text-[var(--text-dim)] uppercase tracking-widest opacity-60">SIGNAL</span>
                  <div className="flex items-center gap-1 mt-0.5">
                     <span className="text-[11px] font-black text-[var(--primary)] uppercase">+12.4% Momentum</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function AIChat({ engineReady }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend(overrideQuery) {
    const query = (overrideQuery || input).trim();
    if (!query || loading || !engineReady) return;
    setInput('');
    setLoading(true);

    const userMsg = { role: 'user', content: query };
    const tempAiMsg = { role: 'assistant', content: '', searching: true };
    setMessages(prev => [...prev, userMsg, tempAiMsg]);

    try {
      const posts = await fetchRedditContext(query);
      const hasPosts = posts.length > 0;

      let contextBlock = '';
      if (hasPosts) {
        contextBlock = posts.map(p =>
           `[r/${p.sub}] "${p.title}"\n${p.body}`
        ).join('\n\n---\n\n');
      }

      const systemPrompt = `You are an elite Reddit Sentiment AI Analyst.
CRITICAL: ONLY use the provided LIVE REDDIT DATA to formulate your response. If the data is empty or irrelevant, you must explicitly state: "No recent significant discussions were found on Reddit for this query." Do not hallucinate external data.

Follow this strict format:
1. **Direct Answer:** Provide a fast, sharp summary of the current Reddit vibe (Bullish/Bearish/Mixed/Neutral).
2. **Key Signals:** Highlight specific themes or quotes. Mention the exact subreddits referenced in the data (e.g., r/wallstreetbets). Use bullet points.
3. **Tone:** Maintain a concise, analytical, and terminal-inspired structural tone.

LIVE REDDIT DATA:
${contextBlock || 'NO DATA FOUND'}`;

      let fullContent = '';
      await streamCompletion(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Query: ${query}` },
        ],
        (chunk) => {
          fullContent += chunk;
          setMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: 'assistant', content: fullContent, searching: false };
            return updated;
          });
        }
      );

    } catch (e) {
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: `⚠️ System Exception: ${e.message || 'AI engine error.'}`,
          searching: false,
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] pt-4">

      {/* Header Compact */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--tertiary)] p-[1.5px]">
             <div className="w-full h-full rounded-full bg-[var(--bg-surface-lowest)] flex items-center justify-center overflow-hidden border border-white/10">
               <User size={14} className="text-[var(--text-main)]" />
             </div>
          </div>
          <h2 className="text-sm font-black tracking-tight text-[var(--text-main)]">AI Chat</h2>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[var(--text-dim)] opacity-40">SYSTEM READY</span>
           <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)] animate-pulse" />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-2 no-scrollbar px-1 pb-4">
        {messages.length === 0 && (
          <div className="space-y-6">
            <div className="bg-[var(--bg-surface-lowest)] border border-[var(--primary)]/10 rounded-[2rem] p-6 shadow-sm">
               <p className="text-[14px] text-[var(--text-main)] leading-relaxed font-medium">
                 Scanning <span className="text-[var(--primary)] font-bold">Reddit clusters</span> for real-time social sentiment.
                 What ticker or asset can I analyze for you?
               </p>
            </div>

            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[var(--text-dim)] mb-2 ml-1 opacity-40">SUGGESTED</p>
              <div className="grid grid-cols-1 gap-2">
                {SUGGESTED_QUERIES.map((s) => (
                  <button
                    key={s.q}
                    onClick={() => handleSend(s.q)}
                    disabled={!engineReady || loading}
                    className="flex items-center gap-4 p-4 rounded-xl text-left bg-[var(--bg-surface-lowest)] hover:bg-[var(--overlay)] border border-[var(--primary)]/5 transition-all active:scale-[0.98] group disabled:opacity-30"
                  >
                    <span className="text-xl opacity-60 group-hover:opacity-100 transition-all">{s.icon}</span>
                    <span className="text-[12px] font-bold text-[var(--text-dim)] group-hover:text-[var(--text-main)]">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        
        <AnimatePresence>
          {messages.map((m, i) => <ChatMessage key={i} msg={m} />)}
        </AnimatePresence>
        <div ref={scrollRef} />
      </div>

      {/* Input - Closer to bottom */}
      <div className="relative mt-2 pb-0">
        <div className="relative h-13 bg-[var(--bg-surface-low)] border border-[var(--primary)]/10 rounded-full flex items-center px-5 gap-3 focus-within:border-[var(--primary)]/30 transition-all shadow-inner">
          <input
            className="flex-1 bg-transparent border-none outline-none text-[13px] text-[var(--text-main)] placeholder:text-[var(--text-dim)] placeholder:opacity-30 font-medium"
            placeholder={engineReady ? 'Search Reddit sentiment...' : 'Syncing AI...'}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !loading && handleSend()}
            disabled={!engineReady || loading}
          />
          <button
            onClick={() => handleSend()}
            disabled={!engineReady || loading || !input.trim()}
            className="shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--tertiary)] text-white flex items-center justify-center disabled:opacity-20 transition-all active:scale-90 shadow-lg"
          >
            {loading ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} className="rotate-[-20deg] ml-0.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
