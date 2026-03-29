import { useEffect, useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  AreaChart,
} from 'recharts';
import { TrendingUp, TrendingDown, Minus, Calendar } from 'lucide-react';
import { getSentimentHistory } from '../utils/storage';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const val = payload[0].value;
    const color = val >= 60 ? '#10b981' : val <= 40 ? '#f43f5e' : '#f59e0b';
    return (
      <div className="surface-lowest px-4 py-3 text-[11px] shadow-2xl border border-[var(--primary)]/10">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-dim)] mb-1 opacity-60">{label}</p>
        <p className="font-black text-xl flex items-baseline gap-1" style={{ color }}>
          {val} <span className="text-[10px] font-black uppercase opacity-40">Score</span>
        </p>
      </div>
    );
  }
  return null;
};

export function TrendChart({ ticker, refreshKey }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(!!ticker);

  useEffect(() => {
    let isMounted = true;
    if (!ticker) { 
      return; 
    }
    
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    getSentimentHistory(ticker).then((history) => {
      if (!isMounted) return;
      const chartData = history.map((h) => ({
        date: h.date.slice(5), // MM-DD
        score: h.score,
        label: h.label,
      }));
      setData(chartData);
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [ticker, refreshKey]);

  const latest = data[data.length - 1];
  const prev = data[data.length - 2];
  const delta = latest && prev ? latest.score - prev.score : null;

  // Use dynamic primary color from CSS variable
  const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#38bdf8';

  return (
    <div className="space-y-6">
      {/* Stats row */}
      {latest && (
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-1">Sentiment Index</p>
            <p
              className="text-3xl font-black tracking-tighter"
              style={{
                color: latest.score >= 60 ? '#10b981' : latest.score <= 40 ? '#f43f5e' : '#f59e0b',
              }}
            >
              {latest.score}
            </p>
          </div>
          {delta !== null && (
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/5 border border-white/5`}>
              {delta > 0 ? (
                <TrendingUp size={14} className="text-emerald-400" />
              ) : delta < 0 ? (
                <TrendingDown size={14} className="text-rose-400" />
              ) : (
                <Minus size={14} className="text-amber-400" />
              )}
              <span
                className="text-[11px] font-black uppercase tracking-widest"
                style={{ color: delta > 0 ? '#10b981' : delta < 0 ? '#f43f5e' : '#f59e0b' }}
              >
                {delta > 0 ? '+' : ''}{delta}
              </span>
            </div>
          )}
          <div className="ml-auto flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
            <Calendar size={12} strokeWidth={3} />
            {data.length} PULSES
          </div>
        </div>
      )}

      {loading ? (
        <div className="skeleton h-48 rounded-[32px]" />
      ) : data.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 opacity-10">
          <TrendingUp size={48} className="mb-4" />
          <p className="text-xs font-black uppercase tracking-[0.3em]">Historical Data Pending</p>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="sentimentGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={primaryColor} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={primaryColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(0,0,0,0.03)" />
              <XAxis
                dataKey="date"
                tick={{ fill: 'var(--text-dim)', fontSize: 9, fontWeight: 900 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: 'var(--text-dim)', fontSize: 9, fontWeight: 900 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={60} stroke="rgba(16,185,129,0.1)" strokeDasharray="4 4" />
              <ReferenceLine y={40} stroke="rgba(244,63,94,0.1)" strokeDasharray="4 4" />
              <Area
                type="monotone"
                dataKey="score"
                stroke={primaryColor}
                strokeWidth={4}
                fill="url(#sentimentGrad)"
                dot={{ fill: primaryColor, r: 4, strokeWidth: 0 }}
                activeDot={{ r: 7, fill: primaryColor, stroke: 'white', strokeWidth: 3 }}
                animationDuration={1500}
                animationEasing="cubic-bezier(0.34, 1.56, 0.64, 1)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}
