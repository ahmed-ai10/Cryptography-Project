import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, Hash, KeyRound, ArrowUpRight, Sparkles, Terminal } from 'lucide-react';
import { TOOL_CARDS } from '../data/mockData';
import { FeatureBadge } from '../components/ui';
import type { ToolCard } from '../types';

const ICONS: Record<string, React.ReactNode> = {
  classical: <Lock size={20} className="text-green-600 dark:text-green-400" />,
  modern:    <ShieldCheck size={20} className="text-green-600 dark:text-green-400" />,
  sha256:    <Hash size={20} className="text-green-600 dark:text-green-400" />,
  password:  <KeyRound size={20} className="text-green-600 dark:text-green-400" />,
};

function ToolCardItem({ card }: { card: ToolCard }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(card.path)}
      className="card flex flex-col gap-4 group cursor-pointer relative overflow-hidden"
    >
      {/* Top highlight bar on hover */}
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-green-400 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Icon + badge */}
      <div className="flex items-start justify-between">
        <div className="w-11 h-11 bg-green-50/80 group-hover:bg-green-100/80 dark:bg-green-500/10 dark:group-hover:bg-green-500/20 rounded-xl flex items-center justify-center border border-green-200/60 dark:border-green-500/20 transition-colors">
          {ICONS[card.id]}
        </div>
        <div className="flex items-center gap-2">
          {card.badge && <FeatureBadge label={card.badge} />}
          <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-neutral-800 group-hover:bg-green-600 group-hover:text-white text-slate-400 flex items-center justify-center transition-all">
            <ArrowUpRight size={15} />
          </div>
        </div>
      </div>

      {/* Title + description */}
      <div className="flex-1">
        <h3 className="font-semibold text-base text-slate-900 dark:text-white group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors">
          {card.title}
        </h3>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{card.description}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Modern Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-slate-900 dark:bg-neutral-900 dark:border dark:border-neutral-800 p-7 sm:p-8 text-white shadow-elevated">
        {/* Decorative gradient orbs */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-green-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-emerald-500/10 blur-2xl" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-medium text-emerald-300 mb-4">
            <Sparkles size={13} />
            <span>Cryptography &amp; AI Security Workbench</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Welcome to CipherShield
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Explore historical and modern encryption standards, generate cryptographic digests, and
            audit password resilience with AI-powered intelligence.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-400/20 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Connected to FastAPI Cryptography & ML Backend
            </span>
          </div>
        </div>
      </div>

      {/* Tools grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            Cryptographic Modules
          </h2>
          <span className="text-xs text-slate-400">{TOOL_CARDS.length} tools available</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {TOOL_CARDS.map((card) => (
            <ToolCardItem key={card.id} card={card} />
          ))}
        </div>
      </div>

      {/* Info footer */}
      <div className="p-5 bg-white dark:bg-neutral-900/90 border border-slate-200/80 dark:border-neutral-800 rounded-2xl shadow-soft flex items-start gap-3.5">
        <div className="p-2 rounded-xl bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-slate-300 shrink-0 mt-0.5">
          <Terminal size={16} />
        </div>
        <div>
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            Architecture Note
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
            CipherShield is architected with strongly-typed request/response interfaces, ready to
            plug directly into a FastAPI backend for real-time encryption, hashing, and ML inference.
          </p>
        </div>
      </div>
    </div>
  );
}
