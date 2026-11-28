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
      className={`btn-ghost flex items-center gap-1.5 text-xs ${className}`}
      disabled={!text}
      title="Copy to clipboard"
    >
      {copied ? (
        <>
          <Check size={13} className="text-green-600" />
          <span className="text-green-600">Copied</span>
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
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="section-label">{label}</span>
        {value && <CopyButton text={value} />}
      </div>
      <div className={`result-box ${!value ? 'text-gray-400 italic' : ''}`}>
        {value || placeholder}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ModeToggle
// ─────────────────────────────────────────────────────────────────────────────

interface ModeToggleProps {
  value: 'encrypt' | 'decrypt';
  onChange: (v: 'encrypt' | 'decrypt') => void;
}

export function ModeToggle({ value, onChange }: ModeToggleProps) {
  return (
    <div className="flex items-center bg-gray-100 p-0.5 rounded-md w-fit">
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
  info:    { bg: 'bg-blue-50',   border: 'border-blue-200',  text: 'text-blue-800',  icon: <Info size={15} /> },
  success: { bg: 'bg-green-50',  border: 'border-green-200', text: 'text-green-800', icon: <CheckCircle size={15} /> },
  error:   { bg: 'bg-red-50',    border: 'border-red-200',   text: 'text-red-800',   icon: <AlertCircle size={15} /> },
  warning: { bg: 'bg-yellow-50', border: 'border-yellow-200',text: 'text-yellow-800',icon: <AlertTriangle size={15} /> },
};

interface AlertProps {
  level: NotificationLevel;
  message: string;
}

export function Alert({ level, message }: AlertProps) {
  const s = ALERT_STYLES[level];
  return (
    <div className={`flex items-start gap-2.5 p-3 rounded-md border text-sm ${s.bg} ${s.border} ${s.text}`}>
      <span className="mt-0.5 shrink-0">{s.icon}</span>
      <span>{message}</span>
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
    <div className="mb-6 pb-5 border-b border-gray-100">
      <h1 className="text-xl font-semibold text-black">{title}</h1>
      {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FeatureBadge
// ─────────────────────────────────────────────────────────────────────────────

export function FeatureBadge({ label }: { label: string }) {
  return (
    <span className="inline-block text-xs font-medium bg-green-50 text-green-700 border border-green-200 rounded px-2 py-0.5">
      {label}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SectionDivider
// ─────────────────────────────────────────────────────────────────────────────

export function SectionDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 my-5">
      <div className="flex-1 h-px bg-gray-100" />
      <span className="text-xs text-gray-400 font-medium">{label}</span>
      <div className="flex-1 h-px bg-gray-100" />
    </div>
  );
}
