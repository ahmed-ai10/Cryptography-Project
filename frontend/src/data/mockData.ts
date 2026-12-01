import type {
  ToolCard,
  PasswordAnalysisResponse,
  ClassicalCryptoResponse,
  AESResponse,
  RSAKeyPair,
  SHA256Response,
  SHA256VerifyResponse,
  ClassicalAlgorithm,
  CryptoMode,
} from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Dashboard tool cards
// ─────────────────────────────────────────────────────────────────────────────

export const TOOL_CARDS: ToolCard[] = [
  {
    id: 'classical',
    title: 'Classical Cryptography',
    description:
      'Encrypt and decrypt text using historical ciphers — Caesar, Vigenère, Rail Fence, Playfair, and Monoalphabetic.',
    path: '/classical',
    badge: '5 algorithms',
  },
  {
    id: 'modern',
    title: 'Modern Cryptography',
    description:
      'Industry-standard AES symmetric encryption and RSA asymmetric encryption with key-pair generation.',
    path: '/modern',
    badge: 'AES + RSA',
  },
  {
    id: 'sha256',
    title: 'SHA-256 Hashing',
    description:
      'Generate SHA-256 cryptographic hashes and verify data integrity against a known hash.',
    path: '/sha256',
  },
  {
    id: 'password',
    title: 'AI Password Analyzer',
    description:
      'Evaluate password strength using an AI model — get a confidence breakdown, crack-time estimate, and recommendations.',
    path: '/password',
    badge: 'AI-powered',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Mock responses  (replace with real API calls in production)
// ─────────────────────────────────────────────────────────────────────────────

/** Simulates a backend call to the classical crypto endpoint. */
export function mockClassicalCrypto(
  algorithm: ClassicalAlgorithm,
  mode: CryptoMode,
  text: string,
  key: string
): Promise<ClassicalCryptoResponse> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!text.trim()) {
        reject(new Error('Input text is required.'));
        return;
      }
      if (!key.trim()) {
        reject(new Error('Key is required for this algorithm.'));
        return;
      }

      // Placeholder transformation — backend will apply the real cipher
      const placeholder =
        mode === 'encrypt'
          ? `[ENCRYPTED · ${algorithm.toUpperCase()} · key="${key}"] ${btoa(text).substring(0, 32)}…`
          : `[DECRYPTED · ${algorithm.toUpperCase()} · key="${key}"] ${text}`;

      resolve({ result: placeholder, algorithm, mode });
    }, 600);
  });
}

/** Simulates AES encrypt / decrypt. */
export function mockAES(
  mode: CryptoMode,
  text: string,
  key: string
): Promise<AESResponse> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!text.trim()) { reject(new Error('Input text is required.')); return; }
      if (!key.trim())  { reject(new Error('AES key is required.')); return; }

      const result =
        mode === 'encrypt'
          ? `[AES-256-CBC ENCRYPTED] ${btoa(text + key).substring(0, 44)}==`
          : `[AES-256-CBC DECRYPTED] ${text}`;

      resolve({ result, iv: mode === 'encrypt' ? '7a8b9c0d1e2f3a4b' : undefined });
    }, 700);
  });
}

/** Simulates RSA key-pair generation. */
export function mockGenerateRSAKeyPair(): Promise<RSAKeyPair> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        publicKey:
          '-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA2a2rwplBQLF29amygykE\nMmYz0+Kcj3bKBp29Ba4bwSBMNmVf9KJKE7v4kI6xHCA7JJMKzBcA3TqMVPIrk7\nLSPCXTfSm1vPMRkRHEDMFBmYVJHJDKq7M3kf94RlRMD8v+FMzIR+aOaGKL5TvR\nDu7jjLCfJT6PLACEHOLDER==\n-----END PUBLIC KEY-----',
        privateKey:
          '-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDZravCmUFAsXb1\nqbKDKQQyZjPT4pyPdsoGnb0FrhvBIEw2ZV/0okoTu/iQjrEcIDskkwrMFwDdOox\nU8iuTstI8JdN9KbW88xGREcQMwUGZhUkckMqrszecD3hGVEwPy/4UzMhH5o5oYo\nvlO9EO7uOMsJ8lPLACEHOLDER=\n-----END PRIVATE KEY-----',
      });
    }, 900);
  });
}

