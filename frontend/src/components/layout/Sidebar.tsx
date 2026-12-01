import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Lock,
  ShieldCheck,
  Hash,
  KeyRound,
  X,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { label: 'Dashboard',              path: '/',          Icon: LayoutDashboard },
  { label: 'Classical Cryptography', path: '/classical', Icon: Lock },
  { label: 'Modern Cryptography',    path: '/modern',    Icon: ShieldCheck },
  { label: 'SHA-256',                path: '/sha256',    Icon: Hash },
  { label: 'AI Password Analyzer',   path: '/password',  Icon: KeyRound },
];

export default function Sidebar({ open, onClose }: SidebarProps) {
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm z-20 lg:hidden transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md
          border-r border-slate-200/80 dark:border-neutral-800/90
          z-30 flex flex-col sidebar-transition
          lg:static lg:translate-x-0 lg:z-auto
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-slate-100 dark:border-neutral-800/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-700 rounded-xl flex items-center justify-center shadow-sm shadow-green-600/25">
              <ShieldCheck size={17} className="text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-slate-900 dark:text-white leading-none">
                CipherShield
              </span>
              <span className="text-[10px] font-medium text-green-600 dark:text-green-400 mt-1">
                Security Suite
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden btn-ghost p-1.5 rounded-lg"
            aria-label="Close menu"
          >
            <X size={16} />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto py-5 px-3.5">
          <div className="mb-2.5 px-2.5">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              Workspace
            </span>
          </div>

          <ul className="space-y-1">
            {NAV_ITEMS.map(({ label, path, Icon }) => {
              const isActive =
                path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(path);

              return (
                <li key={path}>
                  <NavLink
                    to={path}
                    onClick={onClose}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                      transition-all duration-150 group relative
                      ${isActive
                        ? 'bg-green-50/90 text-green-800 shadow-sm ring-1 ring-green-500/20 dark:bg-green-500/10 dark:text-green-300 dark:ring-green-500/30'
                        : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-neutral-800/70 dark:hover:text-slate-100'}
                    `}
                  >
                    <div
                      className={`p-1.5 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-green-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-slate-700 dark:bg-neutral-800 dark:text-slate-400 dark:group-hover:bg-neutral-700 dark:group-hover:text-slate-200'
                      }`}
                    >
                      <Icon size={14} />
                    </div>
                    <span className="truncate">{label}</span>
                    {isActive && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]" />
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-3.5 shrink-0">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-neutral-950/80 border border-slate-200/70 dark:border-neutral-800">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Sparkles size={13} className="text-green-600 dark:text-green-400" />
              <span>CipherShield v1.0</span>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
              Cryptography &amp; AI security workbench.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
