import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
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
    const color = val >= 60 ? '#34d399' : val <= 40 ? '#fb7185' : '#fbbf24';
    return (
      <div className="glass-card px-3 py-2 text-xs">
        <p className="text-slate-400 mb-0.5">{label}</p>
        <p className="font-bold text-base" style={{ color }}>
          {val} <span className="text-xs font-normal">{val >= 60 ? 'Bullish' : val <= 40 ? 'Bearish' : 'Neutral'}</span>
        </p>
      </div>
    );
  }
  return null;
};

export function TrendChart({ ticker, refreshKey }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ticker) { setLoading(false); return; }
    setLoading(true);
    getSentimentHistory(ticker).then((history) => {
      const chartData = history.map((h) => ({
        date: h.date.slice(5), // MM-DD
        score: h.score,
        label: h.label,
      }));
      setData(chartData);
      setLoading(false);
    });
  }, [ticker, refreshKey]);

  const latest = data[data.length - 1];
  const prev = data[data.length - 2];
  const delta = latest && prev ? latest.score - prev.score : null;

  return (
    <div className="space-y-3">
      {/* Stats row */}
      {latest && (
        <div className="flex items-center gap-4">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">Latest Score</p>
            <p
              className="text-2xl font-black"
              style={{
                color: latest.score >= 60 ? '#34d399' : latest.score <= 40 ? '#fb7185' : '#fbbf24',
              }}
            >
              {latest.score}
            </p>
          </div>
          {delta !== null && (
            <div className="flex items-center gap-1">
              {delta > 0 ? (
                <TrendingUp size={14} className="text-emerald-400" />
              ) : delta < 0 ? (
                <TrendingDown size={14} className="text-rose-400" />
              ) : (
                <Minus size={14} className="text-amber-400" />
              )}
              <span
                className="text-sm font-semibold"
                style={{ color: delta > 0 ? '#34d399' : delta < 0 ? '#fb7185' : '#fbbf24' }}
              >
                {delta > 0 ? '+' : ''}{delta} vs yesterday
              </span>
            </div>
          )}
          <div className="ml-auto flex items-center gap-1 text-xs text-slate-500">
            <Calendar size={11} />
            {data.length} data point{data.length !== 1 ? 's' : ''}
          </div>
        </div>
      )}

      {loading ? (
        <div className="skeleton h-40 rounded-xl" />
      ) : data.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-slate-600 text-sm">
          <TrendingUp size={28} className="mb-2 opacity-40" />
          <p>Run an analysis to start tracking trend</p>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="sentimentGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis
                dataKey="date"
                tick={{ fill: '#475569', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#475569', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={60} stroke="rgba(52,211,153,0.15)" strokeDasharray="4 4" />
              <ReferenceLine y={40} stroke="rgba(251,113,133,0.15)" strokeDasharray="4 4" />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#38bdf8"
                strokeWidth={2}
                fill="url(#sentimentGrad)"
                dot={{ fill: '#38bdf8', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#38bdf8', stroke: '#0f172a', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}
