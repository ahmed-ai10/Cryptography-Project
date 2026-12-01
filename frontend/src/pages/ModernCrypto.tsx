import { useState } from 'react';
import { RefreshCw, Trash2, Eye, EyeOff, Key } from 'lucide-react';
import {
  apiAESEncrypt,
  apiAESDecrypt,
  apiGenerateAESKey,
  apiGenerateRSAKeyPair,
  apiRSAEncrypt,
  apiRSADecrypt,
} from '../services/api';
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
  const [mode, setMode]             = useState<CryptoMode>('encrypt');
  const [inputText, setInputText]   = useState('');
  const [aesKey, setAesKey]         = useState('');
  const [nonce, setNonce]           = useState('');
  const [showKey, setShowKey]       = useState(false);
  const [result, setResult]         = useState('');
  const [outNonce, setOutNonce]     = useState('');
  const [loading, setLoading]       = useState(false);
  const [genLoading, setGenLoading] = useState(false);
  const [error, setError]           = useState('');

  const handleGenKey = async () => {
    setGenLoading(true);
    setError('');
    try {
      const k = await apiGenerateAESKey(256);
      setAesKey(k);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate AES key.');
    } finally {
      setGenLoading(false);
    }
  };

  const handleSubmit = async () => {
    setError('');
    setResult('');
    setOutNonce('');
    setLoading(true);
    try {
      if (mode === 'encrypt') {
        const res = await apiAESEncrypt(inputText, aesKey);
        setResult(res.ciphertext);
        setOutNonce(res.nonce);
        setNonce(res.nonce); // auto-fill nonce for convenient testing
      } else {
        const res = await apiAESDecrypt(inputText, nonce, aesKey);
        setResult(res.plaintext);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setInputText('');
    setResult('');
    setOutNonce('');
    setError('');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
        <div>
          <span className="section-label block mb-2">Operation Mode</span>
          <ModeToggle
            value={mode}
            onChange={(m) => {
              setMode(m);
              setResult('');
              setOutNonce('');
              setError('');
            }}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="section-label mb-0" htmlFor="aes-key">AES-256 Base64 Key</label>
            <button
              type="button"
              onClick={handleGenKey}
              disabled={genLoading}
              className="inline-flex items-center gap-1 text-xs font-medium text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
            >
              <RefreshCw size={12} className={genLoading ? 'animate-spin' : ''} />
              {genLoading ? 'Generating…' : 'Auto-generate'}
            </button>
          </div>
          <div className="relative">
            <input
              id="aes-key"
              type={showKey ? 'text' : 'password'}
              value={aesKey}
              onChange={(e) => setAesKey(e.target.value)}
              className="input-field pr-10 font-mono"
              placeholder="Base64-encoded 256-bit key…"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label={showKey ? 'Hide key' : 'Show key'}
            >
              {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">Uses AES-256-GCM authenticated encryption (Base64 key).</p>
        </div>
      </div>

      {mode === 'decrypt' && (
        <div>
          <label className="section-label block mb-1.5" htmlFor="aes-nonce">
            GCM Nonce (Base64)
          </label>
          <input
            id="aes-nonce"
            type="text"
            value={nonce}
            onChange={(e) => setNonce(e.target.value)}
            className="input-field font-mono"
            placeholder="Paste the 12-byte Base64 nonce returned during encryption…"
          />
        </div>
      )}

      <div>
        <label className="section-label block mb-1.5" htmlFor="aes-input">
          {mode === 'encrypt' ? 'Plaintext Payload' : 'Ciphertext Payload (Base64)'}
        </label>
        <textarea
          id="aes-input"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="textarea-field"
          rows={4}
          placeholder={mode === 'encrypt' ? 'Enter text to encrypt…' : 'Enter Base64 ciphertext to decrypt…'}
        />
      </div>

      {error && <Alert level="error" message={error} />}

      <div className="flex gap-2.5">
        <button onClick={handleSubmit} disabled={loading} className="btn-primary flex items-center gap-2">
          {loading && <LoadingSpinner size={14} />}
          {loading ? 'Processing…' : mode === 'encrypt' ? 'Encrypt with AES-GCM' : 'Decrypt with AES-GCM'}
        </button>
        <button onClick={handleClear} className="btn-secondary flex items-center gap-2">
          <Trash2 size={14} /> Clear
        </button>
      </div>

      {result && (
        <div className="pt-2 border-t border-slate-100 dark:border-neutral-800 space-y-4">
          <ResultBox
            value={result}
            label={mode === 'encrypt' ? 'AES-GCM Ciphertext (Base64)' : 'Decrypted Plaintext'}
          />
          {outNonce && (
            <ResultBox
              value={outNonce}
              label="GCM Nonce (Required for Decryption)"
            />
          )}
        </div>
      )}
    </div>
  );
}

function RSAPanel() {
  const [mode, setMode]             = useState<CryptoMode>('encrypt');
  const [inputText, setInputText]   = useState('');
  const [publicKey, setPublicKey]   = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [genLoading, setGenLoading] = useState(false);
  const [result, setResult]         = useState('');
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  const handleGenerateKeys = async () => {
    setGenLoading(true);
    setError('');
    try {
      const kp: RSAKeyPair = await apiGenerateRSAKeyPair(2048);
      setPublicKey(kp.publicKey);
      setPrivateKey(kp.privateKey);
      setResult('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Key generation failed.');
    } finally {
      setGenLoading(false);
    }
  };

  const handleSubmit = async () => {
    setError('');
    setResult('');
    setLoading(true);
    try {
      if (mode === 'encrypt') {
        const res = await apiRSAEncrypt(inputText, publicKey);
        setResult(res.result);
      } else {
        const res = await apiRSADecrypt(inputText, privateKey);
        setResult(res.result);
      }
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
        <ModeToggle
          value={mode}
          onChange={(m) => {
            setMode(m);
            setResult('');
            setError('');
          }}
        />
      </div>

      <div className="p-4 border border-slate-200/80 dark:border-neutral-800 rounded-xl space-y-4 bg-slate-50/70 dark:bg-neutral-950/70">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Key size={15} className="text-green-600 dark:text-green-400" />
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">RSA-2048 PEM Keys</span>
          </div>
          <button
            type="button"
            onClick={handleGenerateKeys}
            disabled={genLoading}
            className="btn-primary flex items-center gap-1.5 text-xs py-1.5 px-3"
          >
            {genLoading ? <LoadingSpinner size={12} /> : <RefreshCw size={12} />}
            {genLoading ? 'Generating…' : 'Generate Key Pair'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="section-label mb-0">Public Key (For Encryption)</span>
              {publicKey && <CopyButton text={publicKey} />}
            </div>
            <textarea
              value={publicKey}
              onChange={(e) => setPublicKey(e.target.value)}
              placeholder="-----BEGIN PUBLIC KEY-----..."
              className="textarea-field text-[11px] bg-white dark:bg-neutral-900"
              rows={4}
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="section-label mb-0">Private Key (For Decryption)</span>
              {privateKey && <CopyButton text={privateKey} />}
            </div>
            <textarea
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
              placeholder="-----BEGIN PRIVATE KEY-----..."
              className="textarea-field text-[11px] bg-white dark:bg-neutral-900"
              rows={4}
            />
          </div>
        </div>
      </div>

      <div>
        <label className="section-label block mb-1.5" htmlFor="rsa-input">
          {mode === 'encrypt' ? 'Plaintext Payload' : 'Ciphertext Payload (Base64)'}
        </label>
        <textarea
          id="rsa-input"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="textarea-field"
          rows={4}
          placeholder={mode === 'encrypt' ? 'Enter text to encrypt…' : 'Enter Base64 ciphertext to decrypt…'}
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
        <div className="pt-2 border-t border-slate-100 dark:border-neutral-800">
          <ResultBox
            value={result}
            label={mode === 'encrypt' ? 'RSA Encrypted Output (Base64)' : 'RSA Decrypted Output'}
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
        description="Industry-standard symmetric (AES-256-GCM) and asymmetric (RSA-OAEP) encryption."
      />

      <div className="panel-surface">
        <div className="inline-flex p-1 bg-slate-100 dark:bg-neutral-950 rounded-xl border border-slate-200/70 dark:border-neutral-800 mb-6">
          {([
            { id: 'aes', label: 'AES-256-GCM (Symmetric)' },
            { id: 'rsa', label: 'RSA-2048 (Asymmetric)' },
          ] as const).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-150 ${
                tab === t.id
                  ? 'bg-white text-green-700 shadow-sm ring-1 ring-slate-200/70 dark:bg-green-600 dark:text-white dark:ring-green-500/40'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'aes' ? <AESPanel /> : <RSAPanel />}

        <SectionDivider label="Algorithm Specification" />
        <div className="p-4 bg-slate-50 dark:bg-neutral-950/70 border border-slate-200/70 dark:border-neutral-800 rounded-xl text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {tab === 'aes' ? (
            'AES-256-GCM provides both confidentiality and authenticity using a 256-bit key and a unique 12-byte nonce per encryption.'
          ) : (
            'RSA-OAEP with SHA-256 is an asymmetric cryptosystem: encrypt with the Public Key and decrypt with the matching Private Key.'
          )}
        </div>
      </div>
    </div>
  );
}
