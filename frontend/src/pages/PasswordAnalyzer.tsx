import { useState, useRef, useEffect } from 'react';
import {
  Eye,
  EyeOff,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { mockAnalyzePassword } from '../data/mockData';
import {
  PageHeader,
  Alert,
  LoadingSpinner,
  SectionDivider,
} from '../components/ui';
import type { PasswordAnalysisResponse, PasswordStrength } from '../types';

const STRENGTH_CONFIG: Record<
  PasswordStrength,
  { label: string; color: string; barColor: string; bg: string; border: string; badgeBg: string; Icon: LucideIcon }
> = {
  weak: {
    label: 'Weak',
    color: 'text-rose-600',
    barColor: 'bg-rose-500',
    bg: 'bg-rose-50/60',
    border: 'border-rose-200',
    badgeBg: 'bg-rose-100 text-rose-700',
    Icon: ShieldOff,
  },
  moderate: {
    label: 'Moderate',
    color: 'text-amber-600',
    barColor: 'bg-amber-400',
    bg: 'bg-amber-50/60',
    border: 'border-amber-200',
    badgeBg: 'bg-amber-100 text-amber-800',
    Icon: ShieldAlert,
  },
  strong: {
    label: 'Strong',
    color: 'text-green-600',
    barColor: 'bg-green-500',
    bg: 'bg-green-50/60',
    border: 'border-green-200',
    badgeBg: 'bg-green-100 text-green-700',
    Icon: ShieldCheck,
  },
};

function StrengthBar({ score, barColor }: { score: number; barColor: string }) {
  return (
    <div className="w-full h-2.5 bg-slate-200/70 rounded-full overflow-hidden">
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
    : score >= 40 ? 'bg-amber-400'
    : 'bg-rose-400';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-mono font-semibold text-slate-800 tabular-nums">{score}%</span>
      </div>
      <StrengthBar score={score} barColor={color} />
    </div>
  );
}

export default function PasswordAnalyzer() {
  const [password, setPassword]   = useState('');
  const [showPwd, setShowPwd]     = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [result, setResult]       = useState<PasswordAnalysisResponse | null>(null);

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
        description="Evaluate password entropy, pattern vulnerabilities, and crack resistance using AI."
      />

      <div className="panel-surface space-y-6">
        <Alert
          level="info"
          message="Privacy First: Passwords are evaluated in-memory and are never logged or persisted."
        />

        {/* Password input */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="section-label mb-0" htmlFor="password-input">
              Target Password
            </label>
            {password && (
              <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                {password.length} chars
              </span>
            )}
          </div>
          <div className="relative">
            <input
              id="password-input"
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={(e) => { setPassword(e.target.value); setResult(null); }}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAnalyze(); }}
              className="input-field pr-11 font-mono tracking-wider text-base py-3"
              placeholder="Type or paste a password to audit…"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPwd(!showPwd)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
              aria-label={showPwd ? 'Hide password' : 'Show password'}
            >
              {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        {error && <Alert level="error" message={error} />}

        {/* Actions */}
        <div className="flex gap-2.5">
          <button
            onClick={handleAnalyze}
            disabled={loading || !password}
            className="btn-primary flex items-center gap-2"
          >
            {loading ? <LoadingSpinner size={14} /> : <Sparkles size={14} />}
            {loading ? 'Analyzing Entropy…' : 'Analyze Password'}
          </button>
          {password && (
            <button onClick={handleClear} className="btn-secondary">
              Clear
            </button>
          )}
        </div>

        {/* Results */}
        {result && cfg && (
          <div className="space-y-6 pt-2">
            <SectionDivider label="Security Audit Report" />

            {/* Strength card */}
            <div className={`p-5 rounded-2xl border ${cfg.bg} ${cfg.border}`}>
              <div className="flex items-center gap-3.5 mb-4">
                <div className={`w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center ${cfg.color}`}>
                  <cfg.Icon size={24} />
                </div>
                <div>
                  <span className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mb-1 ${cfg.badgeBg}`}>
                    Rating
                  </span>
                  <p className={`text-xl font-bold leading-none ${cfg.color}`}>{cfg.label}</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-xs font-medium text-slate-500">Security Score</p>
                  <p className={`text-2xl font-extrabold tabular-nums ${cfg.color}`}>
                    {result.score}<span className="text-sm font-normal text-slate-400">/100</span>
                  </p>
                </div>
              </div>
              <StrengthBar score={result.score} barColor={cfg.barColor} />
              <div className="flex items-center gap-2 mt-3.5 text-xs text-slate-600 bg-white/70 w-fit px-3 py-1.5 rounded-lg border border-slate-200/50">
                <Clock size={13} className="text-slate-500" />
                <span>Estimated brute-force time:</span>
                <span className="font-mono font-semibold text-slate-900">{result.estimatedCrackTime}</span>
              </div>
            </div>

            {/* Features checklist (2-column grid) */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3">Criteria Checklist</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {result.features.map((f) => (
                  <div
                    key={f.label}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-medium ${
                      f.present
                        ? 'bg-green-50/40 border-green-200/70 text-slate-800'
                        : 'bg-slate-50/70 border-slate-200/60 text-slate-400'
                    }`}
                  >
                    {f.present ? (
                      <CheckCircle2 size={15} className="text-green-600 shrink-0" />
                    ) : (
                      <XCircle size={15} className="text-slate-300 shrink-0" />
                    )}
                    <span>{f.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Confidence scores */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <h3 className="text-sm font-bold text-slate-900">AI Model Confidence</h3>
                <span className="text-[10px] text-slate-500 bg-slate-100 border border-slate-200/80 rounded-full px-2 py-0.5 font-medium">
                  Simulated
                </span>
              </div>
              <div className="space-y-3.5 p-4 bg-slate-50/80 border border-slate-200/70 rounded-xl">
                {result.confidenceScores.map((cs) => (
                  <ConfidenceRow key={cs.label} label={cs.label} score={cs.score} />
                ))}
              </div>
            </div>

            {/* Recommendations */}
            {result.recommendations.length > 0 ? (
              <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/70">
                <h3 className="text-sm font-bold text-slate-900 mb-2.5">Actionable Recommendations</h3>
                <ul className="space-y-2">
                  {result.recommendations.map((rec) => (
                    <li key={rec} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <Alert level="success" message="Excellent! Your password satisfies all modern security benchmarks." />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
