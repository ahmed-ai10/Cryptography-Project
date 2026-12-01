import { useState } from 'react';
import { Trash2, Info } from 'lucide-react';
import { apiClassicalCrypto } from '../services/api';
import {
  PageHeader,
  ModeToggle,
  ResultBox,
  Alert,
  LoadingSpinner,
} from '../components/ui';
import type { ClassicalAlgorithm, CryptoMode } from '../types';

interface AlgorithmConfig {
  label: string;
  keyLabel: string;
  keyPlaceholder: string;
  keyHelp: string;
}

const ALGORITHM_CONFIG: Record<ClassicalAlgorithm, AlgorithmConfig> = {
  caesar: {
    label: 'Caesar Cipher',
    keyLabel: 'Shift value',
    keyPlaceholder: 'e.g. 3',
    keyHelp: 'Enter a number (1–25) to shift each letter by that amount.',
  },
  vigenere: {
    label: 'Vigenère Cipher',
    keyLabel: 'Keyword',
    keyPlaceholder: 'e.g. SECRET',
    keyHelp: 'Alphabetic keyword used to generate the repeating key stream.',
  },
  railfence: {
    label: 'Rail Fence Cipher',
    keyLabel: 'Number of rails',
    keyPlaceholder: 'e.g. 3',
    keyHelp: 'Number of rows (rails) used in the zigzag pattern.',
  },
  playfair: {
    label: 'Playfair Cipher',
    keyLabel: 'Keyword',
    keyPlaceholder: 'e.g. MONARCHY',
    keyHelp: 'Alphabetic keyword used to construct the 5×5 key square.',
  },
  monoalphabetic: {
    label: 'Monoalphabetic Cipher',
    keyLabel: 'Substitution key (26 letters)',
    keyPlaceholder: 'e.g. QWERTYUIOPASDFGHJKLZXCVBNM',
    keyHelp: 'A permutation of all 26 letters mapping A→Z to your custom alphabet.',
  },
};

const ALGORITHMS = Object.keys(ALGORITHM_CONFIG) as ClassicalAlgorithm[];

export default function ClassicalCrypto() {
  const [algorithm, setAlgorithm] = useState<ClassicalAlgorithm>('caesar');
  const [mode, setMode]           = useState<CryptoMode>('encrypt');
  const [inputText, setInputText] = useState('');
  const [key, setKey]             = useState('');
  const [result, setResult]       = useState('');
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');

  const config = ALGORITHM_CONFIG[algorithm];

  const handleSubmit = async () => {
    setError('');
    setResult('');
    setLoading(true);
    try {
      const res = await apiClassicalCrypto(algorithm, mode, inputText, key);
      setResult(res.result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setInputText('');
    setKey('');
    setResult('');
    setError('');
  };

  const handleAlgorithmChange = (alg: ClassicalAlgorithm) => {
    setAlgorithm(alg);
    setKey('');
    setResult('');
    setError('');
  };

  return (
    <div>
      <PageHeader
        title="Classical Cryptography"
        description="Encrypt or decrypt text using historical substitution and transposition ciphers."
      />

      <div className="panel-surface space-y-6">
        <div>
          <span className="section-label block mb-2.5">Select Cipher Algorithm</span>
          <div className="flex flex-wrap gap-2">
            {ALGORITHMS.map((alg) => (
              <button
                key={alg}
                onClick={() => handleAlgorithmChange(alg)}
                className={`px-3.5 py-2 text-xs sm:text-sm rounded-xl border font-medium transition-all duration-150 ${
                  algorithm === alg
                    ? 'bg-green-600 text-white border-green-600 shadow-sm shadow-green-600/20'
                    : 'bg-slate-50/80 text-slate-600 border-slate-200/80 hover:border-slate-300 hover:bg-white hover:text-slate-900 dark:bg-neutral-950 dark:text-slate-300 dark:border-neutral-800 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white'
                }`}
              >
                {ALGORITHM_CONFIG[alg].label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-start gap-2.5 p-3.5 bg-slate-50 dark:bg-neutral-950/70 border border-slate-200/70 dark:border-neutral-800 rounded-xl text-xs text-slate-600 dark:text-slate-300">
          <Info size={15} className="text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-slate-800 dark:text-slate-100">{config.label}:</span>{' '}
            {config.keyHelp}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-end">
          <div>
            <span className="section-label block mb-2">Operation Mode</span>
            <ModeToggle value={mode} onChange={setMode} />
          </div>

          <div>
            <label className="section-label block mb-1.5" htmlFor="crypto-key">
              {config.keyLabel}
            </label>
            <input
              id="crypto-key"
              type="text"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="input-field font-mono"
              placeholder={config.keyPlaceholder}
            />
          </div>
        </div>

        <div>
          <label className="section-label block mb-1.5" htmlFor="input-text">
            {mode === 'encrypt' ? 'Plaintext Message' : 'Ciphertext Input'}
          </label>
          <textarea
            id="input-text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="textarea-field"
            rows={4}
            placeholder={mode === 'encrypt' ? 'Enter plaintext to encrypt…' : 'Enter ciphertext to decrypt…'}
          />
        </div>

        {error && <Alert level="error" message={error} />}

        <div className="flex items-center gap-2.5 pt-1">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="btn-primary flex items-center gap-2"
          >
            {loading ? <LoadingSpinner size={14} /> : null}
            {loading ? 'Processing…' : mode === 'encrypt' ? 'Encrypt Text' : 'Decrypt Text'}
          </button>
          <button onClick={handleClear} className="btn-secondary flex items-center gap-2">
            <Trash2 size={14} />
            Clear
          </button>
        </div>

        {result && (
          <div className="pt-2 border-t border-slate-100 dark:border-neutral-800">
            <ResultBox
              value={result}
              label={mode === 'encrypt' ? 'Encrypted Output' : 'Decrypted Output'}
            />
          </div>
        )}
      </div>
    </div>
  );
}
