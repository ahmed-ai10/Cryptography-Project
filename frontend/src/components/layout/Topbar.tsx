import { useEffect, useState } from 'react';
import { Menu, ShieldCheck, Moon, Sun } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { checkApiHealth } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';

interface TopbarProps {
  onMenuToggle: () => void;
}

const PAGE_TITLES: Record<string, string> = {
  '/':          'Dashboard Overview',
  '/classical': 'Classical Cryptography',
  '/modern':    'Modern Cryptography',
  '/sha256':    'SHA-256 Hashing',
  '/password':  'AI Password Analyzer',
};

export default function Topbar({ onMenuToggle }: TopbarProps) {
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] ?? 'CipherShield';
  const [connected, setConnected] = useState<boolean | null>(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    let mounted = true;
    const ping = async () => {
      const ok = await checkApiHealth();
      if (mounted) setConnected(ok);
    };
    ping();
    const interval = setInterval(ping, 15000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <header className="h-16 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md border-b border-slate-200/70 dark:border-neutral-800/80 flex items-center px-4 sm:px-6 gap-3 shrink-0 sticky top-0 z-10 transition-colors">
      <button
        onClick={onMenuToggle}
        className="lg:hidden btn-ghost p-2 rounded-xl"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      <div className="flex items-center gap-2 lg:hidden">
        <div className="w-7 h-7 bg-gradient-to-br from-green-500 to-emerald-700 rounded-lg flex items-center justify-center">
          <ShieldCheck size={14} className="text-white" />
        </div>
        <span className="font-bold text-sm text-slate-900 dark:text-white">CipherShield</span>
      </div>

      <div className="hidden lg:flex items-center gap-2 text-sm">
        <span className="text-slate-400 dark:text-slate-500">Platform</span>
        <span className="text-slate-300 dark:text-neutral-700">/</span>
        <span className="font-semibold text-slate-900 dark:text-slate-100">{pageTitle}</span>
      </div>

      <div className="flex-1" />

      {/* Dark/Light Mode Switcher */}
      <button
        onClick={toggleTheme}
        className="p-2 rounded-xl bg-white dark:bg-neutral-800/90 border border-slate-200/80 dark:border-neutral-700/80 text-slate-600 dark:text-slate-300 hover:text-green-600 dark:hover:text-green-400 shadow-sm transition-all"
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        aria-label="Toggle color theme"
      >
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      {/* API Status chip */}
      <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-neutral-800/90 border border-slate-200/80 dark:border-neutral-700/80 shadow-sm rounded-full px-3 py-1.5">
        <span className="relative flex h-2 w-2">
          {connected ? (
            <>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </>
          ) : (
            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
          )}
        </span>
        <span>
          {connected === null ? 'Checking API…' : connected ? 'FastAPI Connected' : 'Backend Offline'}
        </span>
      </div>
    </header>
  );
}
