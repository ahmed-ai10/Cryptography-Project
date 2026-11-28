import { useState, useRef, useEffect } from 'react';
import { Eye, EyeOff, ShieldAlert, ShieldCheck, ShieldOff, CheckCircle2, XCircle, Clock, type LucideIcon } from 'lucide-react';
import { mockAnalyzePassword } from '../data/mockData';
import {
  PageHeader,
  Alert,
  LoadingSpinner,
  SectionDivider,
} from '../components/ui';
import type { PasswordAnalysisResponse, PasswordStrength } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Strength config
// ─────────────────────────────────────────────────────────────────────────────

const STRENGTH_CONFIG: Record<
  PasswordStrength,
  { label: string; color: string; barColor: string; bg: string; border: string; Icon: LucideIcon }
> = {
  weak: {
    label: 'Weak',
    color: 'text-red-600',
    barColor: 'bg-red-500',
    bg: 'bg-red-50',
    border: 'border-red-200',
    Icon: ShieldOff,
  },
  moderate: {
    label: 'Moderate',
    color: 'text-yellow-600',
    barColor: 'bg-yellow-400',
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    Icon: ShieldAlert,
  },
  strong: {
    label: 'Strong',
    color: 'text-green-600',
    barColor: 'bg-green-500',
    bg: 'bg-green-50',
    border: 'border-green-200',
    Icon: ShieldCheck,
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function StrengthBar({ score, barColor }: { score: number; barColor: string }) {
  return (
    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full strength-bar ${barColor} transition-all duration-500`}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}

function ConfidenceRow({ label, score }: { label: string; score: number }) {
  const color =
    score >= 70 ? 'bg-green-500'
    : score >= 40 ? 'bg-yellow-400'
    : 'bg-red-400';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium text-gray-700 tabular-nums">{score}%</span>
      </div>
      <StrengthBar score={score} barColor={color} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────────────────────

export default function PasswordAnalyzer() {
  const [password, setPassword]   = useState('');
  const [showPwd, setShowPwd]     = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [result, setResult]       = useState<PasswordAnalysisResponse | null>(null);

  // Clear password from state on unmount for safety
  const passwordRef = useRef(password);
  useEffect(() => { passwordRef.current = password; }, [password]);
  useEffect(() => {
    return () => { passwordRef.current = ''; };
  }, []);

  const handleAnalyze = async () => {
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res = await mockAnalyzePassword(password);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setPassword('');
    setResult(null);
    setError('');
  };

  const cfg = result ? STRENGTH_CONFIG[result.strength] : null;

  return (
    <div>
      <PageHeader
        title="AI Password Strength Analyzer"
        description="Evaluate password security using an AI model and get actionable recommendations."
      />

      <div className="space-y-5">
        {/* Privacy notice */}
        <Alert
          level="info"
          message="Your password is analyzed locally and never stored or transmitted beyond this tool."
        />

        {/* Password input */}
        <div>
          <label className="section-label block mb-1.5" htmlFor="password-input">
            Password
          </label>
          <div className="relative">
            <input
              id="password-input"
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={(e) => { setPassword(e.target.value); setResult(null); }}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAnalyze(); }}
              className="input-field pr-10 font-mono tracking-widest"
              placeholder="Enter a password to analyze…"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPwd(!showPwd)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label={showPwd ? 'Hide password' : 'Show password'}
            >
              {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {password && (
            <p className="mt-1 text-xs text-gray-400">
              {password.length} characters
            </p>
          )}
        </div>

        {error && <Alert level="error" message={error} />}

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleAnalyze}
            disabled={loading || !password}
            className="btn-primary flex items-center gap-2"
          >
            {loading && <LoadingSpinner size={14} />}
            {loading ? 'Analyzing…' : 'Analyze password'}
          </button>
          {password && (
            <button onClick={handleClear} className="btn-secondary">
              Clear
            </button>
          )}
        </div>

        {/* ── Results ─────────────────────────────────────────────────── */}
        {result && cfg && (
          <>
            <SectionDivider label="Analysis Results" />

            {/* Strength card */}
            <div className={`p-4 rounded-lg border ${cfg.bg} ${cfg.border}`}>
              <div className="flex items-center gap-3 mb-3">
                <cfg.Icon size={24} className={cfg.color} />
                <div>
                  <p className="text-xs text-gray-500">Password strength</p>
                  <p className={`text-lg font-bold ${cfg.color}`}>{cfg.label}</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-xs text-gray-500">Score</p>
                  <p className={`text-lg font-bold tabular-nums ${cfg.color}`}>{result.score}/100</p>
                </div>
              </div>
              <StrengthBar score={result.score} barColor={cfg.barColor} />
              <div className="flex items-center gap-1.5 mt-2.5 text-xs text-gray-500">
                <Clock size={12} />
                Estimated crack time: <span className="font-medium text-gray-700">{result.estimatedCrackTime}</span>
              </div>
            </div>

            {/* Features checklist */}
            <div>
              <h3 className="text-sm font-semibold text-black mb-3">Security checklist</h3>
              <div className="space-y-2">
                {result.features.map((f) => (
                  <div key={f.label} className="flex items-center gap-2.5">
                    {f.present ? (
                      <CheckCircle2 size={15} className="text-green-600 shrink-0" />
                    ) : (
                      <XCircle size={15} className="text-gray-300 shrink-0" />
                    )}
                    <span className={`text-sm ${f.present ? 'text-gray-700' : 'text-gray-400'}`}>
                      {f.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Confidence scores (mock) */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <h3 className="text-sm font-semibold text-black">AI confidence breakdown</h3>
                <span className="text-[10px] text-gray-400 bg-gray-100 rounded px-1.5 py-0.5 font-medium">
                  mock data
                </span>
              </div>
              <div className="space-y-3 p-4 bg-gray-50 border border-gray-100 rounded-lg">
                {result.confidenceScores.map((cs) => (
                  <ConfidenceRow key={cs.label} label={cs.label} score={cs.score} />
                ))}
              </div>
            </div>

            {/* Recommendations */}
            {result.recommendations.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-black mb-3">Recommendations</h3>
                <ul className="space-y-2">
                  {result.recommendations.map((rec) => (
                    <li key={rec} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-green-500 shrink-0 inline-block" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.recommendations.length === 0 && (
              <Alert level="success" message="Your password meets all security requirements." />
            )}
          </>
        )}
      </div>
    </div>
  );
}
