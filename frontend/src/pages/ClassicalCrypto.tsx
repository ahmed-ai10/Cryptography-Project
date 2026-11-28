import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { mockClassicalCrypto } from '../data/mockData';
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
      const res = await mockClassicalCrypto(algorithm, mode, inputText, key);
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
        description="Encrypt or decrypt text using historical cipher algorithms."
      />

      <div className="space-y-6">
        {/* Algorithm selector */}
        <div>
          <span className="section-label block mb-2">Algorithm</span>
          <div className="flex flex-wrap gap-2">
            {ALGORITHMS.map((alg) => (
              <button
                key={alg}
                onClick={() => handleAlgorithmChange(alg)}
                className={`px-3 py-1.5 text-sm rounded-md border font-medium transition-colors duration-100 ${
                  algorithm === alg
                    ? 'bg-green-600 text-white border-green-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                {ALGORITHM_CONFIG[alg].label}
              </button>
            ))}
          </div>
        </div>

        {/* Key help text */}
        <div className="p-3 bg-gray-50 border border-gray-100 rounded-md text-xs text-gray-500">
          <span className="font-medium text-gray-700">{config.label}:</span>{' '}
          {config.keyHelp}
        </div>

        {/* Mode toggle */}
        <div>
          <span className="section-label block mb-2">Operation</span>
          <ModeToggle value={mode} onChange={setMode} />
        </div>

        {/* Text input */}
        <div>
          <label className="section-label block mb-1.5" htmlFor="input-text">
            Input text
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

        {/* Key input */}
        <div>
          <label className="section-label block mb-1.5" htmlFor="crypto-key">
            {config.keyLabel}
          </label>
          <input
            id="crypto-key"
            type="text"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            className="input-field"
            placeholder={config.keyPlaceholder}
          />
        </div>

        {/* Error */}
        {error && <Alert level="error" message={error} />}

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="btn-primary flex items-center gap-2"
          >
            {loading ? <LoadingSpinner size={14} /> : null}
            {loading ? 'Processing…' : mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}
          </button>
          <button onClick={handleClear} className="btn-secondary flex items-center gap-2">
            <Trash2 size={14} />
            Clear
          </button>
        </div>

        {/* Result */}
        {result && (
          <div className="pt-2">
            <ResultBox
              value={result}
              label={mode === 'encrypt' ? 'Encrypted output' : 'Decrypted output'}
            />
          </div>
        )}
      </div>
    </div>
  );
}
