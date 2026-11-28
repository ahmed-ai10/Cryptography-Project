import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, Hash, KeyRound, ArrowRight, ShieldAlert } from 'lucide-react';
import { TOOL_CARDS } from '../data/mockData';
import { FeatureBadge } from '../components/ui';
import type { ToolCard } from '../types';

const ICONS: Record<string, React.ReactNode> = {
  classical: <Lock size={22} className="text-green-600" />,
  modern:    <ShieldCheck size={22} className="text-green-600" />,
  sha256:    <Hash size={22} className="text-green-600" />,
  password:  <KeyRound size={22} className="text-green-600" />,
};

function ToolCardItem({ card }: { card: ToolCard }) {
  const navigate = useNavigate();

  return (
    <div className="card flex flex-col gap-4 group">
      {/* Icon + badge */}
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center border border-green-100">
          {ICONS[card.id]}
        </div>
        {card.badge && <FeatureBadge label={card.badge} />}
      </div>

      {/* Title + description */}
      <div className="flex-1">
        <h3 className="font-semibold text-sm text-black">{card.title}</h3>
        <p className="mt-1 text-sm text-gray-500 leading-relaxed">{card.description}</p>
      </div>

      {/* CTA */}
      <button
        onClick={() => navigate(card.path)}
        className="btn-primary flex items-center justify-center gap-2 w-full"
      >
        Open tool
        <ArrowRight size={14} />
      </button>
    </div>
  );
}

export default function Dashboard() {
  return (
    <div>
      {/* Welcome */}
      <div className="mb-8 pb-6 border-b border-gray-100">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 bg-green-600 rounded-lg flex items-center justify-center">
            <ShieldAlert size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-black">CipherShield</h1>
            <p className="text-xs text-gray-400">Cryptography &amp; Security Platform</p>
          </div>
        </div>
        <p className="text-sm text-gray-600 max-w-2xl leading-relaxed">
          Explore classical and modern cryptographic algorithms, generate secure hashes, and
          evaluate password strength — all in one place. Select a tool below to get started.
        </p>
        <div className="mt-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
            Running in mock mode — no backend connected
          </span>
        </div>
      </div>

      {/* Tools grid */}
      <div>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
          Available Tools
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TOOL_CARDS.map((card) => (
            <ToolCardItem key={card.id} card={card} />
          ))}
        </div>
      </div>

      {/* Info footer */}
      <div className="mt-10 p-4 bg-gray-50 border border-gray-100 rounded-lg">
        <h3 className="text-xs font-semibold text-gray-700 mb-1.5">About this platform</h3>
        <p className="text-xs text-gray-500 leading-relaxed">
          CipherShield is a frontend-only prototype. All cryptographic operations currently use
          mock responses. Connect a FastAPI backend to process real encryption, decryption, hashing,
          and AI analysis. Each tool is designed around typed request/response interfaces for seamless
          API integration.
        </p>
      </div>
    </div>
  );
}