/** Simulates RSA encrypt / decrypt. */
export function mockRSA(
  mode: CryptoMode,
  text: string
): Promise<{ result: string }> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!text.trim()) { reject(new Error('Input text is required.')); return; }

      const result =
        mode === 'encrypt'
          ? `[RSA ENCRYPTED] ${btoa(text).replace(/=/g, '').substring(0, 60)}…`
          : `[RSA DECRYPTED] ${text}`;

      resolve({ result });
    }, 800);
  });
}

/** Simulates SHA-256 hash generation. */
export function mockSHA256(text: string): Promise<SHA256Response> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!text.trim()) { reject(new Error('Input text is required.')); return; }

      // Deterministic-ish fake hash (backend will compute the real one)
      const seed = Array.from(text).reduce((a, c) => a + c.charCodeAt(0), 0);
      const hex = (seed * 2654435761 >>> 0).toString(16).padStart(8, '0');
      const hash = `${hex}a3f1${hex}b2e4${hex}c5d7${hex}d8f0${hex}e1a2${hex}f3b4${hex}045c${hex}1678`;

      resolve({ hash: hash.substring(0, 64) });
    }, 500);
  });
}

/** Simulates SHA-256 hash verification. */
export function mockVerifySHA256(
  text: string,
  hash: string
): Promise<SHA256VerifyResponse> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!text.trim()) { reject(new Error('Original text is required.')); return; }
      if (!hash.trim()) { reject(new Error('Hash to verify is required.')); return; }

      // For mock purposes — backend does the real comparison
      const computedHash = hash; // placeholder
      resolve({ match: false, computedHash }); // always false in mock
    }, 500);
  });
}

/** Simulates AI password analysis. */
export function mockAnalyzePassword(
  password: string
): Promise<PasswordAnalysisResponse> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!password) { reject(new Error('Password is required.')); return; }

      const len = password.length;
      const hasUpper   = /[A-Z]/.test(password);
      const hasLower   = /[a-z]/.test(password);
      const hasDigit   = /\d/.test(password);
      const hasSpecial = /[^A-Za-z0-9]/.test(password);

      const featureCount = [len >= 12, hasUpper, hasLower, hasDigit, hasSpecial].filter(Boolean).length;
      const score = Math.min(100, featureCount * 20 + (len > 16 ? 10 : 0));

      const strength =
        score >= 70 ? 'strong'
        : score >= 40 ? 'moderate'
        : 'weak';

      const crackTime =
        score >= 70 ? 'centuries'
        : score >= 40 ? 'days to months'
        : 'seconds to minutes';

      resolve({
        strength,
        score,
        features: [
          { label: 'At least 12 characters',         present: len >= 12 },
          { label: 'Uppercase letters (A–Z)',         present: hasUpper },
          { label: 'Lowercase letters (a–z)',         present: hasLower },
          { label: 'Numbers (0–9)',                   present: hasDigit },
          { label: 'Special characters (!@#…)',       present: hasSpecial },
          { label: 'No common patterns detected',     present: !/password|1234|qwerty/i.test(password) },
        ],
        confidenceScores: [
          { label: 'Character diversity',    score: [hasUpper, hasLower, hasDigit, hasSpecial].filter(Boolean).length * 25 },
          { label: 'Length score',           score: Math.min(100, len * 7) },
          { label: 'Pattern complexity',     score: score },
          { label: 'Dictionary resistance',  score: /password|1234|qwerty/i.test(password) ? 10 : 80 },
        ],
        recommendations: [
          ...(!hasUpper   ? ['Add uppercase letters (A–Z)'] : []),
          ...(!hasLower   ? ['Add lowercase letters (a–z)'] : []),
          ...(!hasDigit   ? ['Include at least one number'] : []),
          ...(!hasSpecial ? ['Use special characters like !@#$%^&*'] : []),
          ...(len < 12    ? ['Make the password at least 12 characters long'] : []),
          ...(score < 70  ? ['Consider using a passphrase made of random words'] : []),
        ],
        estimatedCrackTime: crackTime,
      });
    }, 900);
  });
}

/** Returns mock AES key. */
export function generateMockAESKey(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from({ length: 32 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}
