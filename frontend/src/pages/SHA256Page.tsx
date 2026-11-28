import { useState } from 'react';
import { CheckCircle2, XCircle, Trash2 } from 'lucide-react';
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
        description="Generate cryptographic hashes and verify data integrity."
      />

      {/* ── Hash Generator ──────────────────────────────────────────────── */}
      <section className="space-y-5">
        <h2 className="text-sm font-semibold text-black">Hash Generator</h2>

        <div>
          <label className="section-label block mb-1.5" htmlFor="hash-input">
            Input text
          </label>
          <textarea
            id="hash-input"
            value={hashInput}
            onChange={(e) => setHashInput(e.target.value)}
            className="textarea-field"
            rows={4}
            placeholder="Enter text to hash…"
          />
        </div>

        {hashError && <Alert level="error" message={hashError} />}

        <div className="flex gap-2">
          <button
            onClick={handleGenerateHash}
            disabled={hashLoading}
            className="btn-primary flex items-center gap-2"
          >
            {hashLoading && <LoadingSpinner size={14} />}
            {hashLoading ? 'Hashing…' : 'Generate hash'}
          </button>
          <button onClick={handleClearHash} className="btn-secondary flex items-center gap-2">
            <Trash2 size={14} /> Clear
          </button>
        </div>

        {/* Result */}
        {hashResult && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="section-label">SHA-256 hash</span>
              <CopyButton text={hashResult} />
            </div>
            <div className="result-box text-xs font-mono break-all leading-relaxed text-green-700 bg-green-50 border-green-100">
              {hashResult}
            </div>
          </div>
        )}
      </section>

      <SectionDivider label="Verification" />

      {/* ── Hash Verifier ───────────────────────────────────────────────── */}
      <section className="space-y-5">
        <div>
          <h2 className="text-sm font-semibold text-black mb-0.5">Verify Integrity</h2>
          <p className="text-xs text-gray-500">
            Confirm that a file or message has not been tampered with by comparing hashes.
          </p>
        </div>

        <div>
          <label className="section-label block mb-1.5" htmlFor="verify-text">
            Original text
          </label>
          <textarea
            id="verify-text"
            value={verifyText}
            onChange={(e) => { setVerifyText(e.target.value); setVerifyResult(null); }}
            className="textarea-field"
            rows={4}
            placeholder="Enter the original text…"
          />
        </div>

        <div>
          <label className="section-label block mb-1.5" htmlFor="verify-hash">
            Expected hash
          </label>
          <input
            id="verify-hash"
            type="text"
            value={verifyHash}
            onChange={(e) => { setVerifyHash(e.target.value); setVerifyResult(null); }}
            className="input-field font-mono text-xs"
            placeholder="Paste the SHA-256 hash to compare against…"
          />
        </div>

        {verifyError && <Alert level="error" message={verifyError} />}

        <div className="flex gap-2">
          <button
            onClick={handleVerify}
            disabled={verifyLoading}
            className="btn-primary flex items-center gap-2"
          >
            {verifyLoading && <LoadingSpinner size={14} />}
            {verifyLoading ? 'Verifying…' : 'Verify hash'}
          </button>
          <button onClick={handleClearVerify} className="btn-secondary flex items-center gap-2">
            <Trash2 size={14} /> Clear
          </button>
        </div>

        {/* Verification result */}
        {verifyResult !== null && (
          <div
            className={`flex items-center gap-3 p-4 rounded-lg border ${
              verifyResult
                ? 'bg-green-50 border-green-200'
                : 'bg-red-50 border-red-200'
            }`}
          >
            {verifyResult ? (
              <CheckCircle2 size={22} className="text-green-600 shrink-0" />
            ) : (
              <XCircle size={22} className="text-red-500 shrink-0" />
            )}
            <div>
              <p className={`font-semibold text-sm ${verifyResult ? 'text-green-700' : 'text-red-700'}`}>
                {verifyResult ? 'Hashes match — data is intact' : 'Hashes do not match — data may be modified'}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {verifyResult
                  ? 'The computed hash of the original text matches the expected hash.'
                  : 'The backend will compute the real hash and compare it accurately.'}
              </p>
            </div>
          </div>
        )}
      </section>

      <SectionDivider label="About SHA-256" />
      <div className="p-3 bg-gray-50 border border-gray-100 rounded-md text-xs text-gray-500 leading-relaxed">
        SHA-256 (Secure Hash Algorithm 256-bit) produces a fixed-length 64-character hex digest
        from any input. It is a one-way function — the original text cannot be recovered from the
        hash. Even a single-character change in input produces a completely different hash
        (avalanche effect), making it ideal for data integrity verification.
      </div>
    </div>
  );
}
