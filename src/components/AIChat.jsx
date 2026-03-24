import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { streamCompletion, isEngineReady } from '../utils/engine';

function ChatMessage({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <motion.div
      className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {!isUser && (
        <div className="shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-sky-500 to-violet-500 flex items-center justify-center">
          <Bot size={14} className="text-white" />
        </div>
      )}
      <div
        className={`max-w-[80%] px-4 py-2.5 text-sm leading-relaxed ${
          isUser ? 'chat-bubble-user text-slate-200' : 'chat-bubble-ai text-slate-300'
        } ${msg.streaming ? 'typing-cursor' : ''}`}
      >
        {msg.content || (msg.streaming ? '' : '...')}
      </div>
      {isUser && (
        <div className="shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
          <User size={14} className="text-white" />
        </div>
      )}
    </motion.div>
  );
}

export function AIChat({ contextText, ticker, engineReady }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const systemPrompt = contextText
    ? `You are a financial market analyst AI. The user is asking about "${ticker}". Here is the latest news context:\n\n${contextText}\n\nProvide concise, insightful analysis. Always base your answers on the provided context.`
    : `You are a financial market analyst AI. Answer questions about "${ticker}" based on general knowledge.`;

  async function handleSend() {
    if (!input.trim() || streaming || !engineReady) return;
    const userMsg = input.trim();
    setInput('');

    const newMessages = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    setStreaming(true);

    const aiMsgIndex = newMessages.length;
    setMessages((prev) => [...prev, { role: 'assistant', content: '', streaming: true }]);

    try {
      const history = [
        { role: 'system', content: systemPrompt },
        ...newMessages.map((m) => ({ role: m.role, content: m.content })),
      ];

      let full = '';
      await streamCompletion(history, (chunk) => {
        full += chunk;
        setMessages((prev) => {
          const updated = [...prev];
          updated[aiMsgIndex] = { role: 'assistant', content: full, streaming: true };
          return updated;
        });
      });

      setMessages((prev) => {
        const updated = [...prev];
        updated[aiMsgIndex] = { role: 'assistant', content: full, streaming: false };
        return updated;
      });
    } catch (err) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[aiMsgIndex] = {
          role: 'assistant',
          content: `⚠️ Error: ${err.message}`,
          streaming: false,
        };
        return updated;
      });
    } finally {
      setStreaming(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }

  const suggestions = ticker
    ? [
        `What's the bull case for ${ticker}?`,
        `Key risks for ${ticker}?`,
        `Short-term price outlook?`,
      ]
    : [];

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3 px-1">
        <Sparkles size={14} className="text-violet-400" />
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Local AI Chat</span>
        <div className={`ml-auto w-1.5 h-1.5 rounded-full ${engineReady ? 'bg-emerald-400' : 'bg-amber-400'} animate-pulse`} />
        <span className="text-xs text-slate-500">{engineReady ? 'Ready' : 'Loading model…'}</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 min-h-[180px] max-h-[340px]">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <Bot size={28} className="text-slate-600 mb-2" />
            <p className="text-xs text-slate-500">
              {engineReady
                ? `Ask me anything about ${ticker || 'this asset'}…`
                : 'AI model is loading. Please wait…'}
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <ChatMessage key={i} msg={msg} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Suggestion chips */}
      {messages.length === 0 && suggestions.length > 0 && (
        <div className="flex gap-2 flex-wrap mt-2 mb-2">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => setInput(s)}
              className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/8 text-slate-400 hover:text-slate-200 hover:bg-white/10 transition-all"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-2 mt-3">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
          placeholder={engineReady ? 'Ask a follow-up question…' : 'Loading AI model…'}
          disabled={!engineReady || streaming}
          className="flex-1 bg-white/5 border border-white/8 rounded-xl px-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-sky-500/40 focus:bg-white/8 transition-all disabled:opacity-40"
        />
        <button
          onClick={handleSend}
          disabled={!engineReady || streaming || !input.trim()}
          className="shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-violet-500 flex items-center justify-center disabled:opacity-30 hover:opacity-90 transition-opacity"
        >
          {streaming ? (
            <Loader2 size={16} className="text-white animate-spin" />
          ) : (
            <Send size={15} className="text-white" />
          )}
        </button>
      </div>
    </div>
  );
}
