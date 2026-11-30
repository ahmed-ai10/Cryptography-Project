import { Menu, ShieldCheck } from 'lucide-react';
import { useLocation } from 'react-router-dom';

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

  return (
    <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/70 flex items-center px-4 sm:px-6 gap-3 shrink-0 sticky top-0 z-10">
      {/* Hamburger — mobile only */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden btn-ghost p-2 rounded-xl"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      {/* Platform name — mobile only */}
      <div className="flex items-center gap-2 lg:hidden">
        <div className="w-7 h-7 bg-gradient-to-br from-green-500 to-emerald-700 rounded-lg flex items-center justify-center">
          <ShieldCheck size={14} className="text-white" />
        </div>
        <span className="font-bold text-sm text-slate-900">CipherShield</span>
      </div>

      {/* Page title — desktop */}
      <div className="hidden lg:flex items-center gap-2 text-sm">
        <span className="text-slate-400">Platform</span>
        <span className="text-slate-300">/</span>
        <span className="font-semibold text-slate-900">{pageTitle}</span>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Status chip with live pulse */}
      <div className="flex items-center gap-2 text-xs font-medium text-slate-600 bg-white border border-slate-200/80 shadow-sm rounded-full px-3 py-1.5">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
        </span>
        <span>Sandbox Mode</span>
      </div>
    </header>
  );
}
