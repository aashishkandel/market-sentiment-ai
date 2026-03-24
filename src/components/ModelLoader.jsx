import { motion } from 'framer-motion';
import { Cpu, Wifi, WifiOff } from 'lucide-react';

export function ModelLoader({ progress, text, visible }) {
  if (!visible) return null;
  const pct = Math.round((progress || 0) * 100);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center pb-8 px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ pointerEvents: 'none' }}
    >
      <motion.div
        className="glass-card p-4 w-full max-w-md"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        style={{ pointerEvents: 'all' }}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-violet-500 flex items-center justify-center shrink-0">
            <Cpu size={16} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-200">Loading AI Model</p>
            <p className="text-xs text-slate-500 truncate">{text || 'Initializing WebGPU engine…'}</p>
          </div>
          <span className="text-sm font-bold text-sky-400 shrink-0">{pct}%</span>
        </div>
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-violet-500"
            initial={{ width: '0%' }}
            animate={{ width: `${pct}%` }}
            transition={{ ease: 'linear' }}
          />
        </div>
        <p className="text-xs text-slate-600 mt-2 text-center">
          Phi-3.5-mini runs locally · No data sent to servers
        </p>
      </motion.div>
    </motion.div>
  );
}
