import React, { useState } from 'react';
import { Copy, Check, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import type { NotificationLevel } from '../../types';

// ─────────────────────────────────────────────────────────────────────────────
// CopyButton
// ─────────────────────────────────────────────────────────────────────────────

interface CopyButtonProps {
  text: string;
  className?: string;
}

export function CopyButton({ text, className = '' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all duration-150 ${
        copied
          ? 'bg-green-50 text-green-700 border-green-200'
          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
      } ${className}`}
      disabled={!text}
      title="Copy to clipboard"
    >
      {copied ? (
        <>
          <Check size={13} className="text-green-600" />
          <span>Copied!</span>
        </>
      ) : (
        <>
          <Copy size={13} />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ResultBox
// ─────────────────────────────────────────────────────────────────────────────

interface ResultBoxProps {
  value: string;
  label?: string;
  placeholder?: string;
}

export function ResultBox({ value, label = 'Result', placeholder = 'Output will appear here' }: ResultBoxProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="section-label mb-0">{label}</span>
        {value && <CopyButton text={value} />}
      </div>
      <div className={`result-box ${!value ? 'text-slate-500 italic' : ''}`}>
        {value || placeholder}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ModeToggle (Modern Segmented Control)
// ─────────────────────────────────────────────────────────────────────────────

interface ModeToggleProps {
  value: 'encrypt' | 'decrypt';
  onChange: (v: 'encrypt' | 'decrypt') => void;
}

export function ModeToggle({ value, onChange }: ModeToggleProps) {
  return (
    <div className="inline-flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/60">
      {(['encrypt', 'decrypt'] as const).map((mode) => (
        <button
          key={mode}
          onClick={() => onChange(mode)}
          className={`toggle-btn capitalize ${value === mode ? 'toggle-btn-active' : 'toggle-btn-inactive'}`}
        >
          {mode}
        </button>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Alert / StatusBanner
// ─────────────────────────────────────────────────────────────────────────────

const ALERT_STYLES: Record<NotificationLevel, { bg: string; border: string; text: string; icon: React.ReactNode }> = {
  info:    { bg: 'bg-sky-50/80',    border: 'border-sky-200/80',    text: 'text-sky-800',    icon: <Info size={16} className="text-sky-600" /> },
  success: { bg: 'bg-green-50/80',  border: 'border-green-200/80',  text: 'text-green-800',  icon: <CheckCircle size={16} className="text-green-600" /> },
  error:   { bg: 'bg-rose-50/80',   border: 'border-rose-200/80',   text: 'text-rose-800',   icon: <AlertCircle size={16} className="text-rose-600" /> },
  warning: { bg: 'bg-amber-50/80',  border: 'border-amber-200/80',  text: 'text-amber-800',  icon: <AlertTriangle size={16} className="text-amber-600" /> },
};

interface AlertProps {
  level: NotificationLevel;
  message: string;
}

export function Alert({ level, message }: AlertProps) {
  const s = ALERT_STYLES[level];
  return (
    <div className={`flex items-start gap-3 p-3.5 rounded-xl border text-sm ${s.bg} ${s.border} ${s.text}`}>
      <span className="mt-0.5 shrink-0">{s.icon}</span>
      <span className="leading-relaxed">{message}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LoadingSpinner
// ─────────────────────────────────────────────────────────────────────────────

export function LoadingSpinner({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className="animate-spin"
      aria-label="Loading"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4" strokeDashoffset="10" strokeLinecap="round" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PageHeader
// ─────────────────────────────────────────────────────────────────────────────

interface PageHeaderProps {
  title: string;
  description?: string;
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="mb-7">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      {description && <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{description}</p>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FeatureBadge
// ─────────────────────────────────────────────────────────────────────────────

export function FeatureBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center text-[11px] font-semibold bg-green-50 text-green-700 border border-green-200/80 rounded-full px-2.5 py-0.5">
      {label}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SectionDivider
// ─────────────────────────────────────────────────────────────────────────────

export function SectionDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 my-6">
      <div className="flex-1 h-px bg-slate-200/80" />
      <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">{label}</span>
      <div className="flex-1 h-px bg-slate-200/80" />
    </div>
  );
}
