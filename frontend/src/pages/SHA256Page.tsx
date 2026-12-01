import { useState } from 'react';
import { CheckCircle2, XCircle, Trash2, Hash, ShieldCheck } from 'lucide-react';
import { mockSHA256, mockVerifySHA256 } from '../data/mockData';
import {
  PageHeader,
  Alert,
  LoadingSpinner,
  SectionDivider,
  CopyButton,
} from '../components/ui';

export default function SHA256Page() {
  // ── Hash section ──────────────────────────────────────────────────────────
  const [hashInput, setHashInput]   = useState('');
  const [hashResult, setHashResult] = useState('');
  const [hashLoading, setHashLoading] = useState(false);
  const [hashError, setHashError]   = useState('');

  const handleGenerateHash = async () => {
    setHashError('');
    setHashResult('');
    setHashLoading(true);
    try {
      const res = await mockSHA256(hashInput);
      setHashResult(res.hash);
    } catch (e) {
      setHashError(e instanceof Error ? e.message : 'Failed to generate hash.');
    } finally {
      setHashLoading(false);
    }
  };

  const handleClearHash = () => {
    setHashInput('');
    setHashResult('');
    setHashError('');
  };

  // ── Verify section ────────────────────────────────────────────────────────
  const [verifyText, setVerifyText]       = useState('');
  const [verifyHash, setVerifyHash]       = useState('');
  const [verifyResult, setVerifyResult]   = useState<boolean | null>(null);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError]     = useState('');

  const handleVerify = async () => {
    setVerifyError('');
    setVerifyResult(null);
    setVerifyLoading(true);
    try {
      const res = await mockVerifySHA256(verifyText, verifyHash);
      setVerifyResult(res.match);
    } catch (e) {
      setVerifyError(e instanceof Error ? e.message : 'Verification failed.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleClearVerify = () => {
    setVerifyText('');
    setVerifyHash('');
    setVerifyResult(null);
    setVerifyError('');
  };

  return (
    <div>
      <PageHeader
        title="SHA-256 Hashing"
        description="Generate deterministic 256-bit cryptographic digests and verify data integrity."
      />

      <div className="space-y-6">
        {/* ── Hash Generator ──────────────────────────────────────────────── */}
        <section className="panel-surface space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-green-50 border border-green-200/70 flex items-center justify-center text-green-600">
              <Hash size={16} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Digest Generator</h2>
              <p className="text-xs text-slate-500">Compute a unique 64-character hex digest for any payload.</p>
            </div>
          </div>

          <div>
            <label className="section-label block mb-1.5" htmlFor="hash-input">
              Input Payload
            </label>
            <textarea
              id="hash-input"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              className="textarea-field"
              rows={4}
              placeholder="Enter text or payload to hash…"
            />
          </div>

          {hashError && <Alert level="error" message={hashError} />}

          <div className="flex gap-2.5">
            <button
              onClick={handleGenerateHash}
              disabled={hashLoading}
              className="btn-primary flex items-center gap-2"
            >
              {hashLoading && <LoadingSpinner size={14} />}
              {hashLoading ? 'Hashing…' : 'Generate SHA-256'}
            </button>
            <button onClick={handleClearHash} className="btn-secondary flex items-center gap-2">
              <Trash2 size={14} /> Clear
            </button>
          </div>

          {/* Result */}
          {hashResult && (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="section-label mb-0">SHA-256 Hex Digest</span>
                <CopyButton text={hashResult} />
              </div>
              <div className="result-box text-xs sm:text-sm min-h-[60px] flex items-center">
                {hashResult}
              </div>
            </div>
          )}
        </section>

        {/* ── Hash Verifier ───────────────────────────────────────────────── */}
        <section className="panel-surface space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-green-50 border border-green-200/70 flex items-center justify-center text-green-600">
              <ShieldCheck size={16} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Integrity Verifier</h2>
              <p className="text-xs text-slate-500">
                Confirm that data has not been altered by comparing against an expected SHA-256 hash.
              </p>
            </div>
          </div>

          <div>
            <label className="section-label block mb-1.5" htmlFor="verify-text">
              Original Text
            </label>
            <textarea
              id="verify-text"
              value={verifyText}
              onChange={(e) => { setVerifyText(e.target.value); setVerifyResult(null); }}
              className="textarea-field"
              rows={3}
              placeholder="Enter the original text…"
            />
          </div>

          <div>
            <label className="section-label block mb-1.5" htmlFor="verify-hash">
              Expected SHA-256 Hash
            </label>
            <input
              id="verify-hash"
              type="text"
              value={verifyHash}
              onChange={(e) => { setVerifyHash(e.target.value); setVerifyResult(null); }}
              className="input-field font-mono text-xs"
              placeholder="Paste the 64-character SHA-256 hash to compare against…"
            />
          </div>

          {verifyError && <Alert level="error" message={verifyError} />}

          <div className="flex gap-2.5">
            <button
              onClick={handleVerify}
              disabled={verifyLoading}
              className="btn-primary flex items-center gap-2"
            >
              {verifyLoading && <LoadingSpinner size={14} />}
              {verifyLoading ? 'Verifying…' : 'Verify Integrity'}
            </button>
            <button onClick={handleClearVerify} className="btn-secondary flex items-center gap-2">
              <Trash2 size={14} /> Clear
            </button>
          </div>

          {/* Verification result */}
          {verifyResult !== null && (
            <div
              className={`flex items-center gap-3.5 p-4 rounded-xl border ${
                verifyResult
                  ? 'bg-green-50/70 border-green-200'
                  : 'bg-rose-50/70 border-rose-200'
              }`}
            >
              {verifyResult ? (
                <CheckCircle2 size={22} className="text-green-600 shrink-0" />
              ) : (
                <XCircle size={22} className="text-rose-500 shrink-0" />
              )}
              <div>
                <p className={`font-bold text-sm ${verifyResult ? 'text-green-800' : 'text-rose-800'}`}>
                  {verifyResult ? 'Hashes match — Data integrity verified' : 'Hashes do not match — Data may be tampered'}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {verifyResult
                    ? 'The computed SHA-256 digest of the input matches the expected hash.'
                    : 'The computed digest differs from the expected hash provided.'}
                </p>
              </div>
            </div>
          )}
        </section>

        <SectionDivider label="Cryptographic Properties" />
        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-soft text-xs text-slate-600 leading-relaxed">
          SHA-256 (Secure Hash Algorithm 256-bit) produces a fixed-length 64-character hexadecimal digest
          from any input. As a cryptographic one-way function, the original input cannot be reversed from
          the digest, and even a single-bit change triggers a completely different output (avalanche effect).
        </div>
      </div>
    </div>
  );
}
