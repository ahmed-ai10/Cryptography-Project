// ─────────────────────────────────────────────────────────────────────────────
// Classical Cryptography
// ─────────────────────────────────────────────────────────────────────────────

export type ClassicalAlgorithm =
  | 'caesar'
  | 'vigenere'
  | 'railfence'
  | 'playfair'
  | 'monoalphabetic';

export type CryptoMode = 'encrypt' | 'decrypt';

export interface ClassicalCryptoRequest {
  algorithm: ClassicalAlgorithm;
  mode: CryptoMode;
  text: string;
  key: string;
}

export interface ClassicalCryptoResponse {
  result: string;
  algorithm: ClassicalAlgorithm;
  mode: CryptoMode;
}

// ─────────────────────────────────────────────────────────────────────────────
// Modern Cryptography — AES
// ─────────────────────────────────────────────────────────────────────────────

export type AESKeySize = 128 | 192 | 256;

export interface AESRequest {
  mode: CryptoMode;
  text: string;
  key: string;
  keySize?: AESKeySize;
}

export interface AESResponse {
  result: string;
  iv?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Modern Cryptography — RSA
// ─────────────────────────────────────────────────────────────────────────────

export interface RSAKeyPair {
  publicKey: string;
  privateKey: string;
}

export interface RSARequest {
  mode: CryptoMode;
  text: string;
  publicKey?: string;
  privateKey?: string;
}

export interface RSAResponse {
  result: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// SHA-256
// ─────────────────────────────────────────────────────────────────────────────

export interface SHA256Request {
  text: string;
}

export interface SHA256Response {
  hash: string;
}

export interface SHA256VerifyRequest {
  text: string;
  hash: string;
}

export interface SHA256VerifyResponse {
  match: boolean;
  computedHash: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// AI Password Analyzer
// ─────────────────────────────────────────────────────────────────────────────

export type PasswordStrength = 'weak' | 'moderate' | 'strong';

export interface PasswordFeature {
  label: string;
  present: boolean;
}

export interface ConfidenceScore {
  label: string;
  score: number; // 0–100
}

export interface PasswordAnalysisRequest {
  password: string; // NOTE: never persist or log this value
}

export interface PasswordAnalysisResponse {
  strength: PasswordStrength;
  score: number; // 0–100 overall
  features: PasswordFeature[];
  confidenceScores: ConfidenceScore[];
  recommendations: string[];
  estimatedCrackTime: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// UI shared types
// ─────────────────────────────────────────────────────────────────────────────

export interface NavItem {
  label: string;
  path: string;
  icon: string;
}

export interface ToolCard {
  id: string;
  title: string;
  description: string;
  path: string;
  badge?: string;
}

export type NotificationLevel = 'info' | 'success' | 'error' | 'warning';

export interface Notification {
  id: string;
  message: string;
  level: NotificationLevel;
}
