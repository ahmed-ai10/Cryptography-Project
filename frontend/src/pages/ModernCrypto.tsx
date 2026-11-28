import { useState } from 'react';
import { RefreshCw, Trash2, Eye, EyeOff } from 'lucide-react';
import {
  mockAES,
  mockRSA,
  mockGenerateRSAKeyPair,
  generateMockAESKey,
} from '../data/mockData';
import {
  PageHeader,
  ModeToggle,
  ResultBox,
  Alert,
  LoadingSpinner,
  SectionDivider,
} from '../components/ui';
import type { CryptoMode, RSAKeyPair } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// AES Panel
// ─────────────────────────────────────────────────────────────────────────────

function AESPanel() {
  const [mode, setMode]           = useState<CryptoMode>('encrypt');
  const [inputText, setInputText] = useState('');
  const [aesKey, setAesKey]       = useState('');
  const [showKey, setShowKey]     = useState(false);
  const [result, setResult]       = useState('');
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');

  const handleGenKey = () => setAesKey(generateMockAESKey());

  const handleSubmit = async () => {
    setError('');
    setResult('');
    setLoading(true);
    try {
      const res = await mockAES(mode, inputText, aesKey);
      setResult(res.result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setInputText('');
    setResult('');
    setError('');
  };

  return (
    <div className="space-y-5">
      {/* Mode */}
      <div>
        <span className="section-label block mb-2">Operation</span>
        <ModeToggle value={mode} onChange={setMode} />
      </div>

      {/* AES key */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="section-label" htmlFor="aes-key">AES-256 Key</label>
          <button
            onClick={handleGenKey}
            className="btn-ghost flex items-center gap-1.5 text-xs"
          >
            <RefreshCw size={12} />
            Generate key
          </button>
        </div>
        <div className="relative">
          <input
            id="aes-key"
            type={showKey ? 'text' : 'password'}
            value={aesKey}
            onChange={(e) => setAesKey(e.target.value)}
            className="input-field pr-10 font-mono"
            placeholder="Paste or generate a 32-character key…"
          />
          <button
            type="button"
            onClick={() => setShowKey(!showKey)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label={showKey ? 'Hide key' : 'Show key'}
          >
            {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
        <p className="mt-1 text-xs text-gray-400">Must be 32 characters for AES-256.</p>
      </div>

      {/* Text input */}
      <div>
        <label className="section-label block mb-1.5" htmlFor="aes-input">
          {mode === 'encrypt' ? 'Plaintext' : 'Ciphertext'}
        </label>
        <textarea
          id="aes-input"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="textarea-field"
          rows={4}
          placeholder={mode === 'encrypt' ? 'Enter text to encrypt…' : 'Enter encrypted text to decrypt…'}
        />
      </div>

      {error && <Alert level="error" message={error} />}

      {/* Actions */}
      <div className="flex gap-2">
        <button onClick={handleSubmit} disabled={loading} className="btn-primary flex items-center gap-2">
          {loading && <LoadingSpinner size={14} />}
          {loading ? 'Processing…' : mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}
        </button>
        <button onClick={handleClear} className="btn-secondary flex items-center gap-2">
          <Trash2 size={14} /> Clear
        </button>
      </div>

      {result && (
        <ResultBox
          value={result}
          label={mode === 'encrypt' ? 'Encrypted output' : 'Decrypted output'}
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// RSA Panel
// ─────────────────────────────────────────────────────────────────────────────

function RSAPanel() {
  const [mode, setMode]         = useState<CryptoMode>('encrypt');
  const [inputText, setInputText] = useState('');
  const [keyPair, setKeyPair]   = useState<RSAKeyPair | null>(null);
  const [genLoading, setGenLoading] = useState(false);
  const [result, setResult]     = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const handleGenerateKeys = async () => {
    setGenLoading(true);
    setError('');
    try {
      const kp = await mockGenerateRSAKeyPair();
      setKeyPair(kp);
      setResult('');
    } catch {
      setError('Key generation failed.');
    } finally {
      setGenLoading(false);
    }
  };

  const handleSubmit = async () => {
    setError('');
    setResult('');
    setLoading(true);
    try {
      const res = await mockRSA(mode, inputText);
      setResult(res.result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Mode */}
      <div>
        <span className="section-label block mb-2">Operation</span>
        <ModeToggle value={mode} onChange={setMode} />
      </div>

      {/* Key generation */}
      <div className="p-4 border border-dashed border-gray-200 rounded-lg space-y-3 bg-gray-50/60">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">RSA Key Pair</span>
          <button
            onClick={handleGenerateKeys}
            disabled={genLoading}
            className="btn-primary flex items-center gap-2 text-xs py-1.5 px-3"
          >
            {genLoading ? <LoadingSpinner size={12} /> : <RefreshCw size={12} />}
            {genLoading ? 'Generating…' : 'Generate key pair'}
          </button>
        </div>

        {keyPair ? (
          <div className="space-y-3">
            <div>
              <span className="section-label block mb-1">Public Key</span>
              <textarea
                readOnly
                value={keyPair.publicKey}
                className="textarea-field text-xs bg-white"
                rows={4}
              />
            </div>
            <div>
              <span className="section-label block mb-1">Private Key</span>
              <textarea
                readOnly
                value={keyPair.privateKey}
                className="textarea-field text-xs bg-white"
                rows={4}
              />
            </div>
          </div>
        ) : (
          <p className="text-xs text-gray-400 italic">
            Generate a key pair to use RSA encryption/decryption.
          </p>
        )}
      </div>

      {/* Text input */}
      <div>
        <label className="section-label block mb-1.5" htmlFor="rsa-input">
          {mode === 'encrypt' ? 'Plaintext' : 'Ciphertext'}
        </label>
        <textarea
          id="rsa-input"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="textarea-field"
          rows={4}
          placeholder={mode === 'encrypt' ? 'Enter text to encrypt…' : 'Enter encrypted text to decrypt…'}
        />
      </div>

      {error && <Alert level="error" message={error} />}

      <div className="flex gap-2">
        <button onClick={handleSubmit} disabled={loading} className="btn-primary flex items-center gap-2">
          {loading && <LoadingSpinner size={14} />}
          {loading ? 'Processing…' : mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}
        </button>
      </div>

      {result && (
        <ResultBox
          value={result}
          label={mode === 'encrypt' ? 'Encrypted output' : 'Decrypted output'}
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ModernCrypto Page
// ─────────────────────────────────────────────────────────────────────────────

type Tab = 'aes' | 'rsa';

export default function ModernCrypto() {
  const [tab, setTab] = useState<Tab>('aes');

  return (
    <div>
      <PageHeader
        title="Modern Cryptography"
        description="Industry-standard symmetric (AES) and asymmetric (RSA) encryption."
      />

      {/* Tab switcher */}
      <div className="flex border-b border-gray-100 mb-6">
        {(['aes', 'rsa'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors duration-100 ${
              tab === t
                ? 'border-green-600 text-green-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Panel */}
      {tab === 'aes' ? <AESPanel /> : <RSAPanel />}

      <SectionDivider label="Info" />
      <div className="p-3 bg-gray-50 border border-gray-100 rounded-md text-xs text-gray-500 leading-relaxed">
        {tab === 'aes' ? (
          'AES (Advanced Encryption Standard) uses a symmetric key — the same key encrypts and decrypts. AES-256 uses a 256-bit (32-byte) key and is widely considered unbreakable with current computing power.'
        ) : (
          'RSA is an asymmetric algorithm: encrypt with the public key, decrypt with the private key. Keep the private key secret. RSA is slower than AES and is typically used to exchange symmetric keys rather than to encrypt bulk data.'
        )}
      </div>
    </div>
  );
}
