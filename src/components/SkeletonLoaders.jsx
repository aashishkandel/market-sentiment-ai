// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';

export function SkeletonBlock({ className = '' }) {
  return <div className={`skeleton ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="glass-card p-5 space-y-3">
      <SkeletonBlock className="h-4 w-1/3" />
      <SkeletonBlock className="h-6 w-2/3" />
      <SkeletonBlock className="h-4 w-full" />
      <SkeletonBlock className="h-4 w-4/5" />
    </div>
  );
}

export function SkeletonGauge() {
  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="skeleton w-40 h-40 rounded-full" />
      <SkeletonBlock className="h-4 w-24 opacity-20" />
    </div>
  );
}

export function SkeletonText({ lines = 4 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonBlock
          key={i}
          className={`h-4 ${i === lines - 1 ? 'w-3/5' : 'w-full'}`}
        />
      ))}
    </div>
  );
}

export function SkeletonNewsItem() {
  return (
    <motion.div
      className="glass-card p-4 space-y-2"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <SkeletonBlock className="h-3 w-24" />
      <SkeletonBlock className="h-5 w-full" />
      <SkeletonBlock className="h-3 w-4/5" />
    </motion.div>
  );
}
