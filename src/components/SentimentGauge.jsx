import { motion } from 'framer-motion';

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 180) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function arcPath(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} 1 ${end.x} ${end.y}`;
}

export function SentimentGauge({ score = null, label = 'Calculating...', colorOverride, size = 180 }) {
  const GAUGE_SIZE = size;
  const STROKE = size / 22; // Scale stroke with size
  const R = (GAUGE_SIZE - STROKE) / 2;
  const CENTER = GAUGE_SIZE / 2;
  const CIRCUMFERENCE = Math.PI * R;

  const hasScore = score !== null;
  const clampedScore = hasScore ? Math.max(0, Math.min(100, score)) : 0;
  const fillArc = (clampedScore / 100) * CIRCUMFERENCE;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const primaryShadow = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)';

  return (
    <div className="flex flex-col items-center select-none relative pt-1">
      <svg
        width={GAUGE_SIZE}
        height={GAUGE_SIZE / 2 + 10}
        viewBox={`0 0 ${GAUGE_SIZE} ${GAUGE_SIZE / 2 + 10}`}
        className="overflow-visible"
      >
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" style={{ stopColor: 'white' }} stopOpacity={0.8} />
            <stop offset="50%" style={{ stopColor: 'white' }} />
            <stop offset="100%" style={{ stopColor: 'white' }} stopOpacity={0.8} />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background Track - Increased Contrast */}
        <path
          d={arcPath(CENTER, CENTER, R, 0, 180)}
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth={STROKE}
          strokeLinecap="round"
        />

        {/* Loading/Scanning Arc - Only visible when we don't have a score */}
        {!hasScore && (
          <motion.path
            d={arcPath(CENTER, CENTER, R, 0, 180)}
            fill="none"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth={STROKE}
            strokeLinecap="round"
            animate={{
              strokeDasharray: [`0 ${CIRCUMFERENCE}`, `${CIRCUMFERENCE / 3} ${CIRCUMFERENCE}`, `0 ${CIRCUMFERENCE}`],
              strokeDashoffset: [0, -CIRCUMFERENCE / 1.5, -CIRCUMFERENCE]
            }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          />
        )}

        {/* Dynamic Glowing Progress Arc */}
        <motion.path
          d={arcPath(CENTER, CENTER, R, 0, 180)}
          fill="none"
          stroke="white"
          strokeWidth={STROKE + 2}
          strokeLinecap="round"
          initial={{ strokeDasharray: `0 ${CIRCUMFERENCE}` }}
          animate={{ strokeDasharray: `${fillArc} ${CIRCUMFERENCE}` }}
          transition={{ duration: 1.5, ease: [0.34, 1.56, 0.64, 1] }}
          style={{
            filter: `drop-shadow(0 0 12px white)`,
            opacity: hasScore ? 1 : 0
          }}
        />

        {/* Dots Markers */}
        {[0, 25, 50, 75, 100].map(p => {
          const pt = polarToCartesian(CENTER, CENTER, R + 14, (p / 100) * 180);
          return (
            <circle key={p} cx={pt.x} cy={pt.y} r={1.5} fill="white" opacity={0.3} />
          );
        })}
      </svg>

      {/* Hero Score Text */}
      <motion.div
        className="text-center -mt-8 z-10"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex flex-col items-center">
          <span className="text-5xl font-black tracking-tighter text-white drop-shadow-lg mb-1">
            {hasScore ? `${clampedScore}%` : '...'}
          </span>
          <div
            className={`text-[9px] font-black uppercase tracking-[0.3em] px-3 py-1.5 rounded-xl inline-block bg-white/20 backdrop-blur-md border border-white/10 ${!hasScore && 'animate-pulse'}`}
          >
            {hasScore ? `${label} PULSE` : 'SCANNING'}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
