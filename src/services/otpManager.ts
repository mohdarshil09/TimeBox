/**
 * OTP Manager - Handles OTP generation, validation, and storage per email.
 * OTP rules: 6 digits, 60s expiry, max 3 attempts, new OTP invalidates old and resets attempts.
 */

import type { OtpRecord, OtpStore } from '@/src/types/auth';

const OTP_EXPIRY_MS = 60 * 1000; // 60 seconds
const MAX_ATTEMPTS = 3;

// In-memory store per email (assignment says no backend - local only)
// Using a Map structure: email -> OtpRecord
let otpStore: OtpStore = {};

/**
 * Generates a random 6-digit OTP
 */
function generateOtpCode(): string {
  const min = 100000;
  const max = 999999;
  return String(Math.floor(Math.random() * (max - min + 1)) + min);
}

/**
 * Generate OTP for an email. Invalidates any existing OTP and resets attempt count.
 */
export function generateOtp(email: string): string {
  const code = generateOtpCode();
  otpStore[email] = {
    code,
    generatedAt: Date.now(),
    attempts: 0,
  };
  return code;
}

/**
 * Validate OTP for an email.
 * Returns: 'success' | 'expired' | 'invalid' | 'exceeded'
 */
export function validateOtp(email: string, inputOtp: string): {
  status: 'success' | 'expired' | 'invalid' | 'exceeded';
  record?: OtpRecord;
} {
  const record = otpStore[email];
  if (!record) {
    return { status: 'invalid' };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    return { status: 'exceeded', record };
  }

  const now = Date.now();
  if (now - record.generatedAt > OTP_EXPIRY_MS) {
    return { status: 'expired', record };
  }

  record.attempts += 1;
  if (record.code !== inputOtp) {
    return { status: 'invalid', record };
  }

  return { status: 'success', record };
}

/**
 * Get remaining time in seconds for OTP (0 if expired)
 */
export function getOtpRemainingSeconds(email: string): number {
  const record = otpStore[email];
  if (!record) return 0;
  const elapsed = Date.now() - record.generatedAt;
  const remaining = Math.ceil((OTP_EXPIRY_MS - elapsed) / 1000);
  return Math.max(0, remaining);
}

/**
 * Get remaining attempts for an email
 */
export function getRemainingAttempts(email: string): number {
  const record = otpStore[email];
  if (!record) return MAX_ATTEMPTS;
  return Math.max(0, MAX_ATTEMPTS - record.attempts);
}

/**
 * Get current OTP for email (dev/testing only - no email sending)
 */
export function getOtpForEmail(email: string): string | null {
  const record = otpStore[email];
  return record ? record.code : null;
}

/**
 * Check if OTP exists and is not expired for email
 */
export function hasValidOtp(email: string): boolean {
  const record = otpStore[email];
  if (!record) return false;
  return Date.now() - record.generatedAt <= OTP_EXPIRY_MS;
}