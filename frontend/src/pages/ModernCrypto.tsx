import { useState } from 'react';
import { RefreshCw, Trash2, Eye, EyeOff, Key } from 'lucide-react';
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
  CopyButton,
} from '../components/ui';
import type { CryptoMode, RSAKeyPair } from '../types';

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
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
        <div>
          <span className="section-label block mb-2">Operation Mode</span>
          <ModeToggle value={mode} onChange={setMode} />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="section-label mb-0" htmlFor="aes-key">AES-256 Secret Key</label>
            <button
              onClick={handleGenKey}
              className="inline-flex items-center gap-1 text-xs font-medium text-green-600 hover:text-green-700"
            >
              <RefreshCw size={12} />
              Auto-generate
            </button>
          </div>
          <div className="relative">
            <input
              id="aes-key"
              type={showKey ? 'text' : 'password'}
              value={aesKey}
              onChange={(e) => setAesKey(e.target.value)}
              className="input-field pr-10 font-mono"
              placeholder="32-character secret key…"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label={showKey ? 'Hide key' : 'Show key'}
            >
              {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">Requires exactly 32 characters (256-bit).</p>
        </div>
      </div>

      <div>
        <label className="section-label block mb-1.5" htmlFor="aes-input">
          {mode === 'encrypt' ? 'Plaintext Payload' : 'Ciphertext Payload'}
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

      <div className="flex gap-2.5">
        <button onClick={handleSubmit} disabled={loading} className="btn-primary flex items-center gap-2">
          {loading && <LoadingSpinner size={14} />}
          {loading ? 'Processing…' : mode === 'encrypt' ? 'Encrypt with AES' : 'Decrypt with AES'}
        </button>
        <button onClick={handleClear} className="btn-secondary flex items-center gap-2">
          <Trash2 size={14} /> Clear
        </button>
      </div>

      {result && (
        <div className="pt-2 border-t border-slate-100">
          <ResultBox
            value={result}
            label={mode === 'encrypt' ? 'AES Encrypted Output' : 'AES Decrypted Output'}
          />
        </div>
      )}
    </div>
  );
}

function RSAPanel() {
  const [mode, setMode]           = useState<CryptoMode>('encrypt');
  const [inputText, setInputText] = useState('');
  const [keyPair, setKeyPair]     = useState<RSAKeyPair | null>(null);
  const [genLoading, setGenLoading] = useState(false);
  const [result, setResult]       = useState('');
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');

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
    <div className="space-y-6">
      <div>
        <span className="section-label block mb-2">Operation Mode</span>
        <ModeToggle value={mode} onChange={setMode} />
      </div>

      {/* Key generation card */}
      <div className="p-4 border border-slate-200/80 rounded-xl space-y-4 bg-slate-50/70">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Key size={15} className="text-green-600" />
            <span className="text-sm font-semibold text-slate-800">RSA-2048 Key Pair</span>
          </div>
          <button
            onClick={handleGenerateKeys}
            disabled={genLoading}
            className="btn-primary flex items-center gap-1.5 text-xs py-1.5 px-3"
          >
            {genLoading ? <LoadingSpinner size={12} /> : <RefreshCw size={12} />}
            {genLoading ? 'Generating…' : 'Generate Key Pair'}
          </button>
        </div>

        {keyPair ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="section-label mb-0">Public Key</span>
                <CopyButton text={keyPair.publicKey} />
              </div>
              <textarea
                readOnly
                value={keyPair.publicKey}
                className="textarea-field text-[11px] bg-white"
                rows={4}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="section-label mb-0">Private Key</span>
                <CopyButton text={keyPair.privateKey} />
              </div>
              <textarea
                readOnly
                value={keyPair.privateKey}
                className="textarea-field text-[11px] bg-white"
                rows={4}
              />
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Generate a public/private key pair to perform asymmetric encryption and decryption.
          </p>
        )}
      </div>

      <div>
        <label className="section-label block mb-1.5" htmlFor="rsa-input">
          {mode === 'encrypt' ? 'Plaintext Payload' : 'Ciphertext Payload'}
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

      <div className="flex gap-2.5">
        <button onClick={handleSubmit} disabled={loading} className="btn-primary flex items-center gap-2">
          {loading && <LoadingSpinner size={14} />}
          {loading ? 'Processing…' : mode === 'encrypt' ? 'Encrypt with RSA' : 'Decrypt with RSA'}
        </button>
      </div>

      {result && (
        <div className="pt-2 border-t border-slate-100">
          <ResultBox
            value={result}
            label={mode === 'encrypt' ? 'RSA Encrypted Output' : 'RSA Decrypted Output'}
          />
        </div>
      )}
    </div>
  );
}

type Tab = 'aes' | 'rsa';

export default function ModernCrypto() {
  const [tab, setTab] = useState<Tab>('aes');

  return (
    <div>
      <PageHeader
        title="Modern Cryptography"
        description="Industry-standard symmetric (AES-256) and asymmetric (RSA) encryption."
      />

      <div className="panel-surface">
        {/* Modern Pill Tab Switcher */}
        <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200/70 mb-6">
          {([
            { id: 'aes', label: 'AES-256 (Symmetric)' },
            { id: 'rsa', label: 'RSA-2048 (Asymmetric)' },
          ] as const).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-150 ${
                tab === t.id
                  ? 'bg-white text-green-700 shadow-sm ring-1 ring-slate-200/70'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Panel */}
        {tab === 'aes' ? <AESPanel /> : <RSAPanel />}

        <SectionDivider label="Algorithm Specification" />
        <div className="p-4 bg-slate-50 border border-slate-200/70 rounded-xl text-xs text-slate-600 leading-relaxed">
          {tab === 'aes' ? (
            'AES (Advanced Encryption Standard) uses a symmetric key — the exact same secret key encrypts and decrypts data. AES-256 utilizes a 256-bit (32-byte) key and is the global standard for securing sensitive data at rest.'
          ) : (
            'RSA is an asymmetric cryptosystem: data encrypted with the Public Key can only be decrypted using the corresponding Private Key. It is commonly used for secure key exchange and digital signatures.'
          )}
        </div>
      </div>
    </div>
  );
}
