/**
 * Auth-related types for the Timebox app
 */

export interface OtpRecord {
  /** The 6-digit OTP value */
  code: string;
  /** Timestamp when OTP was generated (for expiry check) */
  generatedAt: number;
  /** Number of validation attempts made */
  attempts: number;
}

export interface OtpStore {
  /** Map of email -> OTP record (per-email storage as required) */
  [email: string]: OtpRecord;
}

export interface SessionInfo {
  email: string;
  startTime: number;
}

export type AuthState = 'logged_out' | 'login' | 'otp' | 'session';
