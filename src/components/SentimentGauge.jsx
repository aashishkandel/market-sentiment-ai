import { motion } from 'framer-motion';

const GAUGE_SIZE = 200;
const STROKE = 18;
const R = (GAUGE_SIZE - STROKE) / 2;
const CENTER = GAUGE_SIZE / 2;
// Half circle: from 180° to 0° (left to right)
const CIRCUMFERENCE = Math.PI * R;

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

/**
 * @param {{ score: number, label: string }} props
 * score: 0–100 (0=max bearish, 100=max bullish)
 */
export function SentimentGauge({ score = 50, label = 'Neutral', animated = true }) {
  const clampedScore = Math.max(0, Math.min(100, score));
  // Map 0–100 to 0–180 degrees
  const angleDeg = (clampedScore / 100) * 180;
  const fillArc = (clampedScore / 100) * CIRCUMFERENCE;

  const color =
    label === 'Bullish'
      ? '#34d399'
      : label === 'Bearish'
      ? '#fb7185'
      : '#fbbf24';

  const needle = polarToCartesian(CENTER, CENTER, R * 0.75, angleDeg);

  return (
    <div className="flex flex-col items-center select-none">
      <svg width={GAUGE_SIZE} height={GAUGE_SIZE / 2 + 30} viewBox={`0 0 ${GAUGE_SIZE} ${GAUGE_SIZE / 2 + 30}`} className="overflow-visible">
        {/* Track */}
        <path
          d={arcPath(CENTER, CENTER, R, 0, 180)}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={STROKE}
          strokeLinecap="round"
        />
        {/* Bearish segment (0-60°) */}
        <path
          d={arcPath(CENTER, CENTER, R - 1, 0, 60)}
          fill="none"
          stroke="rgba(251,113,133,0.3)"
          strokeWidth={STROKE - 4}
          strokeLinecap="round"
        />
        {/* Neutral segment (60-120°) */}
        <path
          d={arcPath(CENTER, CENTER, R - 1, 60, 120)}
          fill="none"
          stroke="rgba(251,191,36,0.3)"
          strokeWidth={STROKE - 4}
          strokeLinecap="round"
        />
        {/* Bullish segment (120-180°) */}
        <path
          d={arcPath(CENTER, CENTER, R - 1, 120, 180)}
          fill="none"
          stroke="rgba(52,211,153,0.3)"
          strokeWidth={STROKE - 4}
          strokeLinecap="round"
        />
        {/* Active fill */}
        <motion.path
          d={arcPath(CENTER, CENTER, R, 0, 180)}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${fillArc} ${CIRCUMFERENCE}`}
          initial={animated ? { strokeDasharray: `0 ${CIRCUMFERENCE}` } : undefined}
          animate={{ strokeDasharray: `${fillArc} ${CIRCUMFERENCE}` }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}
        />
        {/* Center needle dot */}
        <circle cx={CENTER} cy={CENTER} r={6} fill={color} opacity={0.9} />
        {/* Needle */}
        <motion.line
          x1={CENTER}
          y1={CENTER}
          x2={needle.x}
          y2={needle.y}
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
          initial={animated ? { x2: CENTER, y2: CENTER } : undefined}
          animate={{ x2: needle.x, y2: needle.y }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
        {/* Labels */}
        <text x={8} y={CENTER + 20} fill="rgba(251,113,133,0.7)" fontSize={9} fontWeight={600} fontFamily="Inter,sans-serif">BEAR</text>
        <text x={CENTER - 10} y={13} fill="rgba(251,191,36,0.7)" fontSize={9} fontWeight={600} fontFamily="Inter,sans-serif">NEUT</text>
        <text x={GAUGE_SIZE - 30} y={CENTER + 20} fill="rgba(52,211,153,0.7)" fontSize={9} fontWeight={600} fontFamily="Inter,sans-serif">BULL</text>
      </svg>
      {/* Score number */}
      <motion.div
        className="text-center -mt-2"
        initial={animated ? { opacity: 0, y: 10 } : undefined}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <div className="text-4xl font-black" style={{ color }}>{clampedScore}</div>
        <div className="text-xs font-semibold tracking-widest uppercase mt-1" style={{ color, opacity: 0.8 }}>
          {label}
        </div>
      </motion.div>
    </div>
  );
}
