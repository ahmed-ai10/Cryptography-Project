
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Lock,
  ShieldCheck,
  Hash,
  KeyRound,
  X,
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
          className="fixed inset-0 bg-black/30 z-20 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-100
          z-30 flex flex-col sidebar-transition
          lg:static lg:translate-x-0 lg:z-auto
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-14 px-5 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-green-600 rounded-md flex items-center justify-center">
              <ShieldCheck size={16} className="text-white" />
            </div>
            <span className="font-semibold text-sm tracking-tight text-black">CipherShield</span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden btn-ghost p-1.5 rounded"
            aria-label="Close menu"
          >
            <X size={16} />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="mb-2 px-2">
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Tools</span>
          </div>

          <ul className="space-y-0.5">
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
                      flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium
                      transition-colors duration-100 group
                      ${isActive
                        ? 'bg-green-50 text-green-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-black'}
                    `}
                  >
                    <Icon
                      size={16}
                      className={isActive ? 'text-green-600' : 'text-gray-400 group-hover:text-gray-600'}
                    />
                    {label}
                    {isActive && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-green-500" />
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-gray-100 px-5 py-3 shrink-0">
          <p className="text-[11px] text-gray-400">CipherShield Platform</p>
          <p className="text-[11px] text-gray-300 mt-0.5">v1.0.0 · Frontend only</p>
        </div>
      </aside>
    </>
  );
}
