import type {
  ClassicalAlgorithm,
  ClassicalCryptoResponse,
  CryptoMode,
  RSAKeyPair,
  SHA256Response,
  SHA256VerifyResponse,
  PasswordAnalysisResponse,
  PasswordStrength,
} from '../types';

const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://127.0.0.1:8000/api';

async function postJSON<T>(endpoint: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errData = await res.json();
      if (typeof errData.detail === 'string') {
        message = errData.detail;
      } else if (Array.isArray(errData.detail) && errData.detail.length > 0) {
        message = errData.detail
          .map((d: any) => `${(d.loc || []).slice(-1)[0] || 'Field'}: ${d.msg}`)
          .join(' | ');
      }
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export async function checkApiHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/health`);
    return res.ok;
  } catch {
    return false;
  }
}

export async function apiClassicalCrypto(
  algorithm: ClassicalAlgorithm,
  mode: CryptoMode,
  text: string,
  key: string
): Promise<ClassicalCryptoResponse> {
  if (!text.trim()) throw new Error('Input text is required.');
  if (!key.trim()) throw new Error('Key is required for this algorithm.');

  const endpoint = mode === 'encrypt' ? '/classical/encrypt' : '/classical/decrypt';
  return postJSON<ClassicalCryptoResponse>(endpoint, {
    algorithm,
    text,
    key,
  });
}

export async function apiGenerateAESKey(keySize: 128 | 192 | 256 = 256): Promise<string> {
  const res = await postJSON<{ key: string }>('/modern/aes/generate-key', {
    key_size: keySize,
  });
  return res.key;
}

export async function apiAESEncrypt(
  plaintext: string,
  key: string
): Promise<{ ciphertext: string; nonce: string }> {
  if (!plaintext.trim()) throw new Error('Plaintext is required.');
  if (!key.trim()) throw new Error('AES key is required.');

  const res = await postJSON<{ ciphertext: string; nonce: string }>('/modern/aes/encrypt', {
    plaintext,
    key,
  });
  return { ciphertext: res.ciphertext, nonce: res.nonce };
}

export async function apiAESDecrypt(
  ciphertext: string,
  nonce: string,
  key: string
): Promise<{ plaintext: string }> {
  if (!ciphertext.trim()) throw new Error('Ciphertext is required.');
  if (!nonce.trim()) throw new Error('Nonce is required for AES-GCM decryption.');
  if (!key.trim()) throw new Error('AES key is required.');

  return postJSON<{ plaintext: string }>('/modern/aes/decrypt', {
    ciphertext,
    nonce,
    key,
  });
}

export async function apiGenerateRSAKeyPair(keySize: 2048 | 3072 | 4096 = 2048): Promise<RSAKeyPair> {
  const res = await postJSON<{ public_key: string; private_key: string }>(
    '/modern/rsa/generate-keys',
    { key_size: keySize }
  );
  return {
    publicKey: res.public_key,
    privateKey: res.private_key,
  };
}

export async function apiRSAEncrypt(plaintext: string, publicKey: string): Promise<{ result: string }> {
  if (!plaintext.trim()) throw new Error('Plaintext is required.');
  if (!publicKey.trim()) throw new Error('Public key is required for RSA encryption.');

  const res = await postJSON<{ ciphertext: string }>('/modern/rsa/encrypt', {
    plaintext,
    public_key: publicKey,
  });
  return { result: res.ciphertext };
}

export async function apiRSADecrypt(ciphertext: string, privateKey: string): Promise<{ result: string }> {
  if (!ciphertext.trim()) throw new Error('Ciphertext is required.');
  if (!privateKey.trim()) throw new Error('Private key is required for RSA decryption.');

  const res = await postJSON<{ plaintext: string }>('/modern/rsa/decrypt', {
    ciphertext,
    private_key: privateKey,
  });
  return { result: res.plaintext };
}

export async function apiGenerateSHA256(text: string): Promise<SHA256Response> {
  if (!text.trim()) throw new Error('Input text is required.');
  const res = await postJSON<{ hash: string }>('/hash/generate', { text });
  return { hash: res.hash };
}

export async function apiVerifySHA256(text: string, hash: string): Promise<SHA256VerifyResponse> {
  if (!text.trim()) throw new Error('Original text is required.');
  if (!hash.trim()) throw new Error('Expected hash is required.');

  const res = await postJSON<{ match: boolean; computed_hash: string }>('/hash/verify', {
    text,
    hash: hash.trim(),
  });
  return {
    match: res.match,
    computedHash: res.computed_hash,
  };
}

export async function apiAnalyzePassword(password: string): Promise<PasswordAnalysisResponse> {
  if (!password) throw new Error('Password is required.');

  const raw = await postJSON<{
    prediction: string;
    strength: string;
    score: number | null;
    probabilities: Record<string, number> | null;
    confidence: number | null;
    features: Record<string, number>;
  }>('/ai/analyze-password', { password });

  const f = raw.features || {};
  const len = f.length ?? password.length;
  const hasUpper = (f.upper ?? 0) > 0;
  const hasLower = (f.lower ?? 0) > 0;
  const hasDigit = (f.digits ?? 0) > 0;
  const hasSpecial = (f.special ?? 0) > 0;
  const noSeq = (f.has_sequence ?? 0) === 0;
  const noKeyboard = (f.has_keyboard ?? 0) === 0;

  const normStrength = (raw.strength || raw.prediction || 'weak').toLowerCase();
  const strength: PasswordStrength =
    normStrength.includes('strong')
      ? 'strong'
      : normStrength.includes('medium') || normStrength.includes('moderate')
      ? 'moderate'
      : 'weak';

  const score =
    raw.score !== null && raw.score !== undefined
      ? Math.round(raw.score)
      : strength === 'strong'
      ? 88
      : strength === 'moderate'
      ? 55
      : 22;

  const confidenceScores = raw.probabilities
    ? Object.entries(raw.probabilities).map(([label, prob]) => ({
        label: `Class: ${label.charAt(0).toUpperCase() + label.slice(1)}`,
        score: Math.round((prob <= 1 ? prob * 100 : prob)),
      }))
    : [
        {
          label: 'Model Prediction Confidence',
          score: raw.confidence !== null && raw.confidence !== undefined
            ? Math.round(raw.confidence <= 1 ? raw.confidence * 100 : raw.confidence)
            : score,
        },
      ];

  const recommendations: string[] = [];
  if (len < 12) recommendations.push('Increase length to at least 12 characters');
  if (!hasUpper) recommendations.push('Add uppercase letters (A–Z)');
  if (!hasLower) recommendations.push('Add lowercase letters (a–z)');
  if (!hasDigit) recommendations.push('Include numeric digits (0–9)');
  if (!hasSpecial) recommendations.push('Include special symbols (!@#$%^&*)');
  if (!noSeq) recommendations.push('Avoid sequential characters (e.g. 123, abc)');
  if (!noKeyboard) recommendations.push('Avoid predictable keyboard patterns (e.g. qwerty)');

  const estimatedCrackTime =
    strength === 'strong'
      ? 'Centuries (High Entropy)'
      : strength === 'moderate'
      ? 'Days to Months'
      : 'Seconds to Minutes';

  return {
    strength,
    score,
    features: [
      { label: 'At least 12 characters', present: len >= 12 },
      { label: 'Uppercase letters (A–Z)', present: hasUpper },
      { label: 'Lowercase letters (a–z)', present: hasLower },
      { label: 'Numbers (0–9)', present: hasDigit },
      { label: 'Special characters (!@#…)', present: hasSpecial },
      { label: 'No sequential or keyboard patterns', present: noSeq && noKeyboard },
    ],
    confidenceScores,
    recommendations,
    estimatedCrackTime,
  };
}
