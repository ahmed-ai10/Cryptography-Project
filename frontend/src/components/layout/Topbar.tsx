
import { Menu, ShieldCheck } from 'lucide-react';
import { useLocation } from 'react-router-dom';

interface TopbarProps {
  onMenuToggle: () => void;
}

const PAGE_TITLES: Record<string, string> = {
  '/':          'Dashboard',
  '/classical': 'Classical Cryptography',
  '/modern':    'Modern Cryptography',
  '/sha256':    'SHA-256 Hashing',
  '/password':  'AI Password Analyzer',
};

export default function Topbar({ onMenuToggle }: TopbarProps) {
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] ?? 'CipherShield';

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 gap-3 shrink-0">
      {/* Hamburger — mobile only */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden btn-ghost p-1.5 rounded"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      {/* Platform name — mobile only (desktop shows it in sidebar) */}
      <div className="flex items-center gap-2 lg:hidden">
        <div className="w-6 h-6 bg-green-600 rounded flex items-center justify-center">
          <ShieldCheck size={13} className="text-white" />
        </div>
        <span className="font-semibold text-sm text-black">CipherShield</span>
      </div>

      {/* Page title — desktop */}
      <span className="hidden lg:block font-medium text-sm text-black">{pageTitle}</span>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Status chip */}
      <div className="flex items-center gap-1.5 text-xs text-gray-500 bg-gray-50 border border-gray-100 rounded px-2.5 py-1">
        <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
        Mock mode active
      </div>
    </header>
  );
}
