import { memo } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Compass, Activity, MessageSquare, Settings2 } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'explore', icon: Compass, label: 'EXPLORE' },
  { id: 'insights', icon: Activity, label: 'ANALYSIS' },
  { id: 'chat', icon: MessageSquare, label: 'AI CHAT' },
  { id: 'settings', icon: Settings2, label: 'CONTROLS' },
];

export function BottomNav({ activeTab, onTabChange }) {
  return (
    <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[min(92vw,400px)] md:w-[min(92vw,480px)] h-20 bg-[var(--nav-bg)] backdrop-blur-3xl rounded-[2.5rem] border border-[var(--glass-border)] px-6 flex items-center justify-between z-50 shadow-2xl">
      {NAV_ITEMS.map(item => {
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 ${active ? 'text-[var(--text-main)]' : 'text-[var(--text-dim)]/40'}`}
          >
            <div className={`relative w-12 h-10 flex items-center justify-center transition-all ${active ? 'text-[var(--primary)] scale-110' : 'hover:text-[var(--text-main)]/60'}`}>
              {active && (
                <motion.div
                  layoutId="nav-bg"
                  className="absolute inset-0 bg-[var(--primary)]/10 blur-xl rounded-full"
                />
              )}
              <item.icon size={20} strokeWidth={active ? 2.5 : 1.5} />
            </div>
            <span className={`text-[8px] font-black tracking-[0.2em] ${active ? 'opacity-100' : 'opacity-40'}`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export default memo(BottomNav);
