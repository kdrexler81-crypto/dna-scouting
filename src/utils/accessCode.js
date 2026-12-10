// src/utils/accessCode.js

export const ACCESS_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const ACCESS_CODE_LENGTH = 10;

/**
 * Cryptographically random 10-character family access code generator.
 * Uses Web Crypto API (available in modern browsers and Node 19+).
 */
export function generateRandomAccessCode() {
  const bytes = new Uint8Array(ACCESS_CODE_LENGTH);
  globalThis.crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < ACCESS_CODE_LENGTH; i++) {
    code += ACCESS_CODE_ALPHABET[bytes[i] % ACCESS_CODE_ALPHABET.length];
  }
  return code;
}
