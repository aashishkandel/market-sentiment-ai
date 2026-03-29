import { memo } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Leaf, RefreshCw, ArrowRight } from 'lucide-react';

export function WelcomeScreen({ hasStarted, modelProgress, onStart }) {
  return (
    <div className="min-h-screen bg-[var(--bg-main)] flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-[var(--primary)] opacity-[0.06] blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-[var(--tertiary)] opacity-[0.07] blur-[100px]" />
      </div>

      <motion.div 
        initial={{ y: 24, opacity: 0 }} 
        animate={{ y: 0, opacity: 1 }} 
        transition={{ duration: 0.5 }}
        className="z-10 flex flex-col items-center max-w-xs w-full"
      >
        <div className="welcome-icon w-[72px] h-[72px] mb-6">
          <Leaf size={34} />
        </div>
        <h1 className="text-display-lg text-[var(--primary)] mb-2">Market Sentiment AI</h1>
        <p className="text-[var(--text-dim)] text-sm font-medium mb-10 opacity-70">
          Real-time social sentiment, powered locally.
        </p>

        {!hasStarted ? (
          <button onClick={onStart} className="btn-primary flex items-center gap-3 w-full justify-center">
            Launch AI <ArrowRight size={16} />
          </button>
        ) : (
          <div className="w-full flex flex-col items-center gap-3">
            <p className="text-label-sm flex items-center gap-2">
              <RefreshCw size={12} className="animate-spin text-[var(--primary)]" />
              Loading model…
            </p>
            <div className="w-full h-1.5 bg-[var(--bg-surface-low)] rounded-full overflow-hidden">
              <motion.div className="h-full rounded-full"
                style={{ background: 'var(--action-gradient)' }}
                initial={{ width: 0 }}
                animate={{ width: `${(modelProgress?.progress || 0) * 100}%` }}
                transition={{ ease: 'easeOut' }}
              />
            </div>
            <p className="text-[10px] text-[var(--text-dim)] opacity-40 font-medium">
              {Math.round((modelProgress?.progress || 0) * 100)}%
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default memo(WelcomeScreen);
