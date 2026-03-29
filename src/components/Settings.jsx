// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { 
  Palette, RefreshCcw, Shield, Zap, Info, Check, 
  Moon, Sun, Monitor, Database, Trash2, 
  AlertTriangle, ChevronRight, Activity, Globe
} from 'lucide-react';

const ACCENTS = [
  { id: 'lavender', color: '#8b5cf6', label: 'Lavender' },
  { id: 'pink', color: '#ec4899', label: 'Bubble' },
  { id: 'cyan', color: '#06b6d4', label: 'Cyan' },
  { id: 'green', color: '#10b981', label: 'Emerald' },
  { id: 'yellow', color: '#f59e0b', label: 'Amber' },
];

export function Settings({ currentTheme, onThemeChange, currentAccent, onAccentChange }) {
  const handleHardReset = () => {
    if (confirm('CRITICAL: This will erase all local databases and reset the neural engine. Proceed?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const handleClearCache = () => {
    if (confirm('Clear local model cache?')) {
      alert('Cache cleared successfully.');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="space-y-6 pb-28 px-1"
    >
      <header className="pt-2 mb-8">
        <h1 className="text-3xl font-black tracking-tight text-[var(--text-main)]">Preference Center</h1>
        <p className="text-[13px] text-[var(--text-dim)] font-medium opacity-60">System configuration and theme engine</p>
      </header>

      {/* Theme Engine Section */}
      <section className="bg-[var(--bg-surface-low)] rounded-[2.5rem] p-6 border border-[var(--glass-border)] shadow-sm">
        <div className="flex items-center gap-2 mb-6 opacity-60">
          <Palette size={14} className="text-[var(--primary)]" />
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-main)]">Theme Engine</h2>
        </div>

        {/* Base Theme Selector (Segmented Control) */}
        <div className="flex bg-[var(--bg-main)] p-1.5 rounded-2xl mb-8 relative">
          {[
            { id: 'light', label: 'Light', icon: Sun },
            { id: 'dark', label: 'Dark', icon: Moon },
            { id: 'auto', label: 'Auto', icon: Monitor },
          ].map((t) => {
            const active = currentTheme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => onThemeChange(t.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[12px] font-bold transition-all relative z-10 
                  ${active ? 'text-[var(--text-main)] shadow-sm' : 'text-[var(--text-dim)] opacity-50 hover:opacity-80'}`}
              >
                {active && (
                  <motion.div 
                    layoutId="theme-pill"
                    className="absolute inset-0 bg-[var(--bg-surface-low)] rounded-xl border border-[var(--glass-border)]"
                    style={{ zIndex: -1 }}
                  />
                )}
                <t.icon size={14} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Accent Color Selection */}
        <div className="space-y-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-dim)] opacity-60 pl-1">Chromatic Accents</p>
          <div className="flex items-center justify-between px-1">
            {ACCENTS.map((acc) => {
              const active = currentAccent === acc.id;
              return (
                <button
                  key={acc.id}
                  onClick={() => onAccentChange(acc.id)}
                  className={`group relative flex flex-col items-center gap-2 transition-all`}
                >
                  <div 
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300
                      ${active ? 'scale-110 shadow-lg' : 'hover:scale-105 opacity-60 hover:opacity-100'}`}
                    style={{ 
                      backgroundColor: acc.color,
                      boxShadow: active ? `0 0 20px -5px ${acc.color}` : 'none'
                    }}
                  >
                    {active && <Check size={20} className="text-white scale-110" strokeWidth={3} />}
                  </div>
                  <span className={`text-[9px] font-black uppercase tracking-tighter transition-colors
                    ${active ? 'text-[var(--text-main)]' : 'text-[var(--text-dim)] opacity-40'}`}>
                    {acc.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Data Management Section */}
      <section className="bg-[var(--bg-surface-low)] rounded-[2.5rem] p-6 border border-[var(--glass-border)] shadow-sm">
        <div className="flex items-center gap-2 mb-5 opacity-60">
          <Database size={14} className="text-[var(--primary)]" />
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-main)]">Data Node Management</h2>
        </div>

        <div className="divide-y divide-[var(--glass-border)]">
          <button className="w-full flex items-center justify-between py-4 group text-left">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)]">
                <RefreshCcw size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--text-main)]">Export Database</p>
                <p className="text-[11px] text-[var(--text-dim)] opacity-60">Download localized market data JSON</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-[var(--text-dim)] opacity-40 group-hover:translate-x-1 transition-transform" />
          </button>

          <button onClick={handleClearCache} className="w-full flex items-center justify-between py-4 group text-left">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)]">
                <Trash2 size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--text-main)]">Clear Cache</p>
                <p className="text-[11px] text-[var(--text-dim)] opacity-60">Reset model weights and temp files</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-[var(--text-dim)] opacity-40 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* System Reset Section */}
      <section className="bg-red-500/5 rounded-[2.5rem] p-6 border border-red-500/10 shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity pointer-events-none">
          <AlertTriangle size={120} />
        </div>
        
        <div className="flex items-center gap-2 mb-4">
          <Shield size={14} className="text-red-500" />
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-red-500">Hazard Zone</h2>
        </div>

        <p className="text-[11px] text-red-500/70 font-medium mb-5 max-w-[240px]">
          Performing a hard reset will purge all locally stored market intelligence and configuration.
        </p>

        <button 
          onClick={handleHardReset}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-500 text-white font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-red-500/20 active:scale-[0.98] transition-all hover:brightness-110"
        >
          PANIC BUTTON (Hard Reset)
        </button>
      </section>

      {/* Market Coverage Section */}
      <section className="bg-[var(--bg-surface-low)] rounded-[2.5rem] p-6 border border-[var(--glass-border)] shadow-sm">
        <div className="flex items-center justify-between mb-5 px-1">
          <div className="flex items-center gap-2 opacity-60">
            <Globe size={14} className="text-[var(--primary)]" />
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-main)]">Market Coverage</h2>
          </div>
          <span className="text-[9px] font-black text-emerald-500 tracking-wider">0.4ms LATENCY</span>
        </div>

        <div className="space-y-3">
          {[
            { name: 'Equity Pulse (US)', status: 'Active', color: 'emerald' },
            { name: 'Crypto Intelligence', status: 'Active', color: 'emerald' },
            { name: 'Social Sentiment', status: 'Paused', color: 'purple' },
          ].map(m => (
            <div key={m.name} className="flex items-center justify-between px-3 py-3 rounded-2xl bg-[var(--bg-main)]/50 border border-[var(--glass-border)]">
              <span className="text-[11px] font-bold text-[var(--text-main)] opacity-80">{m.name}</span>
              <div className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${m.color === 'emerald' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-purple-400 opacity-60'}`} />
                <span className={`text-[9px] font-black uppercase tracking-widest ${m.color === 'emerald' ? 'text-emerald-500' : 'text-purple-400 opacity-60'}`}>
                  {m.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="text-center space-y-2 py-4">
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-[var(--text-dim)] opacity-20">
          Pulse Core Intelligence v5.2
        </p>
      </footer>
    </motion.div>
  );
}

